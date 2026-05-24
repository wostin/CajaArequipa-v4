// src/pages/homebanking/Transacciones.jsx — Historial completo con filtros y gráficos
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../api/axios';

const fmt = n => `S/ ${Math.abs(n || 0).toLocaleString('es-PE', { minimumFractionDigits:2 })}`;

const CANAL_LABELS = { homebanking:'HomeBanking', app_movil:'App Móvil', ventanilla:'Ventanilla', atm:'Cajero ATM', api:'API' };
const CANAL_COLORS = { homebanking:'#0D2461', app_movil:'#00A896', ventanilla:'#F97316', atm:'#6B21A8', api:'#374060' };

// Demo data realista con servicios peruanos
const DEMO_TX = [
  { id:'t1',  tipo:'credito', descripcion:'Abono sueldo — Textilería Andina SAC',   canal:'homebanking', monto:3200,   fecha:'2026-05-23', saldo_post:16510 },
  { id:'t2',  tipo:'debito',  descripcion:'Pago servicio — SEAL Eléctrica',         canal:'app_movil',   monto:142.50, fecha:'2026-05-22', saldo_post:13310 },
  { id:'t3',  tipo:'debito',  descripcion:'Transferencia — Juan Condori Pari',      canal:'homebanking', monto:500,    fecha:'2026-05-21', saldo_post:13167 },
  { id:'t4',  tipo:'debito',  descripcion:'Cuota préstamo MYPE #12 — 36 meses',    canal:'ventanilla',  monto:1420,   fecha:'2026-05-20', saldo_post:13667 },
  { id:'t5',  tipo:'credito', descripcion:'Depósito efectivo — Agencia Huancayo',  canal:'atm',         monto:2000,   fecha:'2026-05-18', saldo_post:15087 },
  { id:'t6',  tipo:'debito',  descripcion:'Pago agua — SEDAM Huancayo',             canal:'app_movil',   monto:52.50,  fecha:'2026-05-16', saldo_post:13087 },
  { id:'t7',  tipo:'credito', descripcion:'Transferencia recibida — Rosa Flores',   canal:'api',         monto:800,    fecha:'2026-05-15', saldo_post:13140 },
  { id:'t8',  tipo:'debito',  descripcion:'Pago internet — Claro 50 Mbps',          canal:'homebanking', monto:89,     fecha:'2026-05-14', saldo_post:12340 },
  { id:'t9',  tipo:'credito', descripcion:'Abono intereses — Cuenta Ahorro Plus',   canal:'homebanking', monto:24.15,  fecha:'2026-05-12', saldo_post:12429 },
  { id:'t10', tipo:'debito',  descripcion:'Retiro ATM — Agencia Centro',            canal:'atm',         monto:300,    fecha:'2026-05-10', saldo_post:12405 },
  { id:'t11', tipo:'debito',  descripcion:'Pago gas GLP — Gas del Pacífico',        canal:'app_movil',   monto:45,     fecha:'2026-05-08', saldo_post:12705 },
  { id:'t12', tipo:'credito', descripcion:'Ingreso venta mercadería',               canal:'homebanking', monto:2400,   fecha:'2026-05-05', saldo_post:12750 },
  { id:'t13', tipo:'debito',  descripcion:'Pago cable — Movistar TV+Internet',      canal:'app_movil',   monto:129,    fecha:'2026-05-03', saldo_post:10350 },
  { id:'t14', tipo:'debito',  descripcion:'Cuota préstamo remodelación #14',        canal:'ventanilla',  monto:785,    fecha:'2026-05-01', saldo_post:10479 },
  { id:'t15', tipo:'credito', descripcion:'Abono sueldo — Textilería Andina SAC',   canal:'homebanking', monto:3200,   fecha:'2026-04-23', saldo_post:11264 },
];

const DATA_MENSUAL = [
  { mes:'Ene', abonos:5800, cargos:3200 },
  { mes:'Feb', abonos:4200, cargos:2800 },
  { mes:'Mar', abonos:6100, cargos:3500 },
  { mes:'Abr', abonos:5200, cargos:3100 },
  { mes:'May', abonos:8424, cargos:3463 },
];

const DATA_CANAL = [
  { name:'HomeBanking', value:45 },
  { name:'App Móvil',   value:30 },
  { name:'Ventanilla',  value:15 },
  { name:'Cajero ATM',  value:8  },
  { name:'API',         value:2  },
];
const PIE_COLORS = ['#0D2461','#00A896','#F97316','#6B21A8','#374060'];

