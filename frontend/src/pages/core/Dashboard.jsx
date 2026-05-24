// src/pages/core/Dashboard.jsx — KPIs gerenciales con proceso crediticio real
import { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

// Clasificación mora SBS (Resolución 11356-2008)
const MORA_SBS = [
  { cat:'Normal',     dias:'0 días',     color:'#22C55E', pct:78, monto:3_338_790 },
  { cat:'CPP',        dias:'1–8 días',   color:'#EAB308', pct:10, monto:428_050  },
  { cat:'Deficiente', dias:'9–30 días',  color:'#F97316', pct:6,  monto:256_830  },
  { cat:'Dudoso',     dias:'31–60 días', color:'#EF4444', pct:4,  monto:171_220  },
  { cat:'Pérdida',    dias:'> 60 días',  color:'#7F1D1D', pct:2,  monto:85_610   },
];

const DESEMBOLSOS = [
  { mes:'Ene', monto:142000, aprobados:47, rechazados:8  },
  { mes:'Feb', monto:158000, aprobados:53, rechazados:11 },
  { mes:'Mar', monto:171000, aprobados:57, rechazados:9  },
  { mes:'Abr', monto:165000, aprobados:55, rechazados:13 },
  { mes:'May', monto:187400, aprobados:63, rechazados:7  },
];

const SEGMENTOS = [
  { name:'PREMIER ≥600',    value:312, color:'#F59E0B', techo:'S/ 5,000'  },
  { name:'ESTÁNDAR ≥440',   value:748, color:'#6366F1', techo:'S/ 2,500'  },
  { name:'BÁSICO ≥280',     value:534, color:'#22C55E', techo:'S/ 1,000'  },
  { name:'NO APLICA <280',  value:253, color:'#9CA3AF', techo:'—'         },
];

const FLUJO_CREDITO = [
  { paso:'Solicitud',    n:120, color:'#0D2461' },
  { paso:'Evaluación',   n:98,  color:'#1A3A8F' },
  { paso:'Ficha campo',  n:82,  color:'#00A896' },
  { paso:'Comité',       n:74,  color:'#F97316' },
  { paso:'Aprobado',     n:63,  color:'#22C55E' },
  { paso:'Desembolso',   n:58,  color:'#15803D' },
];

const TOP_AGENCIAS = [
  { nombre:'Huancayo Centro', cartera:820000, mora:3.1, clientes:218, score:541 },
  { nombre:'El Tambo',        cartera:610000, mora:5.4, clientes:174, score:498 },
  { nombre:'Chilca',          cartera:540000, mora:2.8, clientes:152, score:562 },
  { nombre:'Arequipa Centro', cartera:490000, mora:6.2, clientes:138, score:475 },
  { nombre:'Cusco Centro',    cartera:430000, mora:4.0, clientes:121, score:519 },
];

function KpiCard({ titulo, valor, sub, icon, color = '#0D2461', delta, formato = '' }) {
  return (
    <div className="card-hover" style={{ display:'flex', flexDirection:'column', gap:8 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontSize:11, color:'#7B84A3', textTransform:'uppercase', letterSpacing:'.07em', fontWeight:600 }}>{titulo}</span>
        <span style={{ fontSize:20 }}>{icon}</span>
      </div>
      <div style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:800, color }}>{valor}{formato}</div>
      {sub && <div style={{ fontSize:11, color:'#7B84A3' }}>{sub}</div>}
      {delta !== undefined && (
        <div style={{ fontSize:11, fontWeight:700, color: delta >= 0 ? '#15803D' : '#DC2626', display:'flex', alignItems:'center', gap:3 }}>
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}% vs mes anterior
        </div>
      )}
    </div>
  );
}

