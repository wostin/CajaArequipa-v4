// src/routes/prestamos.js
// M5: Módulo de Préstamos
// Incluye cálculo real de cuota con TEA → TEM (fórmula francesa)
// GET  /api/prestamos           → Mis solicitudes
// POST /api/prestamos           → Solicitar préstamo
// POST /api/prestamos/simular   → Simular cuota sin guardar
// GET  /api/prestamos/:id       → Detalle de solicitud
// PUT  /api/prestamos/:id/estado → Cambiar estado (solo asesor/admin)

import { Router } from 'express';
import { supabaseAsUser, supabaseAdmin } from '../supabase.js';
import { requireAuth, requireCore } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const TEA_REFERENCIAL = 0.60;  // TEA 60% CMAC Arequipa (referencial clase)

/**
 * Calcula cuota mensual con sistema francés (cuotas iguales)
 * TEA → TEM = (1 + TEA)^(1/12) - 1
 * Cuota = Monto × TEM / [1 - (1 + TEM)^(-n)]
 */
function calcularCuota(monto, plazo_meses, tasa_anual = TEA_REFERENCIAL) {
  const tem = Math.pow(1 + tasa_anual, 1 / 12) - 1;
  const cuota = monto * tem / (1 - Math.pow(1 + tem, -plazo_meses));
  return Math.round(cuota * 100) / 100;
}

/**
 * Genera tabla de amortización completa (capital + interés + saldo)
 * Útil para mostrar al cliente en el HomeBanking
 */
function tablaAmortizacion(monto, plazo_meses, tasa_anual = TEA_REFERENCIAL) {
  const tem = Math.pow(1 + tasa_anual, 1 / 12) - 1;
  const cuota = calcularCuota(monto, plazo_meses, tasa_anual);
  const tabla = [];
  let saldo = monto;

  for (let i = 1; i <= plazo_meses; i++) {
    const interes = Math.round(saldo * tem * 100) / 100;
    const capital = Math.round((cuota - interes) * 100) / 100;
    saldo = Math.round((saldo - capital) * 100) / 100;
    tabla.push({
      cuota_num: i,
      cuota_total: cuota,
      interes,
      capital,
      saldo_capital: Math.max(0, saldo)
    });
  }
  return tabla;
}

// POST /api/prestamos/simular — no requiere autenticación de cuenta
router.post('/simular', async (req, res) => {
  const { monto, plazo_meses, tasa_anual = TEA_REFERENCIAL } = req.body;

  if (!monto || !plazo_meses) {
    return res.status(400).json({ success: false, message: 'monto y plazo_meses requeridos' });
  }
  if (Number(monto) < 500 || Number(monto) > 100000) {
    return res.status(400).json({ success: false, message: 'Monto entre S/ 500 y S/ 100,000' });
  }
  if (Number(plazo_meses) < 3 || Number(plazo_meses) > 84) {
    return res.status(400).json({ success: false, message: 'Plazo entre 3 y 84 meses' });
  }

  const cuota = calcularCuota(Number(monto), Number(plazo_meses), Number(tasa_anual));
  const total_pagar  = Math.round(cuota * plazo_meses * 100) / 100;
  const total_interes = Math.round((total_pagar - monto) * 100) / 100;
  const tabla = tablaAmortizacion(Number(monto), Number(plazo_meses), Number(tasa_anual));

  return res.json({
    success: true,
    simulacion: {
      monto: Number(monto),
      plazo_meses: Number(plazo_meses),
      tasa_anual: Number(tasa_anual),
      tem: Math.pow(1 + Number(tasa_anual), 1/12) - 1,
      cuota_mensual: cuota,
      total_a_pagar: total_pagar,
      total_interes,
      tabla_amortizacion: tabla
    }
  });
});

// GET /api/prestamos
router.get('/', async (req, res) => {
  const sb = supabaseAsUser(req.token);
  const isCore = ['asesor','admin','gerente'].includes(req.perfil?.rol);

  let query = sb
    .from('solicitudes_prestamo')
    .select('*, perfiles!user_id(nombre, apellido, email)')
    .order('created_at', { ascending: false });

  // Cliente solo ve sus propios préstamos
  if (!isCore) query = query.eq('user_id', req.user.id);

  const { data, error } = await query;
  if (error) return res.status(500).json({ success: false, message: error.message });
  return res.json({ success: true, data });
});

// POST /api/prestamos
router.post('/', async (req, res) => {
  const { monto, plazo_meses, proposito, tasa_anual = TEA_REFERENCIAL } = req.body;

  if (!monto || !plazo_meses) {
    return res.status(400).json({ success: false, message: 'Monto y plazo son requeridos' });
  }
  if (Number(monto) < 500) return res.status(400).json({ success: false, message: 'Monto mínimo S/ 500' });
  if (Number(plazo_meses) < 3 || Number(plazo_meses) > 84) {
    return res.status(400).json({ success: false, message: 'Plazo entre 3 y 84 meses' });
  }

  const cuota_mensual = calcularCuota(Number(monto), Number(plazo_meses), Number(tasa_anual));

  const sb = supabaseAsUser(req.token);
  const { data, error } = await sb
    .from('solicitudes_prestamo')
    .insert({
      user_id: req.user.id,
      monto: Number(monto),
      plazo_meses: Number(plazo_meses),
      tasa_anual: Number(tasa_anual),
      cuota_mensual,
      proposito,
      estado: 'pendiente'
    })
    .select()
    .single();

  if (error) return res.status(400).json({ success: false, message: error.message });
  return res.status(201).json({ success: true, data });
});

// GET /api/prestamos/:id
router.get('/:id', async (req, res) => {
  const sb = supabaseAsUser(req.token);
  const { data, error } = await sb
    .from('solicitudes_prestamo')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ success: false, message: 'Solicitud no encontrada' });

  // Incluir tabla de amortización en el detalle
  const tabla = tablaAmortizacion(Number(data.monto), data.plazo_meses, Number(data.tasa_anual));
  return res.json({ success: true, data: { ...data, tabla_amortizacion: tabla } });
});

// PUT /api/prestamos/:id/estado — solo Core Financiero
router.put('/:id/estado', requireCore, async (req, res) => {
  const { estado } = req.body;
  const estadosValidos = ['pendiente','en_evaluacion','aprobado','rechazado','desembolsado'];
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ success: false, message: 'Estado inválido' });
  }

  const { data, error } = await supabaseAdmin
    .from('solicitudes_prestamo')
    .update({ estado, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(400).json({ success: false, message: error.message });
  return res.json({ success: true, data });
});

export default router;
