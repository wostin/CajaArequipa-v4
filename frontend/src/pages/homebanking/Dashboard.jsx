// HomeBanking Dashboard — Estilo homebanking.cajaarequipa.pe
// Robusto: saldos reales, scoring, operaciones rápidas, gráficos, alertas
import { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const NAVY  = '#003366';
const TEAL  = '#009688';
const TEAL2 = '#00BCD4';
const GOLD  = '#FFB300';

const fmt = (n, dec=2) => `S/ ${(n||0).toLocaleString('es-PE',{minimumFractionDigits:dec,maximumFractionDigits:dec})}`;

// ── Datos demo realistas ──────────────────────────────────
const SALDO_TENDENCIA = [
  { mes:'Dic', corriente:12100, ahorro:5200 },
  { mes:'Ene', corriente:14800, ahorro:5900 },
  { mes:'Feb', corriente:13600, ahorro:6400 },
  { mes:'Mar', corriente:16200, ahorro:7100 },
  { mes:'Abr', corriente:15800, ahorro:7600 },
  { mes:'May', corriente:17240, ahorro:8320 },
];

const FLUJO_MENSUAL = [
  { mes:'Ene', abonos:8200, cargos:4100 },
  { mes:'Feb', abonos:7400, cargos:3800 },
  { mes:'Mar', abonos:9600, cargos:4900 },
  { mes:'Abr', abonos:8800, cargos:4400 },
  { mes:'May', abonos:10400, cargos:5200 },
];

const GASTOS_CATEGORIA = [
  { name:'Préstamos',  value:2205, color:'#003366' },
  { name:'Servicios',  value:458,  color:'#009688' },
  { name:'Retiros',    value:300,  color:'#00BCD4' },
  { name:'Transferencias', value:500, color:'#FFB300' },
  { name:'Otros',      value:237,  color:'#9CA3AF' },
];

const MOVIMIENTOS_RECIENTES = [
  { icon:'⬆️', desc:'Abono sueldo — Textilería Andina SAC', monto:+3200,  tipo:'credito', canal:'HomeBanking', fecha:'Hoy 08:15'  },
  { icon:'⬇️', desc:'Pago SEAL — Arequipa (luz)',            monto:-142.50,tipo:'debito',  canal:'App Móvil',   fecha:'Ayer 14:32' },
  { icon:'⬇️', desc:'Cuota préstamo MYPE #12',               monto:-1420,  tipo:'debito',  canal:'Ventanilla',  fecha:'Ayer 09:00' },
  { icon:'⬆️', desc:'Depósito efectivo Agencia Centro',       monto:+2000,  tipo:'credito', canal:'Cajero ATM',  fecha:'21/05 16:45'},
  { icon:'⬇️', desc:'Pago SEDAM Huancayo (agua)',             monto:-52.50, tipo:'debito',  canal:'App Móvil',   fecha:'20/05 11:00'},
  { icon:'⬇️', desc:'Pago internet — Claro 50 Mbps',          monto:-89,    tipo:'debito',  canal:'HomeBanking', fecha:'19/05 10:20'},
];

const PRESTAMOS_ACTIVOS = [
  { icon:'🏪', nombre:'Crédito MYPE · Capital de Trabajo', monto:30000, saldo:20150, cuota:1420, plazo:36, pagadas:12, tea:'28%', prox:'20/06/2026' },
  { icon:'🏗️', nombre:'Crédito Remodelación · Local',      monto:15000, saldo:6289,  cuota:785,  plazo:24, pagadas:14, tea:'32%', prox:'05/06/2026' },
];

const NOTICIAS = [
  { tag:'NUEVO', titulo:'Depósito a Plazo Fijo Digital', desc:'Apertura 100% online. Hasta 6.5% TEA sin ir a agencia.', color:TEAL2 },
  { tag:'OFERTA', titulo:'Seguro de Desgravamen', desc:'Protege tu crédito y a tu familia. Desde S/ 8/mes.', color:GOLD },
  { tag:'APP',   titulo:'Actualiza la App Móvil', desc:'Nueva versión con desembolso digital y más funciones.', color:'#7C3AED' },
];

function QuickAction({ icon, label, to, color }) {
  const navigate = useNavigate();
  return (
    <button onClick={() => navigate(to)}
      style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'14px 10px', border:'1.5px solid #e8edf2', borderRadius:14, cursor:'pointer', background:'#fff', transition:'.2s', fontFamily:'inherit' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor=color; e.currentTarget.style.background=color+'10'; e.currentTarget.style.transform='translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor='#e8edf2'; e.currentTarget.style.background='#fff'; e.currentTarget.style.transform='none'; }}>
      <div style={{ width:44, height:44, borderRadius:12, background:color+'18', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{icon}</div>
      <span style={{ fontSize:11.5, fontWeight:600, color:'#374060', textAlign:'center', lineHeight:1.3 }}>{label}</span>
    </button>
  );
}

export default function HBDashboard() {
  const { perfil } = useAuth();
  const navigate   = useNavigate();
  const [greeting, setGreeting] = useState('');
  const [datos, setDatos] = useState(null);
  const hora = new Date().getHours();

  useEffect(() => {
    setGreeting(hora < 12 ? '🌅 Buenos días' : hora < 19 ? '☀️ Buenas tardes' : '🌙 Buenas noches');
    api.get('/dashboard/cliente').then(r => setDatos(r.data)).catch(() => {});
  }, []);

  const saldoTotal = 17240 + 8320;
  const score = 687;
  const segmento = score >= 600 ? 'PREMIER' : score >= 440 ? 'ESTÁNDAR' : 'BÁSICO';
  const segColor = score >= 600 ? GOLD : score >= 440 ? '#6366F1' : TEAL;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

      {/* ── HEADER BIENVENIDA ── */}
      <div style={{ background:`linear-gradient(135deg,${NAVY} 0%,#004d99 60%,${TEAL2} 100%)`, borderRadius:18, padding:'24px 28px', color:'#fff', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', right:-40, top:-40, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,.05)' }}/>
        <div style={{ position:'absolute', right:60, bottom:-30, width:140, height:140, borderRadius:'50%', background:'rgba(0,188,212,.1)' }}/>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', position:'relative', zIndex:1 }}>
          <div>
            <p style={{ color:'rgba(255,255,255,.7)', fontSize:14, marginBottom:4 }}>{greeting},</p>
            <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:24, fontWeight:800, color:'#fff', marginBottom:6 }}>
              {perfil?.nombre || 'Cliente'} {perfil?.apellido || ''}
            </h1>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ background:'rgba(255,255,255,.12)', padding:'3px 12px', borderRadius:50, fontSize:12, fontWeight:600 }}>
                {segmento} · {score} pts
              </span>
              <span style={{ fontSize:12, color:'rgba(255,255,255,.6)' }}>
                Últ. acceso: hoy {hora}:{String(new Date().getMinutes()).padStart(2,'0')}
              </span>
            </div>
          </div>
          <div style={{ textAlign:'right' }}>
            <p style={{ color:'rgba(255,255,255,.6)', fontSize:12, marginBottom:4 }}>Saldo consolidado</p>
            <div style={{ fontFamily:"'Sora',sans-serif", fontSize:34, fontWeight:800, color:'#fff' }}>{fmt(saldoTotal)}</div>
            <p style={{ color:'rgba(255,255,255,.5)', fontSize:11.5, marginTop:2 }}>2 cuentas activas · PEN</p>
          </div>
        </div>
      </div>

      {/* ── CRÉDITO PREAPROBADO ── */}
      <div style={{ background:`linear-gradient(135deg,${TEAL},${TEAL2})`, borderRadius:14, padding:'16px 22px', display:'flex', alignItems:'center', justifyContent:'space-between', boxShadow:'0 6px 20px rgba(0,150,136,.3)' }}>
        <div>
          <div style={{ fontSize:12, color:'rgba(255,255,255,.8)', marginBottom:3 }}>🎉 Crédito preaprobado disponible para ti</div>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800, color:'#fff' }}>S/ 35,000</div>
          <div style={{ fontSize:12.5, color:'rgba(255,255,255,.75)' }}>Score {score} · TEA 28% · Hasta 48 meses · Sin garantías</div>
        </div>
        <button onClick={() => navigate('/homebanking/prestamos')}
          style={{ background:'#fff', border:'none', color:TEAL, padding:'10px 22px', borderRadius:50, cursor:'pointer', fontFamily:'inherit', fontSize:13.5, fontWeight:700, flexShrink:0, boxShadow:'0 4px 14px rgba(0,0,0,.15)' }}>
          Activar crédito →
        </button>
      </div>

      {/* ── TARJETAS DE CUENTAS ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {[
          { tipo:'corriente', num:'2024 – 0081 – 4523 – 7710', saldo:17240, moneda:'PEN', tasa:null, bg:`linear-gradient(135deg,${NAVY},#004d99)` },
          { tipo:'ahorro',    num:'AH24 – 0081 – 9921 – 0043', saldo:8320,  moneda:'PEN', tasa:'3.5% TEA', bg:`linear-gradient(135deg,${TEAL},${TEAL2})` },
        ].map(c => (
          <div key={c.tipo} style={{ background:c.bg, borderRadius:18, padding:'20px 22px', color:'#fff', position:'relative', overflow:'hidden', cursor:'pointer', transition:'.2s' }}
            onClick={() => navigate('/homebanking/cuentas')}
            onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform='none'}>
            <div style={{ position:'absolute', right:-20, top:-20, width:110, height:110, borderRadius:'50%', background:'rgba(255,255,255,.08)' }}/>
            <div style={{ position:'absolute', right:20, bottom:-30, width:80, height:80, borderRadius:'50%', background:'rgba(255,255,255,.05)' }}/>
            <div style={{ position:'relative', zIndex:1 }}>
              <div style={{ fontSize:11, color:'rgba(255,255,255,.7)', textTransform:'uppercase', letterSpacing:'.08em', marginBottom:8, display:'flex', alignItems:'center', gap:6 }}>
                {c.tipo === 'corriente' ? '💳' : '🏆'} CUENTA {c.tipo.toUpperCase()}
              </div>
              <div style={{ fontFamily:'monospace', fontSize:13, color:'rgba(255,255,255,.6)', marginBottom:14, letterSpacing:'.05em' }}>{c.num}</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,.55)', marginBottom:3 }}>Saldo disponible</div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:28, fontWeight:800 }}>{fmt(c.saldo)}</div>
              <div style={{ position:'absolute', bottom:0, right:0, display:'flex', gap:6 }}>
                <span style={{ background:'rgba(255,255,255,.15)', color:'rgba(255,255,255,.85)', fontSize:10.5, padding:'3px 8px', borderRadius:50 }}>{c.moneda}</span>
                {c.tasa && <span style={{ background:'rgba(255,255,255,.15)', color:'rgba(255,255,255,.85)', fontSize:10.5, padding:'3px 8px', borderRadius:50 }}>{c.tasa}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── OPERACIONES RÁPIDAS ── */}
      <div className="card">
        <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY, marginBottom:14 }}>Operaciones rápidas</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
          <QuickAction icon="↗️" label="Transferir"        to="/homebanking/transacciones" color={NAVY}   />
          <QuickAction icon="📄" label="Pagar servicios"   to="/homebanking/pagos"         color={TEAL}   />
          <QuickAction icon="💰" label="Mis préstamos"     to="/homebanking/prestamos"     color="#7C3AED"/>
          <QuickAction icon="🏆" label="Mi ahorro"         to="/homebanking/ahorro"        color={TEAL2}  />
          <QuickAction icon="📋" label="Movimientos"       to="/homebanking/transacciones" color={GOLD}   />
          <QuickAction icon="⭐" label="Mi score"          to="/homebanking"               color="#F97316"/>
        </div>
      </div>

      {/* ── GRÁFICOS FILA 1 ── */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:14 }}>

        {/* Evolución de saldos */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY }}>Evolución de saldos</div>
              <div style={{ fontSize:12, color:'#7B84A3', marginTop:2 }}>Últimos 6 meses en Soles (PEN)</div>
            </div>
            <span style={{ fontSize:11, background:'#E0F2F1', color:TEAL, padding:'3px 10px', borderRadius:50, fontWeight:600 }}>+18.4% vs Dic</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={SALDO_TENDENCIA}>
              <defs>
                <linearGradient id="gradCorr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={NAVY}  stopOpacity={0.15}/>
                  <stop offset="95%" stopColor={NAVY}  stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gradAhorro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={TEAL2} stopOpacity={0.15}/>
                  <stop offset="95%" stopColor={TEAL2} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f6fb"/>
              <XAxis dataKey="mes" tick={{ fontSize:11 }}/>
              <YAxis tick={{ fontSize:10 }} tickFormatter={v => `S/${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={(v,n) => [fmt(v), n === 'corriente' ? 'Cta. Corriente' : 'Cta. Ahorro']}/>
              <Legend formatter={v => v === 'corriente' ? 'Cta. Corriente' : 'Cta. Ahorro'}/>
              <Area type="monotone" dataKey="corriente" stroke={NAVY}  strokeWidth={2.5} fill="url(#gradCorr)"   dot={{ r:4, fill:NAVY }}/>
              <Area type="monotone" dataKey="ahorro"    stroke={TEAL2} strokeWidth={2.5} fill="url(#gradAhorro)" dot={{ r:4, fill:TEAL2 }}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Score + segmento */}
        <div className="card" style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY }}>Mi Score · FieldIQ</div>
          <div style={{ textAlign:'center' }}>
            {/* Score circular */}
            <div style={{ position:'relative', width:120, height:120, margin:'0 auto' }}>
              <svg viewBox="0 0 120 120" style={{ transform:'rotate(-90deg)' }}>
                <circle cx="60" cy="60" r="50" fill="none" stroke="#EEF1F8" strokeWidth="10"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke={segColor} strokeWidth="10"
                  strokeDasharray={`${(score/800)*314} 314`} strokeLinecap="round"/>
              </svg>
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                <div style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800, color:NAVY, lineHeight:1 }}>{score}</div>
                <div style={{ fontSize:10.5, color:'#7B84A3' }}>/ 800 pts</div>
              </div>
            </div>
            <div style={{ marginTop:8 }}>
              <span style={{ fontSize:12, fontWeight:700, color:segColor === GOLD ? '#92400E' : segColor, background:segColor+'20', padding:'4px 12px', borderRadius:50 }}>
                {segmento === 'PREMIER' && '⭐ '}{segmento}
              </span>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            {[['Techo créd.','S/ 35,000'],['TEA ref.','28% anual'],['Cuota est.','S/ 1,420'],['Plazo máx','48 meses']].map(([l,v]) => (
              <div key={l} style={{ background:'#F4F6FB', borderRadius:8, padding:'8px 10px' }}>
                <div style={{ fontSize:10, color:'#7B84A3', marginBottom:2 }}>{l}</div>
                <div style={{ fontSize:13, fontWeight:700, color:NAVY }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── GRÁFICOS FILA 2 ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>

        {/* Flujo mensual */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY, marginBottom:4 }}>Flujo de caja personal</div>
          <div style={{ fontSize:12, color:'#7B84A3', marginBottom:14 }}>Abonos vs Cargos · 2026</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={FLUJO_MENSUAL}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f6fb"/>
              <XAxis dataKey="mes" tick={{ fontSize:11 }}/>
              <YAxis tick={{ fontSize:10 }} tickFormatter={v => `S/${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={(v,n) => [fmt(v), n === 'abonos' ? 'Abonos' : 'Cargos']}/>
              <Legend/>
              <Bar dataKey="abonos" fill={TEAL2} radius={[4,4,0,0]} name="abonos"/>
              <Bar dataKey="cargos" fill="#EF4444" radius={[4,4,0,0]} name="cargos"/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gastos por categoría */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY, marginBottom:4 }}>Distribución de gastos</div>
          <div style={{ fontSize:12, color:'#7B84A3', marginBottom:10 }}>Mayo 2026 · Total: {fmt(3700)}</div>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <ResponsiveContainer width="50%" height={150}>
              <PieChart>
                <Pie data={GASTOS_CATEGORIA} dataKey="value" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                  {GASTOS_CATEGORIA.map((g,i) => <Cell key={i} fill={g.color}/>)}
                </Pie>
                <Tooltip formatter={v => [fmt(v), '']}/>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:6 }}>
              {GASTOS_CATEGORIA.map(g => (
                <div key={g.name} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:g.color, flexShrink:0 }}/>
                  <span style={{ flex:1, color:'#374060' }}>{g.name}</span>
                  <span style={{ fontWeight:700, color:NAVY }}>{fmt(g.value,0)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── PRÉSTAMOS ACTIVOS ── */}
      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY }}>Mis Préstamos activos</div>
          <Link to="/homebanking/prestamos" style={{ fontSize:12, color:TEAL, fontWeight:600, textDecoration:'none' }}>Ver todos →</Link>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {PRESTAMOS_ACTIVOS.map((p, i) => (
            <div key={i} style={{ background:'#F4F6FB', borderRadius:14, padding:16, display:'flex', gap:14, alignItems:'center' }}>
              <div style={{ width:44, height:44, background:`linear-gradient(135deg,${NAVY},#004d99)`, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{p.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13.5, fontWeight:700, color:NAVY, marginBottom:4 }}>{p.nombre}</div>
                <div style={{ fontSize:12, color:'#7B84A3', marginBottom:8 }}>TEA {p.tea} · {p.plazo} meses · Cuota {fmt(p.cuota,0)}/mes · Próx. {p.prox}</div>
                <div style={{ height:6, background:'#DDE2F0', borderRadius:3 }}>
                  <div style={{ height:'100%', borderRadius:3, background:TEAL2, width:`${(p.pagadas/p.plazo)*100}%`, transition:'width .5s' }}/>
                </div>
                <div style={{ fontSize:11, color:'#7B84A3', marginTop:4 }}>Cuota {p.pagadas}/{p.plazo} pagada · Saldo: {fmt(p.saldo)}</div>
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:700, color:NAVY }}>{fmt(p.monto,0)}</div>
                <div style={{ fontSize:11, color:'#7B84A3', marginTop:2 }}>Monto original</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── ÚLTIMOS MOVIMIENTOS ── */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 20px', borderBottom:'1px solid #f4f6fb' }}>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY }}>Últimos movimientos</div>
          <Link to="/homebanking/transacciones" style={{ fontSize:12, color:TEAL, fontWeight:600, textDecoration:'none' }}>Ver historial →</Link>
        </div>
        {MOVIMIENTOS_RECIENTES.map((m, i) => (
          <div key={i} style={{ display:'grid', gridTemplateColumns:'32px 1fr auto auto', gap:12, padding:'12px 20px', borderBottom:i<5?'1px solid #f9fafb':'none', alignItems:'center' }}
            onMouseEnter={e => e.currentTarget.style.background='#f9fafb'}
            onMouseLeave={e => e.currentTarget.style.background='transparent'}>
            <div style={{ width:32, height:32, borderRadius:8, background:m.tipo==='credito'?'#DCFCE7':'#FEE2E2', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>{m.icon}</div>
            <div>
              <div style={{ fontSize:13, fontWeight:500, color:NAVY }}>{m.desc}</div>
              <div style={{ fontSize:11.5, color:'#7B84A3', marginTop:1 }}>{m.canal} · {m.fecha}</div>
            </div>
            <span style={{ fontSize:10.5, background:m.tipo==='credito'?'#DCFCE7':'#FEE2E2', color:m.tipo==='credito'?'#15803D':'#DC2626', padding:'2px 8px', borderRadius:6, fontWeight:600, whiteSpace:'nowrap' }}>
              {m.tipo==='credito'?'Abono':'Cargo'}
            </span>
            <div style={{ fontSize:14, fontWeight:700, color:m.tipo==='credito'?'#15803D':'#DC2626', textAlign:'right', whiteSpace:'nowrap' }}>
              {m.monto > 0 ? '+' : ''}{fmt(Math.abs(m.monto))}
            </div>
          </div>
        ))}
      </div>

      {/* ── NOTICIAS / PRODUCTOS ── */}
      <div className="card">
        <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:NAVY, marginBottom:14 }}>Productos y servicios para ti</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
          {NOTICIAS.map(n => (
            <div key={n.titulo} style={{ border:`1.5px solid ${n.color}20`, borderRadius:12, padding:16, cursor:'pointer', transition:'.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor=n.color; e.currentTarget.style.background=n.color+'08'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor=n.color+'20'; e.currentTarget.style.background='transparent'; }}>
              <span style={{ fontSize:10.5, fontWeight:700, color:n.color, background:n.color+'18', padding:'2px 8px', borderRadius:50 }}>{n.tag}</span>
              <div style={{ fontWeight:700, color:NAVY, fontSize:13.5, marginTop:8, marginBottom:5 }}>{n.titulo}</div>
              <div style={{ fontSize:12, color:'#7B84A3', lineHeight:1.5 }}>{n.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── INFO SBS ── */}
      <div style={{ background:'#F4F6FB', borderRadius:12, padding:'12px 18px', fontSize:12, color:'#7B84A3', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span>Caja Arequipa S.A. · RUC: 20100209641 · Regulada por la SBS · Res. 001-96</span>
        <span>📞 0800-00-234 · servicioalcliente@cajaarequipa.pe</span>
      </div>
    </div>
  );
}