export default function CoreDashboard() {
  const { perfil } = useAuth();
  const [loading, setLoading] = useState(false);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Dashboard Gerencial</h1>
          <p style={{ fontSize:13, color:'#7B84A3' }}>
            {new Date().toLocaleDateString('es-PE', { weekday:'long', year:'numeric', month:'long', day:'numeric' })} · Core Financiero CMAC Arequipa
          </p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <span style={{ background:'#DCFCE7', color:'#15803D', fontSize:12, fontWeight:700, padding:'4px 12px', borderRadius:50 }}>● Sistema activo</span>
        </div>
      </div>

      {/* KPIs principales */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        <KpiCard titulo="Clientes activos"    valor="1,847"           icon="👥" delta={2.3}  />
        <KpiCard titulo="Cartera total"       valor="S/ 4.28M"        icon="💼" color="#15803D" delta={4.1} />
        <KpiCard titulo="Tasa de mora"        valor="4.2"             icon="⚠️" color="#DC2626" delta={-0.3} formato="%" />
        <KpiCard titulo="Score promedio"      valor="541"             icon="⭐" color="#6366F1" delta={1.8} sub="/ 800 pts máx" />
        <KpiCard titulo="Desembolsos (mes)"   valor="S/ 187.4K"       icon="💸" color="#0D2461" delta={13.6} />
        <KpiCard titulo="Solicitudes pend."   valor="18"              icon="🕐" color="#D97706" sub="Requieren evaluación" />
        <KpiCard titulo="Fichas de campo"     valor="82"              icon="📋" sub="Este mes" />
        <KpiCard titulo="Agencias activas"    valor="30"              icon="🏢" sub="8 regiones del Perú" />
      </div>

      {/* Flujo del proceso crediticio */}
      <div className="card">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <div>
            <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461' }}>Flujo del Proceso Crediticio — Mayo 2026</div>
            <div style={{ fontSize:12, color:'#7B84A3', marginTop:2 }}>Solicitud → Evaluación → Ficha Campo → Comité → Aprobación → Desembolso</div>
          </div>
          <div style={{ background:'#E0F2F1', color:'#00897B', fontSize:12, fontWeight:600, padding:'4px 12px', borderRadius:8 }}>
            Tasa aprobación: {Math.round(63/120*100)}%
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:120 }}>
          {FLUJO_CREDITO.map((f, i) => (
            <div key={f.paso} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:16, fontWeight:800, color:f.color }}>{f.n}</div>
              <div style={{ width:'100%', background:f.color, borderRadius:'6px 6px 0 0', height: `${(f.n/120)*90}px`, transition:'height .5s', minHeight:20 }}/>
              <div style={{ fontSize:10, color:'#7B84A3', textAlign:'center', fontWeight:600 }}>{f.paso}</div>
              {i < FLUJO_CREDITO.length - 1 && (
                <div style={{ position:'absolute', fontSize:16, color:'#DDE2F0' }}>→</div>
              )}
            </div>
          ))}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:12, paddingTop:12, borderTop:'1px solid #F4F6FB', fontSize:12, color:'#7B84A3' }}>
          <span>📊 Conversión: 120 solicitudes → 58 desembolsos (48.3%)</span>
          <span>⏱ Tiempo promedio: 3.2 días hábiles</span>
          <span>💰 Ticket promedio: S/ {(187400/58).toFixed(0)} por desembolso</span>
        </div>
      </div>

      {/* Gráficos fila 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        {/* Desembolsos mensuales */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Desembolsos mensuales</div>
          <div style={{ fontSize:12, color:'#7B84A3', marginBottom:14 }}>Monto (S/) y operaciones aprobadas vs rechazadas</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DESEMBOLSOS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F6FB"/>
              <XAxis dataKey="mes" tick={{ fontSize:11 }}/>
              <YAxis yAxisId="left"  tick={{ fontSize:10 }} tickFormatter={v => `S/${(v/1000).toFixed(0)}K`}/>
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize:10 }}/>
              <Tooltip formatter={(v, n) => n === 'monto' ? [`S/ ${v.toLocaleString('es-PE')}`, 'Monto'] : [v, n === 'aprobados' ? 'Aprobados' : 'Rechazados']}/>
              <Legend/>
              <Bar yAxisId="left"  dataKey="monto"      fill="#0D2461" radius={[4,4,0,0]} name="monto"/>
              <Bar yAxisId="right" dataKey="aprobados"  fill="#00A896" radius={[4,4,0,0]} name="aprobados"/>
              <Bar yAxisId="right" dataKey="rechazados" fill="#EF4444" radius={[4,4,0,0]} name="rechazados"/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Clasificación mora SBS */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:4 }}>Clasificación cartera SBS</div>
          <div style={{ fontSize:11, color:'#7B84A3', marginBottom:10 }}>Res. SBS 11356-2008 · Por días de atraso</div>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={MORA_SBS} dataKey="pct" cx="50%" cy="50%" outerRadius={60} innerRadius={30}>
                {MORA_SBS.map((m, i) => <Cell key={i} fill={m.color}/>)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v}%`, n]}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexDirection:'column', gap:5, marginTop:8 }}>
            {MORA_SBS.map(m => (
              <div key={m.cat} style={{ display:'flex', alignItems:'center', gap:6, fontSize:11 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:m.color, flexShrink:0 }}/>
                <span style={{ flex:1, color:'#374060', fontWeight:500 }}>{m.cat}</span>
                <span style={{ color:'#7B84A3', fontSize:10 }}>{m.dias}</span>
                <span style={{ fontWeight:700, color:m.color, width:28, textAlign:'right' }}>{m.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Segmentos + Top Agencias */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* Segmentos scoring */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:14 }}>Segmentación por Score · Modelo 800 pts</div>
          {SEGMENTOS.map(s => (
            <div key={s.name} style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:4 }}>
                <span style={{ fontWeight:600, color:'#374060' }}>{s.name}</span>
                <div style={{ display:'flex', gap:12 }}>
                  <span style={{ color:'#7B84A3' }}>Techo: {s.techo}</span>
                  <span style={{ fontWeight:700, color:s.color }}>{s.value} clientes</span>
                </div>
              </div>
              <div style={{ height:8, background:'#EEF1F8', borderRadius:4, overflow:'hidden' }}>
                <div style={{ height:'100%', background:s.color, width:`${(s.value/(312+748+534+253))*100}%`, borderRadius:4, transition:'width .5s' }}/>
              </div>
            </div>
          ))}
          <div style={{ marginTop:14, background:'#F4F6FB', borderRadius:10, padding:12, fontSize:11 }}>
            <div style={{ fontWeight:700, color:'#374060', marginBottom:6 }}>📐 Techo crediticio por segmento (TEA 60%)</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, textAlign:'center' }}>
              {[['PREMIER','#F59E0B','S/ 5,000'],['ESTÁNDAR','#6366F1','S/ 2,500'],['BÁSICO','#22C55E','S/ 1,000']].map(([l,c,v]) => (
                <div key={l} style={{ background:'#fff', borderRadius:8, padding:8, border:`1px solid ${c}30` }}>
                  <div style={{ fontWeight:700, color:c, fontSize:10 }}>{l}</div>
                  <div style={{ fontWeight:800, color:'#0D2461', fontSize:14 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top agencias */}
        <div className="card">
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:15, fontWeight:700, color:'#0D2461', marginBottom:14 }}>Top 5 Agencias por Cartera</div>
          {TOP_AGENCIAS.map((ag, i) => (
            <div key={ag.nombre} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12, paddingBottom:12, borderBottom: i < 4 ? '1px solid #F4F6FB' : 'none' }}>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:800, color:'#DDE2F0', width:24, textAlign:'center' }}>{i+1}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'#0D2461' }}>{ag.nombre}</span>
                  <span style={{ fontSize:12, color:'#7B84A3' }}>{ag.clientes} clientes · Ø{ag.score} pts</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ flex:1, height:6, background:'#EEF1F8', borderRadius:3 }}>
                    <div style={{ height:'100%', borderRadius:3, background:'#0D2461', width:`${(ag.cartera/820000)*100}%` }}/>
                  </div>
                  <span style={{ fontSize:12, fontWeight:700, color:'#0D2461', width:60, textAlign:'right' }}>S/ {(ag.cartera/1000).toFixed(0)}K</span>
                  <span style={{ fontSize:12, fontWeight:700, width:42, textAlign:'right', color: ag.mora > 5 ? '#DC2626' : ag.mora > 3 ? '#D97706' : '#15803D' }}>{ag.mora}%</span>
                </div>
              </div>
            </div>
          ))}
          <div style={{ fontSize:11, color:'#7B84A3' }}>% mora: 🟢 &lt;3% normal · 🟡 3–5% CPP · 🔴 &gt;5% deficiente</div>
        </div>
      </div>

      {/* Power BI aviso */}
      <div style={{ background:'linear-gradient(135deg,#EEF1F8,#E3EFFC)', border:'1px solid #C7D2FE', borderRadius:14, padding:'14px 20px', display:'flex', alignItems:'center', gap:12, fontSize:12, color:'#3730A3' }}>
        <span style={{ fontSize:24 }}>📊</span>
        <div>
          <strong>Power BI Desktop</strong> — Conectar con <code style={{ background:'#E0E7FF', padding:'1px 5px', borderRadius:4 }}>service_role key</code> para bypass de RLS.
          Vistas: <code>vw_pbi_resumen_clientes</code> · <code>vw_pbi_agencias</code> · <code>vw_pbi_asesores</code> · <code>vw_pbi_transacciones</code>
        </div>
      </div>
    </div>
  );
}
