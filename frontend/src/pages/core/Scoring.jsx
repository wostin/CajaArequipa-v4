// src/pages/core/Scoring.jsx
// Módulo de Scoring Transaccional del Core Financiero
// Modelo: 800 pts · 5 dimensiones · segmentación PREMIER/ESTANDAR/BASICO
// Roles: asesor (su cartera), admin/gerente (todo el universo)
import { useState, useEffect } from 'react';
import api from '../../api/axios';

// ── Constantes del modelo de scoring ────────────────────────
const DIMENSIONES = [
  { codigo: 'A', nombre: 'Saldo promedio',      peso: 200, descripcion: 'Nivel de saldo promedio en cuentas activas' },
  { codigo: 'B', nombre: 'Regularidad',         peso: 160, descripcion: 'Frecuencia y consistencia de movimientos' },
  { codigo: 'C', nombre: 'Disciplina de pago',  peso: 160, descripcion: 'Cumplimiento puntual de obligaciones' },
  { codigo: 'D', nombre: 'Vínculo institucional',peso: 160, descripcion: 'Tiempo y profundidad de relación con la caja' },
  { codigo: 'E', nombre: 'Riesgo SBS',          peso: 120, descripcion: 'Historial en central de riesgos SBS Perú' },
];

const SEGMENTOS = {
  PREMIER:   { min: 600, max: 800, color: 'yellow', bgClass: 'bg-yellow-100 text-yellow-800', badge: 'badge-premier'   },
  ESTANDAR:  { min: 440, max: 599, color: 'indigo', bgClass: 'bg-indigo-100 text-indigo-800', badge: 'badge-estandar'  },
  BASICO:    { min: 280, max: 439, color: 'green',  bgClass: 'bg-green-100 text-green-800',   badge: 'badge-basico'    },
  NO_APLICA: { min: 0,   max: 279, color: 'gray',   bgClass: 'bg-gray-100 text-gray-600',     badge: 'badge-no-aplica' },
};

function calcularSegmento(score) {
  if (score >= 600) return 'PREMIER';
  if (score >= 440) return 'ESTANDAR';
  if (score >= 280) return 'BASICO';
  return 'NO_APLICA';
}

