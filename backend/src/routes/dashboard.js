// src/routes/dashboard.js
// Dashboard HomeBanking (cliente) y Core Financiero (asesor/admin)
// GET /api/dashboard/cliente  → resumen personal del cliente
// GET /api/dashboard/gerencial → KPIs de toda la institución

import { Router } from 'express';
import { supabaseAsUser, supabaseAdmin } from '../supabase.js';
import { requireAuth, requireCore } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// GET /api/dashboard/cliente — HomeBanking summary
router.get('/cliente', async (req, res) => {
  const sb = supabaseAsUser(req.token);
  const uid = req.user.id;

  const [
    { data: cuentas },
    { data: txRecientes },
    { data: pagosRecientes },
    { data: prestamos },
    { data: ahorro }
  ] = await Promise.all([
    sb.from('cuentas').select('*').eq('user_id', uid).eq('estado', 'activa'),
    sb.from('transacciones').select('tipo,monto,descripcion,canal,fecha')
      .eq('user_id', uid).order('fecha', { ascending: false }).limit(5),
    sb.from('pagos').select('servicio,empresa,monto,fecha')
      .eq('user_id', uid).order('fecha', { ascending: false }).limit(5),
    sb.from('solicitudes_prestamo').select('estado,monto,cuota_mensual,plazo_meses,created_at')
      .eq('user_id', uid).order('created_at', { ascending: false }).limit(3),
    sb.from('cuentas_ahorro').select('*').eq('user_id', uid).eq('activa', true).limit(1)
  ]);

  const saldo_total = (cuentas || []).reduce((s, c) => s + Number(c.saldo), 0);
  const saldo_ahorro = ahorro?.[0]?.saldo || 0;
  const meta_ahorro  = ahorro?.[0]?.meta_ahorro || 0;
  const avance_meta  = meta_ahorro > 0 ? Math.round(saldo_ahorro / meta_ahorro * 1000) / 10 : 0;

  return res.json({
    success: true,
    data: {
      saldo_total,
      num_cuentas: (cuentas || []).length,
      cuentas: cuentas || [],
      transacciones_recientes: txRecientes || [],
      pagos_recientes: pagosRecientes || [],
      prestamos_activos: prestamos || [],
      ahorro: { saldo: saldo_ahorro, meta: meta_ahorro, avance_pct: avance_meta }
    }
  });
});

// GET /api/dashboard/gerencial — Core Financiero
router.get('/gerencial', requireCore, async (req, res) => {
  const [
    { data: resumen_clientes, count: total_clientes },
    { data: prestamos_recientes },
    { data: scoring_dist },
    { data: tx_hoy }
  ] = await Promise.all([
    supabaseAdmin.from('perfiles').select('*', { count: 'exact', head: true }).eq('rol', 'cliente'),
    supabaseAdmin.from('solicitudes_prestamo')
      .select('estado,monto,perfiles!user_id(nombre,apellido)')
      .order('created_at', { ascending: false }).limit(10),
    supabaseAdmin.from('scores_transaccionales')
      .select('segmento_preliminar, score_transaccional'),
    supabaseAdmin.from('transacciones')
      .select('tipo, monto')
      .gte('fecha', new Date().toISOString().split('T')[0])
  ]);

  // Distribución de segmentos
  const segmentos = (scoring_dist || []).reduce((acc, s) => {
    const seg = s.segmento_preliminar || 'SIN_SCORE';
    acc[seg] = (acc[seg] || 0) + 1;
    return acc;
  }, {});

  // KPIs del día
  const txs = tx_hoy || [];
  const creditos_hoy = txs.filter(t => t.tipo === 'credito').reduce((s, t) => s + Number(t.monto), 0);
  const debitos_hoy  = txs.filter(t => t.tipo === 'debito').reduce((s, t) => s + Number(t.monto), 0);

  // Préstamos por estado
  const prestamos_por_estado = (prestamos_recientes || []).reduce((acc, p) => {
    acc[p.estado] = (acc[p.estado] || 0) + 1;
    return acc;
  }, {});

  return res.json({
    success: true,
    data: {
      total_clientes: total_clientes || 0,
      prestamos_recientes: prestamos_recientes || [],
      prestamos_por_estado,
      segmentos_scoring: segmentos,
      kpis_hoy: { creditos_hoy, debitos_hoy, num_transacciones: txs.length }
    }
  });
});

export default router;
