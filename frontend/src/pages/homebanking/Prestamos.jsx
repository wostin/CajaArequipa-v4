// src/pages/homebanking/Prestamos.jsx — Simulador + tabla amortización (v3 quality)
import { useState } from 'react';

function calcCuota(monto, plazo, tea = 0.60) {
  const tem = Math.pow(1 + tea, 1/12) - 1;
  return monto * tem * Math.pow(1+tem, plazo) / (Math.pow(1+tem, plazo) - 1);
}

function tablaAmortizacion(monto, plazo, tea = 0.60) {
  const tem = Math.pow(1+tea, 1/12) - 1;
  const cuota = calcCuota(monto, plazo, tea);
  let saldo = monto;
  return Array.from({ length: plazo }, (_, i) => {
    const interes  = saldo * tem;
    const capital  = cuota - interes;
    saldo -= capital;
    return { n: i+1, cuota, interes, capital, saldo: Math.max(saldo, 0) };
  });
}

const PRESTAMOS_ACTIVOS = [
  { icon:'🏪', tipo:'Crédito MYPE · Capital de Trabajo',  meta:'TEA 28% · 36 meses · Cuota S/ 1,420/mes', pct:33, n:'12/36', monto:'S/ 30,000', prox:'20/06/2026', saldo:20150 },
  { icon:'🏗️', tipo:'Crédito Remodelación · Local Comercial', meta:'TEA 32% · 24 meses · Cuota S/ 785/mes', pct:58, n:'14/24', monto:'S/ 15,000', prox:'05/06/2026', saldo:6289 },
];

