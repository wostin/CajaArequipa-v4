// src/routes/cuentas.js
// M2: Módulo de Cuentas
// GET  /api/cuentas          → Cuentas del usuario autenticado
// POST /api/cuentas          → Abrir nueva cuenta
// GET  /api/cuentas/:id      → Detalle de cuenta
// GET  /api/cuentas/:id/resumen → Resumen financiero de la cuenta

import { Router } from 'express';
import { supabaseAsUser } from '../supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// GET /api/cuentas
router.get('/', async (req, res) => {
  const sb = supabaseAsUser(req.token);
  const { data, error } = await sb
    .from('cuentas')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ success: false, message: error.message });
  return res.json({ success: true, data });
});

// POST /api/cuentas
router.post('/', async (req, res) => {
  const { tipo, moneda = 'PEN' } = req.body;
  if (!tipo || !['corriente', 'ahorro'].includes(tipo)) {
    return res.status(400).json({ success: false, message: 'Tipo de cuenta inválido' });
  }

  // Generar número de cuenta: CMAC + 10 dígitos
  const numero_cuenta = 'CMAC' + Date.now().toString().slice(-10);

  const sb = supabaseAsUser(req.token);
  const { data, error } = await sb
    .from('cuentas')
    .insert({ user_id: req.user.id, tipo, numero_cuenta, saldo: 0, moneda })
    .select()
    .single();

  if (error) return res.status(400).json({ success: false, message: error.message });
  return res.status(201).json({ success: true, data });
});

// GET /api/cuentas/:id
router.get('/:id', async (req, res) => {
  const sb = supabaseAsUser(req.token);
  const { data, error } = await sb
    .from('cuentas')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ success: false, message: 'Cuenta no encontrada' });
  return res.json({ success: true, data });
});

// GET /api/cuentas/:id/resumen — últimas transacciones + estadísticas
router.get('/:id/resumen', async (req, res) => {
  const sb = supabaseAsUser(req.token);

  const [{ data: cuenta }, { data: transacciones }] = await Promise.all([
    sb.from('cuentas').select('*').eq('id', req.params.id).single(),
    sb.from('transacciones')
      .select('tipo, monto, descripcion, canal, fecha')
      .eq('cuenta_id', req.params.id)
      .order('fecha', { ascending: false })
      .limit(10)
  ]);

  if (!cuenta) return res.status(404).json({ success: false, message: 'Cuenta no encontrada' });

  const txs = transacciones || [];
  const total_abonos = txs.filter(t => t.tipo === 'credito').reduce((a, t) => a + Number(t.monto), 0);
  const total_cargos = txs.filter(t => t.tipo === 'debito').reduce((a, t) => a + Number(t.monto), 0);

  return res.json({
    success: true,
    data: {
      cuenta,
      ultimas_transacciones: txs,
      resumen: { total_abonos, total_cargos, num_movimientos: txs.length }
    }
  });
});

export default router;