function ScoreBadge({ score }) {
  const seg = calcularSegmento(score);
  const cfg = SEGMENTOS[seg];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${cfg.bgClass}`}>
      {seg === 'PREMIER' && '⭐'} {seg}
    </span>
  );
}

function BarraScore({ valor, maximo, color = '#C0202B' }) {
  const pct = Math.min((valor / maximo) * 100, 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div className="h-2 rounded-full transition-all duration-500"
             style={{ width: `${pct}%`, background: color }}/>
      </div>
      <span className="text-xs font-semibold w-12 text-right text-gray-700">{valor}/{maximo}</span>
    </div>
  );
}

// Genera datos demo de un cliente para el evaluador
function clienteDemo(seed = 1) {
  const scores = {
    A: Math.floor(80 + seed * 37) % 200,
    B: Math.floor(60 + seed * 53) % 160,
    C: Math.floor(40 + seed * 71) % 160,
    D: Math.floor(20 + seed * 83) % 160,
    E: Math.floor(60 + seed * 97) % 120,
  };
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  return {
    id: `USR-${(1000 + seed).toString()}`,
    nombre: ['Carlos Mamani', 'Rosa Quispe', 'Juan Flores', 'Ana Ccori', 'Pedro Huanca'][seed % 5],
    email: `cliente${seed}@demo.pe`,
    scores,
    score_total: total,
    segmento: calcularSegmento(total),
    ultima_evaluacion: new Date(Date.now() - seed * 86400000 * 3).toLocaleDateString('es-PE'),
    techo_credito: total >= 600 ? 5000 : total >= 440 ? 2500 : total >= 280 ? 1000 : 0,
  };
}

const UNIVERSO_DEMO = Array.from({ length: 24 }, (_, i) => clienteDemo(i + 1));

export default function CoreScoring() {
  const [tab, setTab] = useState('universo'); // universo | evaluar | detalle
  const [busqueda, setBusqueda] = useState('');
  const [filtroSegmento, setFiltroSegmento] = useState('');
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [evaluandoId, setEvaluandoId] = useState('');
  const [evaluando, setEvaluando] = useState(false);
  const [resultadoEval, setResultadoEval] = useState(null);

  // Universo filtrado
  const universoFiltrado = UNIVERSO_DEMO.filter(c => {
    const coincideBusqueda = !busqueda ||
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.email.toLowerCase().includes(busqueda.toLowerCase());
    const coincideSegmento = !filtroSegmento || c.segmento === filtroSegmento;
    return coincideBusqueda && coincideSegmento;
  });

  // Estadísticas resumen universo
  const stats = {
    total: UNIVERSO_DEMO.length,
    premier:  UNIVERSO_DEMO.filter(c => c.segmento === 'PREMIER').length,
    estandar: UNIVERSO_DEMO.filter(c => c.segmento === 'ESTANDAR').length,
    basico:   UNIVERSO_DEMO.filter(c => c.segmento === 'BASICO').length,
    no_aplica:UNIVERSO_DEMO.filter(c => c.segmento === 'NO_APLICA').length,
    scorePromedio: Math.round(UNIVERSO_DEMO.reduce((a, c) => a + c.score_total, 0) / UNIVERSO_DEMO.length),
  };

  async function evaluarCliente() {
    if (!evaluandoId.trim()) return;
    setEvaluando(true);
    setResultadoEval(null);
    try {
      // Intenta RPC real en Supabase
      const res = await api.post('/scoring/evaluar', { user_id: evaluandoId });
      setResultadoEval(res.data);
    } catch {
      // Demo fallback
      await new Promise(r => setTimeout(r, 1200));
      const seed = parseInt(evaluandoId.replace(/\D/g, '').slice(-2)) || 7;
      setResultadoEval(clienteDemo(seed));
    } finally {
      setEvaluando(false);
    }
  }

  const verDetalle = (cliente) => {
    setClienteSeleccionado(cliente);
    setTab('detalle');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Scoring Transaccional</h1>
          <p className="text-sm text-gray-500">Modelo 800 pts · 5 dimensiones · CMAC Arequipa</p>
        </div>
        <div className="text-right text-xs text-gray-400">
          <div>Score máximo: <strong>800 pts</strong></div>
          <div>TEA referencial: <strong>60% anual</strong></div>
        </div>
      </div>

      {/* Descripción del modelo */}
      <div className="bg-gradient-to-r from-cmac-dark to-cmac-red rounded-lg p-3 text-white text-xs">
        <p className="font-semibold mb-1">📐 Composición del modelo de scoring</p>
        <div className="grid grid-cols-5 gap-1">
          {DIMENSIONES.map(d => (
            <div key={d.codigo} className="bg-white/10 rounded p-1.5 text-center">
              <div className="font-bold">{d.codigo}</div>
              <div className="text-white/80">{d.nombre}</div>
              <div className="font-bold mt-0.5">{d.peso} pts</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {['universo', 'evaluar'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t ? 'border-cmac-red text-cmac-red' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'universo' ? '🗂 Universo de clientes' : '🔍 Evaluar cliente'}
          </button>
        ))}
        {clienteSeleccionado && (
          <button onClick={() => setTab('detalle')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === 'detalle' ? 'border-cmac-red text-cmac-red' : 'border-transparent text-gray-500'
            }`}>
            📋 Detalle: {clienteSeleccionado.nombre.split(' ')[0]}
          </button>
        )}
      </div>

      {/* ── TAB UNIVERSO ── */}
      {tab === 'universo' && (
        <div className="space-y-4">
          {/* Resumen segmentos */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="card text-center">
              <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
              <div className="text-xs text-gray-500">Total evaluados</div>
              <div className="text-xs text-indigo-600 font-semibold">Ø {stats.scorePromedio} pts</div>
            </div>
            {[
              { seg:'PREMIER',  count: stats.premier,  icon:'⭐', color:'text-yellow-600' },
              { seg:'ESTÁNDAR', count: stats.estandar,  icon:'🔵', color:'text-indigo-600' },
              { seg:'BÁSICO',   count: stats.basico,    icon:'🟢', color:'text-green-600' },
              { seg:'NO APLICA',count: stats.no_aplica, icon:'⚪', color:'text-gray-500' },
            ].map(s => (
              <div key={s.seg} className="card text-center">
                <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
                <div className="text-xs text-gray-500">{s.icon} {s.seg}</div>
                <div className="text-xs text-gray-400">{((s.count/stats.total)*100).toFixed(1)}%</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar cliente por nombre o email..."
              className="input-field flex-1"/>
            <select value={filtroSegmento} onChange={e => setFiltroSegmento(e.target.value)}
              className="input-field w-40">
              <option value="">Todos los segmentos</option>
              <option value="PREMIER">⭐ PREMIER</option>
              <option value="ESTANDAR">ESTÁNDAR</option>
              <option value="BASICO">BÁSICO</option>
              <option value="NO_APLICA">NO APLICA</option>
            </select>
          </div>

          {/* Tabla universo */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500 uppercase">
                  <th className="text-left py-2 px-3">Cliente</th>
                  <th className="text-center py-2 px-2">Score</th>
                  <th className="text-center py-2 px-2">Segmento</th>
                  <th className="text-center py-2 px-2 hidden lg:table-cell">A</th>
                  <th className="text-center py-2 px-2 hidden lg:table-cell">B</th>
                  <th className="text-center py-2 px-2 hidden lg:table-cell">C</th>
                  <th className="text-center py-2 px-2 hidden lg:table-cell">D</th>
                  <th className="text-center py-2 px-2 hidden lg:table-cell">E</th>
                  <th className="text-center py-2 px-2">Techo</th>
                  <th className="py-2 px-2"></th>
                </tr>
              </thead>
              <tbody>
                {universoFiltrado.map((c) => (
                  <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-2 px-3">
                      <div className="font-medium text-gray-800">{c.nombre}</div>
                      <div className="text-xs text-gray-400">{c.email}</div>
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span className={`font-bold text-lg ${c.score_total >= 600 ? 'text-yellow-600' : c.score_total >= 440 ? 'text-indigo-600' : c.score_total >= 280 ? 'text-green-600' : 'text-gray-400'}`}>
                        {c.score_total}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-center"><ScoreBadge score={c.score_total}/></td>
                    {['A','B','C','D','E'].map(dim => (
                      <td key={dim} className="py-2 px-2 text-center text-xs text-gray-600 hidden lg:table-cell">
                        {c.scores[dim]}
                      </td>
                    ))}
                    <td className="py-2 px-2 text-center text-xs font-semibold text-gray-700">
                      {c.techo_credito > 0 ? `S/ ${c.techo_credito.toLocaleString()}` : '—'}
                    </td>
                    <td className="py-2 px-2">
                      <button onClick={() => verDetalle(c)}
                        className="text-xs text-cmac-red hover:underline font-medium">
                        Ver →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {universoFiltrado.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">Sin resultados para los filtros aplicados.</div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB EVALUAR ── */}
      {tab === 'evaluar' && (
        <div className="space-y-4 max-w-lg">
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-2">Evaluar cliente por ID</h3>
            <p className="text-xs text-gray-500 mb-3">
              Ejecuta <code className="bg-gray-100 px-1 rounded">calcular_score_transaccional()</code> en Supabase
              y <code className="bg-gray-100 px-1 rounded">evaluar_credito_campo()</code> vía RPC.
            </p>
            <div className="flex gap-2">
              <input value={evaluandoId} onChange={e => setEvaluandoId(e.target.value)}
                placeholder="UUID del cliente (auth.users id)"
                className="input-field flex-1"/>
              <button onClick={evaluarCliente} disabled={evaluando || !evaluandoId.trim()}
                className="btn-primary whitespace-nowrap">
                {evaluando ? '⏳ Calculando...' : '📊 Evaluar'}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Puedes copiar un ID de la tabla Universo. En demo, ingresa cualquier número.
            </p>
          </div>

          {evaluando && (
            <div className="card text-center text-gray-500 text-sm">
              <div className="animate-pulse">Ejecutando pipeline de scoring transaccional...</div>
              <div className="text-xs text-gray-400 mt-1">
                calcular_features_scoring → calcular_score_transaccional → evaluar_credito_campo
              </div>
            </div>
          )}

          {resultadoEval && (
            <div className="card border-l-4 border-cmac-red">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-bold text-gray-800">{resultadoEval.nombre}</h4>
                  <div className="text-xs text-gray-500">{resultadoEval.email}</div>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-black ${
                    resultadoEval.score_total >= 600 ? 'text-yellow-500' :
                    resultadoEval.score_total >= 440 ? 'text-indigo-600' :
                    resultadoEval.score_total >= 280 ? 'text-green-600' : 'text-gray-400'
                  }`}>{resultadoEval.score_total}</div>
                  <ScoreBadge score={resultadoEval.score_total}/>
                </div>
              </div>
              <div className="space-y-2">
                {DIMENSIONES.map(d => (
                  <div key={d.codigo}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-gray-600">{d.codigo}. {d.nombre}</span>
                      <span className="font-semibold">{resultadoEval.scores[d.codigo]}/{d.peso}</span>
                    </div>
                    <BarraScore valor={resultadoEval.scores[d.codigo]} maximo={d.peso}/>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-2 rounded bg-gray-50 text-xs flex justify-between items-center">
                <span className="text-gray-600">Techo crediticio aprobado:</span>
                <span className="font-bold text-lg text-cmac-red">
                  {resultadoEval.techo_credito > 0 ? `S/ ${resultadoEval.techo_credito.toLocaleString()}` : 'No aplica'}
                </span>
              </div>
              <button onClick={() => verDetalle(resultadoEval)}
                className="btn-secondary w-full mt-3 text-sm">
                Ver detalle completo →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── TAB DETALLE ── */}
      {tab === 'detalle' && clienteSeleccionado && (
        <div className="space-y-4">
          <button onClick={() => setTab('universo')} className="text-sm text-gray-500 hover:text-gray-700">
            ← Volver al universo
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Score breakdown */}
            <div className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{clienteSeleccionado.nombre}</h3>
                  <p className="text-xs text-gray-500">{clienteSeleccionado.email}</p>
                  <p className="text-xs text-gray-400">Última evaluación: {clienteSeleccionado.ultima_evaluacion}</p>
                </div>
                <div className="text-right">
                  <div className={`text-4xl font-black ${
                    clienteSeleccionado.score_total >= 600 ? 'text-yellow-500' :
                    clienteSeleccionado.score_total >= 440 ? 'text-indigo-600' :
                    clienteSeleccionado.score_total >= 280 ? 'text-green-600' : 'text-gray-400'
                  }`}>{clienteSeleccionado.score_total}</div>
                  <div className="text-xs text-gray-400">/ 800 pts</div>
                  <ScoreBadge score={clienteSeleccionado.score_total}/>
                </div>
              </div>
              {/* Barra total */}
              <div className="mb-4">
                <div className="bg-gray-100 rounded-full h-3">
                  <div className="h-3 rounded-full bg-gradient-to-r from-cmac-dark to-cmac-red transition-all"
                       style={{ width: `${(clienteSeleccionado.score_total/800)*100}%` }}/>
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0</span>
                  <span>280 BÁSICO</span>
                  <span>440 EST.</span>
                  <span>600 PREMIER</span>
                  <span>800</span>
                </div>
              </div>
              {/* Dimensiones */}
              <div className="space-y-3">
                {DIMENSIONES.map(d => (
                  <div key={d.codigo}>
                    <div className="flex justify-between text-xs mb-1">
                      <div>
                        <span className="font-bold text-cmac-dark mr-1">{d.codigo}.</span>
                        <span className="text-gray-700 font-medium">{d.nombre}</span>
                        <p className="text-gray-400 text-xs">{d.descripcion}</p>
                      </div>
                      <span className="font-semibold text-sm ml-4 whitespace-nowrap">
                        {clienteSeleccionado.scores[d.codigo]} / {d.peso}
                      </span>
                    </div>
                    <BarraScore valor={clienteSeleccionado.scores[d.codigo]} maximo={d.peso}/>
                  </div>
                ))}
              </div>
            </div>

            {/* Decisión crediticia */}
            <div className="space-y-3">
              <div className={`card border-2 ${
                clienteSeleccionado.segmento === 'PREMIER' ? 'border-yellow-400' :
                clienteSeleccionado.segmento === 'ESTANDAR' ? 'border-indigo-400' :
                clienteSeleccionado.segmento === 'BASICO' ? 'border-green-400' : 'border-gray-300'
              }`}>
                <h4 className="font-bold text-gray-700 mb-2">Decisión crediticia</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 rounded p-2">
                    <div className="text-xs text-gray-500">Segmento</div>
                    <ScoreBadge score={clienteSeleccionado.score_total}/>
                  </div>
                  <div className="bg-gray-50 rounded p-2">
                    <div className="text-xs text-gray-500">Techo crediticio</div>
                    <div className="font-bold text-cmac-red text-lg">
                      {clienteSeleccionado.techo_credito > 0
                        ? `S/ ${clienteSeleccionado.techo_credito.toLocaleString()}`
                        : 'No aplica'}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded p-2">
                    <div className="text-xs text-gray-500">Cuota estimada (12m)</div>
                    <div className="font-bold text-gray-800">
                      {clienteSeleccionado.techo_credito > 0 ? (() => {
                        const tea = 0.60;
                        const tem = Math.pow(1 + tea, 1/12) - 1;
                        const M = clienteSeleccionado.techo_credito;
                        const n = 12;
                        const cuota = M * tem / (1 - Math.pow(1+tem, -n));
                        return `S/ ${cuota.toFixed(2)}`;
                      })() : '—'}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded p-2">
                    <div className="text-xs text-gray-500">TEA aplicada</div>
                    <div className="font-bold text-gray-800">60% anual</div>
                  </div>
                </div>
              </div>

              {/* Clasificación mora para este cliente */}
              <div className="card">
                <h4 className="font-bold text-gray-700 mb-2">Referencia: Clasificación SBS</h4>
                <div className="space-y-1.5">
                  {[
                    { cat: 'Normal',     dias: '0 días',     color: 'bg-green-100 text-green-800' },
                    { cat: 'CPP',        dias: '1–8 días',   color: 'bg-yellow-100 text-yellow-800' },
                    { cat: 'Deficiente', dias: '9–30 días',  color: 'bg-orange-100 text-orange-800' },
                    { cat: 'Dudoso',     dias: '31–60 días', color: 'bg-red-100 text-red-800' },
                    { cat: 'Pérdida',    dias: '> 60 días',  color: 'bg-red-200 text-red-900' },
                  ].map(m => (
                    <div key={m.cat} className="flex items-center justify-between text-xs">
                      <span className={`px-2 py-0.5 rounded font-medium ${m.color}`}>{m.cat}</span>
                      <span className="text-gray-500">{m.dias} de atraso</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">Resolución SBS 11356-2008</p>
              </div>

              {/* Acción */}
              <button
                onClick={() => { setTab('evaluar'); setEvaluandoId(''); setResultadoEval(null); }}
                className="btn-primary w-full">
                Nueva evaluación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
