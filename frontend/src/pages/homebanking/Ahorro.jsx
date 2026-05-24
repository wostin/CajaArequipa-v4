// src/pages/homebanking/Ahorro.jsx — Diseño v3 quality
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TASAS = [
  { plazo:'🔓 Plazo Libre',      dias:'Sin restricción de retiro', tasa:'3.5%', color:'#00A896', bg:'#F4F6FB', gold:false },
  { plazo:'📅 Plazo Fijo 30d',   dias:'Bloqueo 30 días',          tasa:'4.5%', color:'#00A896', bg:'#F4F6FB', gold:false },
  { plazo:'📅 Plazo Fijo 90d',   dias:'Bloqueo 90 días',          tasa:'5.5%', color:'#00A896', bg:'#F4F6FB', gold:false },
  { plazo:'🏆 Plazo Fijo 180d',  dias:'Mejor rendimiento',        tasa:'6.5%', color:'#F4C430', bg:'linear-gradient(135deg,#6B21A8,#7C3AED)', gold:true },
];

function calcProyeccion(saldo, deposito, meses, tea) {
  const tem = Math.pow(1 + tea, 1/12) - 1;
  const data = [];
  let s = saldo;
  for (let m = 0; m <= meses; m++) {
    data.push({ mes: m === 0 ? 'Hoy' : `M${m}`, saldo: Math.round(s) });
    s = s * (1 + tem) + deposito;
  }
  return data;
}

export default function HBAhorro() {
  const [deposito, setDeposito] = useState(800);
  const [plazoSel, setPlazoSel] = useState(0);
  const saldo = 8320;
  const metaAhorro = 13400;
  const tasas = [0.035, 0.045, 0.055, 0.065];
  const tea = tasas[plazoSel];
  const proyeccion = calcProyeccion(saldo, deposito, 12, tea);
  const pct = Math.round((saldo / metaAhorro) * 100);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div>
        <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Cuenta de Ahorro</h1>
        <p style={{ fontSize:13, color:'#7B84A3' }}>Cuenta Ahorro Plus · Plazo libre · 3.5% TEA</p>
      </div>

      {/* Ahorro card (purple like v3) */}
      <div style={{ background:'linear-gradient(135deg,#6B21A8,#7C3AED)', borderRadius:20, padding:22, color:'#fff', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', right:-40, top:-40, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,.06)' }}/>
        <div style={{ position:'relative', zIndex:1 }}>
          <div style={{ fontSize:12, color:'rgba(255,255,255,.65)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Saldo actual · Cuenta Ahorro Plus</div>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:30, fontWeight:800, marginBottom:4 }}>S/ {saldo.toLocaleString('es-PE', {minimumFractionDigits:2})}</div>
          <div style={{ fontSize:13, color:'rgba(255,255,255,.7)', marginBottom:16 }}>Meta de ahorro: S/ {metaAhorro.toLocaleString('es-PE')} · {tasas[plazoSel]*100}% TEA</div>
          <div style={{ height:8, background:'rgba(255,255,255,.2)', borderRadius:4, marginBottom:6 }}>
            <div style={{ height:'100%', borderRadius:4, background:'#F4C430', width:`${pct}%`, transition:'width .5s ease' }}/>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'rgba(255,255,255,.6)' }}>
            <span>S/ 0</span><span>{pct}% completado</span><span>S/ {metaAhorro.toLocaleString('es-PE')}</span>
          </div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* Proyección */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Proyección de ahorro</div>
          <div style={{ fontSize:12, color:'#7B84A3', marginBottom:16 }}>Depósito mensual: S/ {deposito.toLocaleString('es-PE')} · TEA {(tea*100).toFixed(1)}%</div>

          <div style={{ marginBottom:16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>
              Depósito mensual <span style={{ color:'#00A896', fontWeight:700 }}>S/ {deposito}</span>
            </div>
            <input type="range" min={100} max={5000} step={100} value={deposito}
              onChange={e => setDeposito(+e.target.value)}
              style={{ width:'100%', accentColor:'#00A896', height:5, cursor:'pointer' }}/>
          </div>

          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={proyeccion}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F6FB"/>
              <XAxis dataKey="mes" tick={{ fontSize:10 }}/>
              <YAxis tick={{ fontSize:10 }} tickFormatter={v => `S/${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={v => [`S/ ${v.toLocaleString('es-PE')}`, 'Saldo proyectado']}/>
              <Line type="monotone" dataKey="saldo" stroke="#7C3AED" strokeWidth={2.5} dot={false}/>
            </LineChart>
          </ResponsiveContainer>

          <div style={{ marginTop:12, background:'#F4F6FB', borderRadius:10, padding:12, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:12, color:'#7B84A3' }}>En 12 meses tendrás</span>
            <span style={{ fontFamily:"'Sora',sans-serif", fontSize:16, fontWeight:700, color:'#6B21A8' }}>
              S/ {(proyeccion[12]?.saldo || 0).toLocaleString('es-PE')}
            </span>
          </div>
        </div>

        {/* Tasas disponibles */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:14 }}>Tasas disponibles</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {TASAS.map((t, i) => (
              <div key={i} onClick={() => setPlazoSel(i)}
                style={{ borderRadius:12, padding:14, display:'flex', justifyContent:'space-between', alignItems:'center', cursor:'pointer', transition:'.2s',
                  background: t.gold ? t.bg : plazoSel === i ? '#E0F2F1' : '#F4F6FB',
                  border: plazoSel === i && !t.gold ? '1.5px solid #00A896' : '1.5px solid transparent',
                }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:14, color: t.gold ? '#fff' : '#0D2461' }}>{t.plazo}</div>
                  <div style={{ fontSize:12, color: t.gold ? 'rgba(255,255,255,.7)' : '#7B84A3' }}>{t.dias}</div>
                </div>
                <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:700, color: t.gold ? '#F4C430' : '#00A896' }}>{t.tasa} TEA</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:14 }}>
            <button className="btn-primary" style={{ width:'100%', fontFamily:'inherit', fontSize:14 }}>
              + Abrir depósito a plazo fijo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