export default function HBPrestamos() {
  const [tab, setTab]       = useState('activos'); // activos | simular | solicitar
  const [monto, setMonto]   = useState(20000);
  const [plazo, setPlazo]   = useState(24);
  const [tea]               = useState(0.60);
  const [solEnviada, setSolEnviada] = useState(false);
  const [enviando, setEnviando]     = useState(false);

  const cuota      = calcCuota(monto, plazo, tea);
  const totalPagar = cuota * plazo;
  const totalInt   = totalPagar - monto;
  const tem        = Math.pow(1+tea, 1/12) - 1;
  const tabla      = tablaAmortizacion(monto, Math.min(plazo, 12), tea);

  async function enviarSolicitud() {
    setEnviando(true);
    await new Promise(r => setTimeout(r, 800));
    setSolEnviada(true);
    setEnviando(false);
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Mis Préstamos</h1>
          <p style={{ fontSize:13, color:'#7B84A3' }}>Créditos activos, simulador y solicitudes</p>
        </div>
        {tab !== 'solicitar' && <button className="btn-primary" onClick={() => setTab('solicitar')}>Solicitar nuevo →</button>}
      </div>

      {/* ── Banner preaprobado ── */}
      <div className="preap-banner" style={{ borderRadius:20, padding:'20px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
        <div>
          <div style={{ fontSize:12, color:'rgba(255,255,255,.75)', textTransform:'uppercase', letterSpacing:'.08em', marginBottom:4 }}>🎉 Crédito preaprobado disponible</div>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800, color:'#fff', marginBottom:4 }}>S/ 35,000</div>
          <div style={{ fontSize:13, color:'rgba(255,255,255,.75)' }}>Score 687 · TEA 28% · Hasta 48 meses</div>
        </div>
        <button onClick={() => setTab('solicitar')} style={{ background:'#fff', border:'none', color:'#00A896', padding:'11px 22px', borderRadius:11, fontFamily:'inherit', fontSize:'13.5px', fontWeight:700, cursor:'pointer', flexShrink:0 }}>
          Activar sin papeleos →
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:2, borderBottom:'1px solid #DDE2F0' }}>
        {[['activos','💳 Activos'],['simular','🧮 Simulador'],['solicitar','📝 Solicitar']].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ padding:'10px 18px', fontSize:13, fontWeight:600, background:'none', border:'none', borderBottom: tab===k ? '2px solid #00A896' : '2px solid transparent', color: tab===k ? '#00A896' : '#7B84A3', cursor:'pointer', fontFamily:'inherit', transition:'.2s' }}>{l}</button>
        ))}
      </div>

      {/* ── ACTIVOS ── */}
      {tab === 'activos' && (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {PRESTAMOS_ACTIVOS.map((p, i) => (
            <div key={i} style={{ background:'#F4F6FB', borderRadius:14, padding:18, display:'flex', gap:16, alignItems:'center' }}>
              <div style={{ width:44, height:44, background:'linear-gradient(135deg,#1A3A8F,#0D2461)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{p.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:700, color:'#0D2461', marginBottom:2 }}>{p.tipo}</div>
                <div style={{ fontSize:12, color:'#7B84A3', marginBottom:8 }}>{p.meta}</div>
                <div style={{ height:6, background:'#DDE2F0', borderRadius:3, marginBottom:4 }}>
                  <div style={{ height:'100%', borderRadius:3, background:'#00A896', width:`${p.pct}%`, transition:'width .5s' }}/>
                </div>
                <div style={{ fontSize:'11.5px', color:'#7B84A3' }}>Cuota {p.n} pagada ({p.pct}%) · Saldo: S/ {p.saldo.toLocaleString('es-PE')}</div>
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:700, color:'#0D2461' }}>{p.monto}</div>
                <div style={{ fontSize:12, color:'#7B84A3', marginTop:2 }}>Próx. {p.prox}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── SIMULADOR ── */}
      {tab === 'simular' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div className="card">
            <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:16 }}>🧮 Simulador de cuota</div>
            <div style={{ marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>
                Monto solicitado <span style={{ color:'#00A896' }}>S/ {monto.toLocaleString('es-PE')}</span>
              </div>
              <input type="range" min={500} max={100000} step={500} value={monto}
                onChange={e => setMonto(+e.target.value)}
                style={{ width:'100%', accentColor:'#00A896', height:5, cursor:'pointer' }}/>
            </div>
            <div style={{ marginBottom:20 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>
                Plazo <span style={{ color:'#00A896' }}>{plazo} meses</span>
              </div>
              <input type="range" min={3} max={84} step={1} value={plazo}
                onChange={e => setPlazo(+e.target.value)}
                style={{ width:'100%', accentColor:'#00A896', height:5, cursor:'pointer' }}/>
            </div>
            <div style={{ background:'linear-gradient(135deg,#0D2461,#1A3A8F)', borderRadius:14, padding:20, textAlign:'center', marginBottom:14 }}>
              <div style={{ fontSize:11, color:'rgba(255,255,255,.6)', textTransform:'uppercase', letterSpacing:'.08em', marginBottom:4 }}>Cuota mensual estimada</div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:32, fontWeight:800, color:'#fff' }}>
                S/ {cuota.toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2})}
              </div>
              <div style={{ fontSize:12, color:'rgba(255,255,255,.55)', marginTop:4 }}>
                TEA {(tea*100).toFixed(0)}% · TEM {(tem*100).toFixed(4)}%
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
              {[['Total a pagar',`S/ ${Math.round(totalPagar).toLocaleString('es-PE')}`],['Total intereses',`S/ ${Math.round(totalInt).toLocaleString('es-PE')}`]].map(([l,v]) => (
                <div key={l} style={{ background:'#F4F6FB', borderRadius:10, padding:12, textAlign:'center' }}>
                  <div style={{ fontSize:11, color:'#7B84A3', marginBottom:2 }}>{l}</div>
                  <div style={{ fontSize:14, fontWeight:700, color:'#0D2461' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ background:'#F4F6FB', borderRadius:10, padding:10, fontSize:12, color:'#7B84A3', marginBottom:14 }}>
              📐 <strong>Fórmula:</strong> TEM = (1+TEA)^(1/12)−1 = {(tem*100).toFixed(4)}% · Cuota = M×TEM/[1−(1+TEM)^−n]
            </div>
            <button onClick={() => setTab('solicitar')} className="btn-primary" style={{ width:'100%', fontFamily:'inherit', fontSize:15, padding:13 }}>
              Solicitar este crédito →
            </button>
          </div>

          <div className="card">
            <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Tabla de amortización</div>
            <div style={{ fontSize:12, color:'#7B84A3', marginBottom:14 }}>Primeras {tabla.length} cuotas (método francés)</div>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', fontSize:12, borderCollapse:'collapse' }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid #DDE2F0' }}>
                    {['#','Cuota','Interés','Capital','Saldo'].map(h => (
                      <th key={h} style={{ textAlign:h==='#'?'center':'right', padding:'6px 8px', fontSize:11, color:'#7B84A3', textTransform:'uppercase', letterSpacing:'.06em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tabla.map(r => (
                    <tr key={r.n} style={{ borderBottom:'1px solid #F4F6FB' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#F4F6FB'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ textAlign:'center', padding:'7px 8px', color:'#7B84A3', fontWeight:600 }}>{r.n}</td>
                      <td style={{ textAlign:'right', padding:'7px 8px', fontWeight:700 }}>S/ {r.cuota.toFixed(2)}</td>
                      <td style={{ textAlign:'right', padding:'7px 8px', color:'#F97316' }}>S/ {r.interes.toFixed(2)}</td>
                      <td style={{ textAlign:'right', padding:'7px 8px', color:'#00A896' }}>S/ {r.capital.toFixed(2)}</td>
                      <td style={{ textAlign:'right', padding:'7px 8px', color:'#0D2461', fontWeight:600 }}>S/ {r.saldo.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── SOLICITAR ── */}
      {tab === 'solicitar' && (
        <div style={{ maxWidth:520 }}>
          {solEnviada ? (
            <div style={{ background:'#DCFCE7', border:'1px solid #86EFAC', borderRadius:16, padding:28, textAlign:'center' }}>
              <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
              <h3 style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#15803D', marginBottom:8 }}>¡Solicitud enviada!</h3>
              <p style={{ fontSize:14, color:'#166534', lineHeight:1.6, marginBottom:20 }}>Tu solicitud de S/ {monto.toLocaleString('es-PE')} a {plazo} meses fue recibida. Recibirás respuesta en 48 horas hábiles.</p>
              <button onClick={() => setSolEnviada(false)} className="btn-primary" style={{ fontFamily:'inherit' }}>Nueva solicitud</button>
            </div>
          ) : (
            <div className="card" style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:17, fontWeight:700, color:'#0D2461' }}>📝 Nueva solicitud de crédito</div>
              {[
                { label:'Propósito del crédito', type:'text', placeholder:'Capital de trabajo, remodelación, vehículo...' },
                { label:'Monto solicitado (S/)',  type:'number', placeholder:'Ej. 20000' },
                { label:'Plazo (meses)',           type:'number', placeholder:'Ej. 24' },
                { label:'Actividad económica',     type:'text', placeholder:'Bodega, taller, taxi, agricultura...' },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} className="input-field"/>
                </div>
              ))}
              <div style={{ background:'#EEF1F8', borderRadius:10, padding:12, fontSize:12, color:'#7B84A3' }}>
                ℹ️ Cuota estimada: <strong style={{ color:'#0D2461' }}>S/ {cuota.toFixed(2)}/mes</strong> · TEA {(tea*100).toFixed(0)}% · TEM {(tem*100).toFixed(4)}%
              </div>
              <button onClick={enviarSolicitud} disabled={enviando} className="btn-primary" style={{ width:'100%', fontFamily:'inherit', fontSize:15, padding:13 }}>
                {enviando ? '⏳ Enviando solicitud...' : 'Enviar solicitud →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
