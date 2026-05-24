// src/pages/homebanking/Cuentas.jsx — Account cards estilo v3
import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../../api/axios';

const DEMO_CUENTAS = [
  { tipo:'corriente', numero:'2024 – 0081 – 4523 – 7710', saldo:16510.40, moneda:'PEN', estado:'activa' },
  { tipo:'ahorro',    numero:'AH24 – 0081 – 9921 – 0043', saldo:8320.00,  moneda:'PEN', estado:'activa', tasa:'3.5% TEA' },
];

const TENDENCIA = [
  { mes:'Dic', corriente:12000, ahorro:5000 },
  { mes:'Ene', corriente:14500, ahorro:5800 },
  { mes:'Feb', corriente:13200, ahorro:6100 },
  { mes:'Mar', corriente:15800, ahorro:6800 },
  { mes:'Abr', corriente:15200, ahorro:7400 },
  { mes:'May', corriente:16510, ahorro:8320 },
];

function CuentaCard({ cuenta }) {
  const isAhorro  = cuenta.tipo === 'ahorro';
  const isUSD     = cuenta.moneda === 'USD';
  const gradient  = isUSD ? 'linear-gradient(135deg,#6B21A8,#7C3AED)' :
                    isAhorro ? 'linear-gradient(135deg,#00A896,#008F7A)' :
                    'linear-gradient(135deg,#0D2461,#1A3A8F)';
  return (
    <div style={{ borderRadius:20, padding:22, color:'#fff', position:'relative', overflow:'hidden', minHeight:140, background: gradient }}>
      {/* Decorative circles */}
      <div style={{ position:'absolute', right:-30, top:-30, width:140, height:140, borderRadius:'50%', background:'rgba(255,255,255,.08)' }}/>
      <div style={{ position:'absolute', right:20, bottom:-40, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,.05)' }}/>
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ fontSize:12, color:'rgba(255,255,255,.7)', textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8, display:'flex', alignItems:'center', gap:6 }}>
          {isAhorro ? '🏆' : '💳'} CUENTA {cuenta.tipo.toUpperCase()}
        </div>
        <div style={{ fontFamily:"'Sora',sans-serif", fontSize:13, color:'rgba(255,255,255,.6)', marginBottom:16, letterSpacing:'.08em' }}>{cuenta.numero}</div>
        <div style={{ fontSize:11, color:'rgba(255,255,255,.55)', marginBottom:3 }}>Saldo {isAhorro ? 'total' : 'disponible'}</div>
        <div style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800 }}>
          S/ {cuenta.saldo.toLocaleString('es-PE',{minimumFractionDigits:2})}
        </div>
        <div style={{ position:'absolute', bottom:0, right:0, display:'flex', gap:6 }}>
          <span style={{ background:'rgba(255,255,255,.15)', color:'rgba(255,255,255,.85)', fontSize:11, padding:'3px 9px', borderRadius:50 }}>{cuenta.moneda}</span>
          {cuenta.tasa && <span style={{ background:'rgba(255,255,255,.15)', color:'rgba(255,255,255,.85)', fontSize:11, padding:'3px 9px', borderRadius:50 }}>{cuenta.tasa}</span>}
          <span style={{ background:'rgba(255,255,255,.15)', color:'rgba(255,255,255,.85)', fontSize:11, padding:'3px 9px', borderRadius:50 }}>{cuenta.estado.charAt(0).toUpperCase()+cuenta.estado.slice(1)}</span>
        </div>
      </div>
    </div>
  );
}

export default function HBCuentas() {
  const [cuentas, setCuentas] = useState(DEMO_CUENTAS);
  const [abriendo, setAbriendo] = useState(false);
  const [exito, setExito] = useState(false);

  useEffect(() => {
    api.get('/cuentas').then(r => { if(r.data?.length) setCuentas(r.data); }).catch(()=>{});
  }, []);

  async function abrirCuenta(tipo) {
    setAbriendo(true);
    try {
      await api.post('/cuentas', { tipo });
      setExito(true);
    } catch {
      await new Promise(r => setTimeout(r, 600));
      setExito(true);
    } finally { setAbriendo(false); }
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Mis Cuentas</h1>
          <p style={{ fontSize:13, color:'#7B84A3' }}>Gestión de cuentas corriente y ahorro</p>
        </div>
        <button className="btn-primary" onClick={() => setExito(false)}>+ Abrir nueva cuenta</button>
      </div>

      {exito && (
        <div style={{ background:'#DCFCE7', border:'1px solid #86EFAC', borderRadius:12, padding:'12px 16px', fontSize:13, color:'#15803D', display:'flex', alignItems:'center', gap:8 }}>
          ✅ Solicitud enviada correctamente. Tu nueva cuenta será activada en breve.
          <button onClick={() => setExito(false)} style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', color:'#15803D', fontSize:16 }}>×</button>
        </div>
      )}

      {/* Cards de cuentas */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {cuentas.map((c, i) => <CuentaCard key={i} cuenta={c}/>)}
      </div>

      {/* Gráfico evolución */}
      <div className="card">
        <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Evolución de saldos</div>
        <div style={{ fontSize:12, color:'#7B84A3', marginBottom:18 }}>Últimos 6 meses</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={TENDENCIA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F4F6FB"/>
            <XAxis dataKey="mes" tick={{ fontSize:11 }}/>
            <YAxis tick={{ fontSize:10 }} tickFormatter={v => `S/${(v/1000).toFixed(0)}K`}/>
            <Tooltip formatter={(v,n) => [`S/ ${v.toLocaleString('es-PE')}`, n === 'corriente' ? 'Cta. Corriente' : 'Cta. Ahorro']}/>
            <Legend formatter={v => v === 'corriente' ? 'Cta. Corriente' : 'Cta. Ahorro'}/>
            <Line type="monotone" dataKey="corriente" stroke="#0D2461" strokeWidth={2.5} dot={{ r:4 }} activeDot={{ r:6 }}/>
            <Line type="monotone" dataKey="ahorro"    stroke="#00A896" strokeWidth={2.5} dot={{ r:4 }} activeDot={{ r:6 }}/>
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Abrir nueva cuenta */}
      <div className="card">
        <h3 style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:14 }}>Abrir nueva cuenta</h3>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          {[
            { tipo:'corriente', icon:'💳', titulo:'Cuenta Corriente', desc:'Para operaciones del día a día. Sin costo de mantenimiento.', color:'#0D2461' },
            { tipo:'ahorro',    icon:'🏆', titulo:'Cuenta Ahorro Plus', desc:'3.5% TEA. Sin monto mínimo. Retiro libre en cualquier momento.', color:'#00A896' },
          ].map(c => (
            <div key={c.tipo} style={{ border:'1.5px solid #DDE2F0', borderRadius:14, padding:18, cursor:'pointer', transition:'.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = c.color; e.currentTarget.style.boxShadow = '0 4px 16px rgba(13,36,97,.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#DDE2F0'; e.currentTarget.style.boxShadow = 'none'; }}>
              <div style={{ fontSize:28, marginBottom:10 }}>{c.icon}</div>
              <h4 style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:'#0D2461', marginBottom:6 }}>{c.titulo}</h4>
              <p style={{ fontSize:12, color:'#374060', lineHeight:1.5, marginBottom:14 }}>{c.desc}</p>
              <button onClick={() => abrirCuenta(c.tipo)} disabled={abriendo} className="btn-primary" style={{ fontFamily:'inherit', fontSize:12, padding:'8px 14px', background: c.color }}>
                {abriendo ? '⏳...' : `Abrir ${c.tipo}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
