// src/pages/core/Fichas.jsx
// Fichas de Campo — Scoring de visita presencial del asesor
// F1: Negocio (60pts) · F2: Capacidad de pago (60pts) ·
// F3: Deuda informal (40pts) · F4: Activos (40pts) · F5: Carácter
// El asesor llena la ficha tras visitar al cliente en campo
import { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

// ── Definición de cada ficha con sus ítems ─────────────────
const FICHAS = {
  F1: {
    titulo: 'Negocio / Actividad económica',
    puntaje_max: 60,
    color: 'bg-blue-600',
    items: [
      { id: 'f1_antiguedad', label: 'Antigüedad del negocio',
        opciones: [{ label: '≥ 3 años', pts: 20 },{ label: '1–3 años', pts: 12 },{ label: '< 1 año', pts: 5 }] },
      { id: 'f1_local', label: 'Local del negocio',
        opciones: [{ label: 'Propio', pts: 20 },{ label: 'Alquilado estable', pts: 12 },{ label: 'Sin local fijo', pts: 5 }] },
      { id: 'f1_ventas', label: 'Ventas mensuales declaradas',
        opciones: [{ label: '> S/ 5,000', pts: 20 },{ label: 'S/ 2,000–5,000', pts: 12 },{ label: '< S/ 2,000', pts: 5 }] },
    ],
  },
  F2: {
    titulo: 'Capacidad de pago',
    puntaje_max: 60,
    color: 'bg-green-600',
    items: [
      { id: 'f2_ingresos_netos', label: 'Ingresos netos mensuales',
        opciones: [{ label: '> S/ 3,000', pts: 25 },{ label: 'S/ 1,500–3,000', pts: 15 },{ label: '< S/ 1,500', pts: 5 }] },
      { id: 'f2_endeudamiento', label: 'Ratio deuda/ingresos',
        opciones: [{ label: '< 30%', pts: 20 },{ label: '30–50%', pts: 12 },{ label: '> 50%', pts: 3 }] },
      { id: 'f2_excedente', label: 'Excedente familiar mensual',
        opciones: [{ label: '> S/ 1,000', pts: 15 },{ label: 'S/ 400–1,000', pts: 8 },{ label: '< S/ 400', pts: 2 }] },
    ],
  },
  F3: {
    titulo: 'Deuda informal',
    puntaje_max: 40,
    color: 'bg-orange-600',
    items: [
      { id: 'f3_prestamistas', label: 'Deudas con prestamistas informales',
        opciones: [{ label: 'Ninguna', pts: 25 },{ label: 'Menor (< S/ 500)', pts: 10 },{ label: 'Significativa', pts: 0 }] },
      { id: 'f3_juntas', label: 'Participación en juntas / panderos',
        opciones: [{ label: 'No participa', pts: 15 },{ label: 'Organizado (1)', pts: 8 },{ label: 'Múltiples', pts: 2 }] },
    ],
  },
  F4: {
    titulo: 'Activos / Garantías',
    puntaje_max: 40,
    color: 'bg-purple-600',
    items: [
      { id: 'f4_inmueble', label: 'Propiedad inmueble',
        opciones: [{ label: 'Escritura pública', pts: 20 },{ label: 'Declaración jurada', pts: 10 },{ label: 'Ninguno', pts: 0 }] },
      { id: 'f4_vehiculo', label: 'Vehículo / activo productivo',
        opciones: [{ label: 'Propio con tarjeta', pts: 20 },{ label: 'En proceso', pts: 10 },{ label: 'Ninguno', pts: 0 }] },
    ],
  },
  F5: {
    titulo: 'Carácter / Referencias',
    puntaje_max: 30,
    color: 'bg-cmac-red',
    items: [
      { id: 'f5_referencias', label: 'Referencias personales verificadas',
        opciones: [{ label: 'Excelentes (2+)', pts: 15 },{ label: 'Buenas (1)', pts: 8 },{ label: 'Sin referencias', pts: 0 }] },
      { id: 'f5_historial', label: 'Historial en la caja',
        opciones: [{ label: 'Cliente fiel ≥2 años', pts: 15 },{ label: 'Cliente nuevo', pts: 7 },{ label: 'Incumplimientos pasados', pts: 0 }] },
    ],
  },
};

const PUNTAJE_TOTAL_MAX = Object.values(FICHAS).reduce((a, f) => a + f.puntaje_max, 0); // 230 pts

function calcularSegmentoFicha(puntaje) {
  const pct = puntaje / PUNTAJE_TOTAL_MAX;
  if (pct >= 0.75) return { label: 'APROBADO CAMPO', color: 'text-green-600', bg: 'bg-green-50 border-green-200' };
  if (pct >= 0.55) return { label: 'CONDICIONAL',    color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' };
  return                  { label: 'NO APROBADO',    color: 'text-red-600',    bg: 'bg-red-50 border-red-200' };
}

// Fichas guardadas (demo)
const FICHAS_GUARDADAS_DEMO = [
  { id: 'F001', cliente: 'Carlos Mamani Quispe', fecha: '2026-05-20', asesor: 'Luisa Torres', puntaje_total: 178, estado: 'completada' },
  { id: 'F002', cliente: 'Rosa Flores Ccori',    fecha: '2026-05-19', asesor: 'Luisa Torres', puntaje_total: 142, estado: 'completada' },
  { id: 'F003', cliente: 'Juan Condori Pari',    fecha: '2026-05-18', asesor: 'Luisa Torres', puntaje_total: 96,  estado: 'completada' },
];

export default function CoreFichas() {
  const { perfil } = useAuth();
  const [vista, setVista] = useState('lista'); // lista | nueva | resultado
  const [clienteId, setClienteId] = useState('');
  const [clienteNombre, setClienteNombre] = useState('');
  const [respuestas, setRespuestas] = useState({});
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [resultadoFicha, setResultadoFicha] = useState(null);

  // Calcular puntaje en tiempo real
  const puntajeActual = Object.values(respuestas).reduce((a, b) => a + (b || 0), 0);
  const pctCompletado = Object.keys(respuestas).length /
    Object.values(FICHAS).reduce((a, f) => a + f.items.length, 0) * 100;

  function setRespuesta(itemId, pts) {
    setRespuestas(prev => ({ ...prev, [itemId]: pts }));
  }

  async function guardarFicha() {
    if (!clienteId || !clienteNombre) return;
    setGuardando(true);
    const payload = {
      cliente_id: clienteId,
      respuestas,
      puntaje_total: puntajeActual,
      observaciones,
    };
    try {
      await api.post('/scoring/fichas', payload);
    } catch {
      // Demo
      await new Promise(r => setTimeout(r, 800));
    }
    setResultadoFicha({
      cliente: clienteNombre,
      puntaje_total: puntajeActual,
      max: PUNTAJE_TOTAL_MAX,
      decision: calcularSegmentoFicha(puntajeActual),
      resumenFichas: Object.entries(FICHAS).map(([key, f]) => ({
        key, titulo: f.titulo, max: f.puntaje_max,
        obtenido: f.items.reduce((a, it) => a + (respuestas[it.id] || 0), 0),
      })),
    });
    setGuardando(false);
    setVista('resultado');
  }

  function nuevaFicha() {
    setVista('nueva');
    setRespuestas({});
    setObservaciones('');
    setResultadoFicha(null);
    setClienteId('');
    setClienteNombre('');
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Fichas de Campo</h1>
          <p className="text-sm text-gray-500">Scoring de visita presencial · 5 fichas · {PUNTAJE_TOTAL_MAX} pts máx</p>
        </div>
        {vista !== 'nueva' && (
          <button onClick={nuevaFicha} className="btn-primary text-sm">
            + Nueva ficha
          </button>
        )}
      </div>

      {/* ── LISTA ── */}
      {vista === 'lista' && (
        <div className="space-y-4">
          {/* Resumen fichas */}
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(FICHAS).map(([key, f]) => (
              <div key={key} className="card text-center p-3">
                <div className={`text-sm font-bold text-white ${f.color} rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-1`}>
                  {key}
                </div>
                <div className="text-xs text-gray-600 font-medium leading-tight">{f.titulo.split(' ')[0]}</div>
                <div className="text-xs text-gray-400">{f.puntaje_max} pts</div>
              </div>
            ))}
          </div>

          {/* Tabla historial */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3">Fichas registradas</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500 uppercase">
                  <th className="text-left py-2 px-3">Cliente</th>
                  <th className="text-left py-2 px-3 hidden sm:table-cell">Asesor</th>
                  <th className="text-center py-2 px-3">Puntaje</th>
                  <th className="text-center py-2 px-3">Decisión</th>
                  <th className="text-left py-2 px-3 hidden sm:table-cell">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {FICHAS_GUARDADAS_DEMO.map(f => {
                  const dec = calcularSegmentoFicha(f.puntaje_total);
                  return (
                    <tr key={f.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 px-3 font-medium text-gray-800">{f.cliente}</td>
                      <td className="py-2 px-3 text-gray-500 hidden sm:table-cell">{f.asesor}</td>
                      <td className="py-2 px-3 text-center font-bold">{f.puntaje_total}/{PUNTAJE_TOTAL_MAX}</td>
                      <td className="py-2 px-3 text-center">
                        <span className={`text-xs font-bold ${dec.color}`}>{dec.label}</span>
                      </td>
                      <td className="py-2 px-3 text-gray-400 text-xs hidden sm:table-cell">{f.fecha}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── NUEVA FICHA ── */}
      {vista === 'nueva' && (
        <div className="space-y-4">
          <button onClick={() => setVista('lista')} className="text-sm text-gray-500 hover:text-gray-700">
            ← Volver a la lista
          </button>

          {/* Datos del cliente */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3">Datos de la visita</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">ID / DNI del cliente</label>
                <input value={clienteId} onChange={e => setClienteId(e.target.value)}
                  placeholder="UUID o DNI" className="input-field"/>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Nombre completo</label>
                <input value={clienteNombre} onChange={e => setClienteNombre(e.target.value)}
                  placeholder="Nombre del cliente" className="input-field"/>
              </div>
            </div>
          </div>

          {/* Barra de progreso + puntaje en tiempo real */}
          <div className="card">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600 font-medium">Progreso de evaluación</span>
              <span className="font-bold text-cmac-red">{puntajeActual} / {PUNTAJE_TOTAL_MAX} pts ({pctCompletado.toFixed(0)}%)</span>
            </div>
            <div className="bg-gray-100 rounded-full h-3">
              <div className="h-3 rounded-full bg-gradient-to-r from-cmac-dark to-cmac-red transition-all duration-300"
                   style={{ width: `${(puntajeActual/PUNTAJE_TOTAL_MAX)*100}%` }}/>
            </div>
            {pctCompletado > 0 && (
              <div className={`mt-2 text-xs font-semibold ${calcularSegmentoFicha(puntajeActual).color}`}>
                Proyección: {calcularSegmentoFicha(puntajeActual).label}
              </div>
            )}
          </div>

          {/* Fichas F1-F5 */}
          {Object.entries(FICHAS).map(([key, ficha]) => {
            const puntajeFicha = ficha.items.reduce((a, it) => a + (respuestas[it.id] || 0), 0);
            return (
              <div key={key} className="card">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`text-white text-sm font-bold ${ficha.color} rounded-full w-7 h-7 flex items-center justify-center`}>
                    {key}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">{ficha.titulo}</h4>
                    <p className="text-xs text-gray-400">Puntaje: {puntajeFicha}/{ficha.puntaje_max} pts</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {ficha.items.map(item => (
                    <div key={item.id}>
                      <p className="text-sm text-gray-700 font-medium mb-2">{item.label}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {item.opciones.map(opcion => (
                          <button key={opcion.label}
                            onClick={() => setRespuesta(item.id, opcion.pts)}
                            className={`p-2 rounded-lg border text-xs text-left transition-all ${
                              respuestas[item.id] === opcion.pts
                                ? 'border-cmac-red bg-red-50 text-cmac-red font-semibold'
                                : 'border-gray-200 hover:border-gray-400 text-gray-600'
                            }`}>
                            <div>{opcion.label}</div>
                            <div className="font-bold mt-0.5">{opcion.pts} pts</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Observaciones */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observaciones del asesor (visita de campo)
            </label>
            <textarea value={observaciones} onChange={e => setObservaciones(e.target.value)}
              rows={3} className="input-field"
              placeholder="Condiciones del negocio, actitud del cliente, observaciones del entorno..."/>
          </div>

          {/* Guardar */}
          <button onClick={guardarFicha}
            disabled={guardando || !clienteId || !clienteNombre || Object.keys(respuestas).length < 3}
            className="btn-primary w-full">
            {guardando ? '⏳ Guardando ficha...' : '💾 Guardar ficha de campo'}
          </button>
          {Object.keys(respuestas).length < 3 && (
            <p className="text-xs text-center text-gray-400">Completa al menos 3 ítems para guardar</p>
          )}
        </div>
      )}

      {/* ── RESULTADO ── */}
      {vista === 'resultado' && resultadoFicha && (
        <div className="space-y-4 max-w-lg mx-auto">
          <div className={`card border-2 ${resultadoFicha.decision.bg}`}>
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">
                {resultadoFicha.decision.label === 'APROBADO CAMPO' ? '✅' :
                 resultadoFicha.decision.label === 'CONDICIONAL' ? '⚠️' : '❌'}
              </div>
              <h3 className={`text-2xl font-black ${resultadoFicha.decision.color}`}>
                {resultadoFicha.decision.label}
              </h3>
              <p className="text-gray-600 font-medium mt-1">{resultadoFicha.cliente}</p>
              <p className="text-gray-400 text-sm">{resultadoFicha.puntaje_total} / {resultadoFicha.max} pts</p>
            </div>
            <div className="space-y-2">
              {resultadoFicha.resumenFichas.map(f => (
                <div key={f.key} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{f.key} — {f.titulo}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-cmac-red"
                           style={{ width: `${(f.obtenido/f.max)*100}%` }}/>
                    </div>
                    <span className="text-xs font-semibold w-12 text-right">{f.obtenido}/{f.max}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-white/60 rounded text-xs text-gray-600">
              <strong>Siguiente paso:</strong>{' '}
              {resultadoFicha.decision.label === 'APROBADO CAMPO'
                ? 'Pasar al Comité de Créditos con el expediente completo para aprobación final y desembolso.'
                : resultadoFicha.decision.label === 'CONDICIONAL'
                ? 'Solicitar documentación adicional y segunda visita antes de elevar a comité.'
                : 'Registrar en sistema. Comunicar rechazo al cliente y orientar a mejorar indicadores.'}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={nuevaFicha} className="btn-primary flex-1">Nueva ficha</button>
            <button onClick={() => setVista('lista')} className="btn-secondary flex-1">Ver lista</button>
          </div>
        </div>
      )}
    </div>
  );
}