export default function HBTransacciones() {
  const [txs, setTxs]           = useState(DEMO_TX);
  const [cuentas, setCuentas]   = useState([]);
  const [filtro, setFiltro]     = useState('todos');   // todos | credito | debito
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading]   = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ cuenta_id:'', tipo:'credito', descripcion:'', monto:'', canal:'homebanking' });
  const [msg, setMsg]           = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api.get('/cuentas').then(r => setCuentas(r.data?.data || [])).catch(() => {});
    api.get('/transacciones').then(r => { if (r.data?.data?.length) setTxs(r.data.data); }).catch(() => {});
  }, []);

  const txFiltradas = txs.filter(t => {
    const okTipo = filtro === 'todos' || t.tipo === filtro;
    const okBusq = !busqueda || t.descripcion.toLowerCase().includes(busqueda.toLowerCase());
    return okTipo && okBusq;
  });

  const totalAbonos = txs.filter(t => t.tipo === 'credito').reduce((a, t) => a + t.monto, 0);
  const totalCargos = txs.filter(t => t.tipo === 'debito').reduce((a, t) => a + t.monto, 0);

  const registrar = async (e) => {
    e.preventDefault(); setEnviando(true); setMsg('');
    try {
      await api.post('/transacciones', { ...form, monto: +form.monto });
      setMsg('✅ Transacción registrada correctamente');
      setForm(f => ({ ...f, descripcion:'', monto:'' }));
      const r = await api.get('/transacciones');
      if (r.data?.data?.length) setTxs(r.data.data);
    } catch { setMsg('❌ Error al registrar. Verifica el saldo disponible.'); }
    finally { setEnviando(false); }
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Mis Movimientos</h1>
          <p style={{ fontSize:13, color:'#7B84A3' }}>Historial de transacciones · {txs.length} registros</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary" style={{ fontFamily:'inherit' }}>
          {showForm ? '× Cerrar' : '+ Registrar movimiento'}
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
        {[
          { label:'Total abonos', val: fmt(totalAbonos), color:'#15803D', bg:'#DCFCE7', icon:'⬆️' },
          { label:'Total cargos', val: fmt(totalCargos), color:'#DC2626', bg:'#FEE2E2', icon:'⬇️' },
          { label:'Flujo neto',   val: fmt(totalAbonos - totalCargos), color: totalAbonos >= totalCargos ? '#15803D' : '#DC2626', bg: totalAbonos >= totalCargos ? '#DCFCE7' : '#FEE2E2', icon:'⚖️' },
        ].map(k => (
          <div key={k.label} className="card" style={{ display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:k.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{k.icon}</div>
            <div>
              <div style={{ fontSize:12, color:'#7B84A3', marginBottom:2 }}>{k.label}</div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:700, color:k.color }}>{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficos */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:14 }}>
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Abonos vs Cargos · 2026</div>
          <div style={{ fontSize:12, color:'#7B84A3', marginBottom:14 }}>Últimos 5 meses en Soles</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={DATA_MENSUAL}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F6FB"/>
              <XAxis dataKey="mes" tick={{ fontSize:11 }}/>
              <YAxis tick={{ fontSize:10 }} tickFormatter={v => `S/${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={(v, n) => [fmt(v), n === 'abonos' ? 'Abonos' : 'Cargos']}/>
              <Bar dataKey="abonos" fill="#00A896" radius={[4,4,0,0]}/>
              <Bar dataKey="cargos" fill="#F97316" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Por canal</div>
          <div style={{ fontSize:12, color:'#7B84A3', marginBottom:8 }}>Distribución de operaciones</div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={DATA_CANAL} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={30}>
                {DATA_CANAL.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]}/>)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v}%`, n]}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexDirection:'column', gap:4, marginTop:8 }}>
            {DATA_CANAL.map((d, i) => (
              <div key={d.name} style={{ display:'flex', alignItems:'center', gap:6, fontSize:11 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:PIE_COLORS[i], flexShrink:0 }}/>
                <span style={{ flex:1, color:'#374060' }}>{d.name}</span>
                <span style={{ fontWeight:600, color:'#0D2461' }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Formulario */}
      {showForm && (
        <div className="card" style={{ border:'2px solid #00A896' }}>
          <h3 style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:14 }}>Registrar transacción</h3>
          {msg && <div style={{ background: msg.startsWith('✅') ? '#DCFCE7' : '#FEE2E2', borderRadius:8, padding:'8px 12px', fontSize:13, color: msg.startsWith('✅') ? '#15803D' : '#DC2626', marginBottom:12 }}>{msg}</div>}
          <form onSubmit={registrar} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#374060', marginBottom:6 }}>Cuenta</label>
              <select value={form.cuenta_id} onChange={e => setForm(f => ({...f, cuenta_id:e.target.value}))} required className="input-field" style={{ fontSize:13 }}>
                <option value="">Seleccionar...</option>
                {cuentas.filter(c => c.estado === 'activa').map(c => (
                  <option key={c.id} value={c.id}>{c.tipo} — S/ {(c.saldo||0).toFixed(2)}</option>
                ))}
                {cuentas.length === 0 && <option value="demo">Cuenta Corriente (demo)</option>}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#374060', marginBottom:6 }}>Tipo</label>
              <select value={form.tipo} onChange={e => setForm(f => ({...f, tipo:e.target.value}))} className="input-field" style={{ fontSize:13 }}>
                <option value="credito">⬆️ Abono / Depósito</option>
                <option value="debito">⬇️ Cargo / Retiro</option>
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#374060', marginBottom:6 }}>Canal</label>
              <select value={form.canal} onChange={e => setForm(f => ({...f, canal:e.target.value}))} className="input-field" style={{ fontSize:13 }}>
                {Object.entries(CANAL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div style={{ gridColumn:'span 2' }}>
              <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#374060', marginBottom:6 }}>Descripción</label>
              <input value={form.descripcion} onChange={e => setForm(f => ({...f, descripcion:e.target.value}))} required className="input-field" placeholder="Ej. Abono sueldo, Pago servicio..." style={{ fontSize:13 }}/>
            </div>
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#374060', marginBottom:6 }}>Monto (S/)</label>
              <input type="number" min="0.01" step="0.01" value={form.monto} onChange={e => setForm(f => ({...f, monto:e.target.value}))} required className="input-field" placeholder="0.00" style={{ fontSize:13 }}/>
            </div>
            <div style={{ gridColumn:'span 3', display:'flex', justifyContent:'flex-end', gap:10 }}>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary" style={{ fontFamily:'inherit' }}>Cancelar</button>
              <button type="submit" disabled={enviando} className="btn-primary" style={{ fontFamily:'inherit', minWidth:140 }}>
                {enviando ? '⏳ Procesando...' : '✅ Registrar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filtros + tabla */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ padding:'16px 20px', borderBottom:'1px solid #DDE2F0', display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
          <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="🔍 Buscar transacción..." className="input-field" style={{ width:240, fontSize:13 }}/>
          <div style={{ display:'flex', gap:4 }}>
            {[['todos','Todos'],['credito','⬆️ Abonos'],['debito','⬇️ Cargos']].map(([k, l]) => (
              <button key={k} onClick={() => setFiltro(k)} style={{ padding:'6px 14px', borderRadius:8, border:'none', fontSize:12, fontWeight:600, cursor:'pointer', background: filtro === k ? '#0D2461' : '#F4F6FB', color: filtro === k ? '#fff' : '#374060', fontFamily:'inherit' }}>{l}</button>
            ))}
          </div>
          <span style={{ fontSize:12, color:'#7B84A3', marginLeft:'auto' }}>{txFiltradas.length} transacciones</span>
        </div>

        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', fontSize:13, borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#F4F6FB' }}>
                {['Fecha','Descripción','Canal','Tipo','Monto','Saldo post'].map(h => (
                  <th key={h} style={{ textAlign: h === 'Monto' || h === 'Saldo post' ? 'right' : 'left', padding:'10px 16px', fontSize:11, fontWeight:600, color:'#7B84A3', textTransform:'uppercase', letterSpacing:'.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {txFiltradas.map(t => (
                <tr key={t.id} style={{ borderBottom:'1px solid #F4F6FB' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#FAFBFE'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding:'12px 16px', color:'#7B84A3', fontSize:12, whiteSpace:'nowrap' }}>
                    {new Date(t.fecha).toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' })}
                  </td>
                  <td style={{ padding:'12px 16px', fontWeight:500, color:'#0D2461', maxWidth:280 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ fontSize:16 }}>{t.tipo === 'credito' ? '⬆️' : '⬇️'}</span>
                      <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.descripcion}</span>
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:11, background: CANAL_COLORS[t.canal] + '15', color: CANAL_COLORS[t.canal], padding:'2px 8px', borderRadius:6, fontWeight:600 }}>
                      {CANAL_LABELS[t.canal] || t.canal}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:11, fontWeight:600, color: t.tipo === 'credito' ? '#15803D' : '#DC2626', background: t.tipo === 'credito' ? '#DCFCE7' : '#FEE2E2', padding:'2px 8px', borderRadius:6 }}>
                      {t.tipo === 'credito' ? 'Abono' : 'Cargo'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px', textAlign:'right', fontWeight:700, fontSize:14, color: t.tipo === 'credito' ? '#15803D' : '#DC2626' }}>
                    {t.tipo === 'credito' ? '+' : '-'}{fmt(t.monto)}
                  </td>
                  <td style={{ padding:'12px 16px', textAlign:'right', color:'#374060', fontSize:12 }}>
                    {t.saldo_post != null ? fmt(t.saldo_post) : '—'}
                  </td>
                </tr>
              ))}
              {txFiltradas.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign:'center', padding:'40px', color:'#7B84A3' }}>Sin transacciones para los filtros aplicados</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info SBS */}
        <div style={{ padding:'12px 20px', background:'#F4F6FB', borderTop:'1px solid #DDE2F0', fontSize:11, color:'#7B84A3', display:'flex', justifyContent:'space-between' }}>
          <span>Datos en tiempo real · Supabase · RLS activo</span>
          <span>Exportar: <button style={{ background:'none', border:'none', color:'#00A896', cursor:'pointer', fontSize:11, fontWeight:600 }}>PDF</button> · <button style={{ background:'none', border:'none', color:'#00A896', cursor:'pointer', fontSize:11, fontWeight:600 }}>Excel</button></span>
        </div>
      </div>
    </div>
  );
}
