// src/pages/Register.jsx — Registro realista con DNI, teléfono, tipo cliente
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TIPOS_NEGOCIO = [
  'Bodega / Abarrotes','Restaurante / Pollería','Transporte / Taxi',
  'Agricultura / Ganadería','Textilería / Confecciones','Ferretería / Materiales',
  'Salud / Farmacia','Educación / Academia','Servicios Generales','Otro',
];

const DEPARTAMENTOS = [
  'Arequipa','Cusco','Puno','Junín','Lima','Tacna','Moquegua',
  'Ayacucho','Apurímac','Huancavelica','Ica','Ancash','La Libertad',
  'Lambayeque','Piura','Cajamarca','Loreto','Ucayali','San Martín','Huánuco',
];

export default function Register() {
  const [paso, setPaso]     = useState(1); // 1=datos personales, 2=negocio, 3=acceso
  const [form, setForm]     = useState({
    nombre:'', apellido:'', dni:'', telefono:'', departamento:'Arequipa',
    tipo_negocio:'', nombre_negocio:'',
    email:'', password:'', confirmar:'', rol:'cliente',
  });
  const [error, setError]   = useState('');
  const [exito, setExito]   = useState(false);
  const [loading, setLoading] = useState(false);
  const { register }        = useAuth();
  const navigate            = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validarPaso1 = () => {
    if (!form.nombre.trim())   return setError('Ingresa tu nombre'), false;
    if (!form.apellido.trim()) return setError('Ingresa tu apellido'), false;
    if (!/^\d{8}$/.test(form.dni)) return setError('El DNI debe tener exactamente 8 dígitos'), false;
    if (!/^9\d{8}$/.test(form.telefono)) return setError('El teléfono debe empezar con 9 y tener 9 dígitos'), false;
    setError(''); return true;
  };

  const validarPaso2 = () => {
    if (!form.tipo_negocio) return setError('Selecciona el tipo de actividad económica'), false;
    setError(''); return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirmar) return setError('Las contraseñas no coinciden');
    if (form.password.length < 8) return setError('Mínimo 8 caracteres para la contraseña');
    setLoading(true);
    try {
      await register(form);
      setExito(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la cuenta. Intenta de nuevo.');
    } finally { setLoading(false); }
  };

  if (exito) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0D2461,#1A3A8F)', fontFamily:"'DM Sans',sans-serif" }}>
      <div style={{ background:'#fff', borderRadius:20, padding:40, textAlign:'center', maxWidth:400, width:'100%', margin:16 }}>
        <div style={{ fontSize:56, marginBottom:16 }}>🎉</div>
        <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:700, color:'#0D2461', marginBottom:8 }}>¡Cuenta creada!</h2>
        <p style={{ color:'#374060', fontSize:14, lineHeight:1.6, marginBottom:20 }}>
          Hola <strong>{form.nombre}</strong>, tu cuenta fue registrada correctamente.<br/>
          Ya puedes iniciar sesión con tu correo <strong>{form.email}</strong>.
        </p>
        <div style={{ background:'#F4F6FB', borderRadius:12, padding:14, fontSize:13, color:'#7B84A3', marginBottom:20 }}>
          Redirigiendo al login en unos segundos...
        </div>
        <button onClick={() => navigate('/login')} className="btn-primary" style={{ width:'100%', fontFamily:'inherit', fontSize:15 }}>
          Ir al login →
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', display:'flex', fontFamily:"'DM Sans',sans-serif" }}>
      {/* Panel izquierdo */}
      <div style={{ flex:1, background:'linear-gradient(135deg,#0D2461,#1A3A8F)', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 56px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', right:-100, top:-100, width:400, height:400, background:'radial-gradient(circle,rgba(0,168,150,.15) 0%,transparent 70%)' }}/>
        <div style={{ position:'relative', zIndex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:48 }}>
            <div style={{ width:48, height:48, background:'#00A896', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>🏦</div>
            <div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:700, color:'#fff' }}>Caja Arequipa</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,.5)', textTransform:'uppercase', letterSpacing:'.06em' }}>Abre tu cuenta gratis</div>
            </div>
          </div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:'clamp(26px,3vw,40px)', fontWeight:800, color:'#fff', lineHeight:1.15, marginBottom:16 }}>
            Únete a más de<br/><span style={{ color:'#F4C430' }}>1.8 millones</span><br/>de peruanos
          </h1>
          <p style={{ color:'rgba(255,255,255,.7)', fontSize:15, lineHeight:1.6, marginBottom:40, maxWidth:360 }}>
            Accede a créditos MYPE desde S/ 500, cuentas de ahorro con hasta 6.5% TEA y gestión 100% digital.
          </p>
          {/* Pasos */}
          {[['1','Datos personales','Tu nombre, DNI y teléfono'],['2','Actividad económica','Tipo de negocio y zona'],['3','Acceso seguro','Email y contraseña']].map(([n, t, d]) => (
            <div key={n} style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
              <div style={{ width:36, height:36, borderRadius:'50%', background: +n <= paso ? '#00A896' : 'rgba(255,255,255,.12)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color:'#fff', flexShrink:0, border: +n === paso ? '2px solid #F4C430' : 'none', transition:'.3s' }}>
                {+n < paso ? '✓' : n}
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color: +n <= paso ? '#fff' : 'rgba(255,255,255,.45)' }}>{t}</div>
                <div style={{ fontSize:11, color:'rgba(255,255,255,.35)' }}>{d}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ position:'absolute', bottom:28, left:56, fontSize:12, color:'rgba(255,255,255,.3)' }}>© 2026 Caja Arequipa S.A. · SBS Reg. 001-96</div>
      </div>

      {/* Panel derecho */}
      <div style={{ width:500, display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 48px', background:'#fff', overflowY:'auto' }}>
        <div style={{ marginBottom:28 }}>
          <div style={{ display:'flex', gap:4, marginBottom:20 }}>
            {[1,2,3].map(n => (
              <div key={n} style={{ flex:1, height:4, borderRadius:2, background: n <= paso ? '#00A896' : '#EEF1F8', transition:'.3s' }}/>
            ))}
          </div>
          <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:700, color:'#0D2461', marginBottom:4 }}>
            {paso === 1 ? 'Datos personales' : paso === 2 ? 'Tu actividad económica' : 'Crea tu acceso'}
          </h2>
          <p style={{ fontSize:13, color:'#7B84A3' }}>Paso {paso} de 3 · {paso === 1 ? 'Información básica' : paso === 2 ? 'Información de negocio' : 'Seguridad de la cuenta'}</p>
        </div>

        {error && (
          <div style={{ background:'#FEE2E2', border:'1px solid #FECACA', borderRadius:10, padding:'10px 14px', fontSize:13, color:'#DC2626', marginBottom:16 }}>⚠️ {error}</div>
        )}

        {/* PASO 1 */}
        {paso === 1 && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div>
                <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Nombres *</label>
                <input value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Carlos" className="input-field"/>
              </div>
              <div>
                <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Apellidos *</label>
                <input value={form.apellido} onChange={e => set('apellido', e.target.value)} placeholder="Mamani Quispe" className="input-field"/>
              </div>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>DNI * <span style={{ color:'#7B84A3', fontWeight:400 }}>(8 dígitos)</span></label>
              <input value={form.dni} onChange={e => set('dni', e.target.value.replace(/\D/g,'').slice(0,8))} placeholder="40123456" maxLength={8} className="input-field"/>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Teléfono celular *</label>
              <div style={{ display:'flex', gap:8 }}>
                <div style={{ background:'#F4F6FB', border:'1px solid #DDE2F0', borderRadius:10, padding:'10px 12px', fontSize:13, color:'#374060', flexShrink:0 }}>🇵🇪 +51</div>
                <input value={form.telefono} onChange={e => set('telefono', e.target.value.replace(/\D/g,'').slice(0,9))} placeholder="987654321" maxLength={9} className="input-field" style={{ flex:1 }}/>
              </div>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Departamento</label>
              <select value={form.departamento} onChange={e => set('departamento', e.target.value)} className="input-field">
                {DEPARTAMENTOS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <button onClick={() => { if (validarPaso1()) setPaso(2); }} className="btn-primary" style={{ width:'100%', fontSize:15, padding:13, fontFamily:'inherit', marginTop:4 }}>
              Continuar →
            </button>
          </div>
        )}

        {/* PASO 2 */}
        {paso === 2 && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Tipo de actividad económica *</label>
              <select value={form.tipo_negocio} onChange={e => set('tipo_negocio', e.target.value)} className="input-field">
                <option value="">Seleccionar...</option>
                {TIPOS_NEGOCIO.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Nombre del negocio <span style={{ color:'#7B84A3', fontWeight:400 }}>(opcional)</span></label>
              <input value={form.nombre_negocio} onChange={e => set('nombre_negocio', e.target.value)} placeholder="Ej. Bodega El Progreso" className="input-field"/>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Tipo de acceso</label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {[['cliente','👤 Cliente','HomeBanking'],['asesor','👔 Asesor','Core Financiero']].map(([val, label, sub]) => (
                  <div key={val} onClick={() => set('rol', val)}
                    style={{ border:`2px solid ${form.rol === val ? '#00A896' : '#DDE2F0'}`, borderRadius:12, padding:14, cursor:'pointer', background: form.rol === val ? '#E0F2F1' : '#fff', transition:'.2s', textAlign:'center' }}>
                    <div style={{ fontSize:20, marginBottom:4 }}>{label.split(' ')[0]}</div>
                    <div style={{ fontWeight:600, fontSize:13, color: form.rol === val ? '#00A896' : '#374060' }}>{label.slice(2)}</div>
                    <div style={{ fontSize:11, color:'#7B84A3' }}>{sub}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background:'#F4F6FB', borderRadius:10, padding:12, fontSize:12, color:'#7B84A3' }}>
              ℹ️ El asesor accede al <strong>Core Financiero</strong> para gestionar cartera de clientes, scoring y fichas de campo.
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setPaso(1)} className="btn-secondary" style={{ flex:1, fontFamily:'inherit' }}>← Atrás</button>
              <button onClick={() => { if (validarPaso2()) setPaso(3); }} className="btn-primary" style={{ flex:2, fontFamily:'inherit' }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 3 */}
        {paso === 3 && (
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Correo electrónico *</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="tu@correo.com" required className="input-field"/>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Contraseña * <span style={{ color:'#7B84A3', fontWeight:400 }}>(mín. 8 caracteres)</span></label>
              <input type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" required className="input-field"/>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374060', marginBottom:6 }}>Confirmar contraseña *</label>
              <input type="password" value={form.confirmar} onChange={e => set('confirmar', e.target.value)} placeholder="••••••••" required className="input-field"/>
            </div>
            <div style={{ background:'#EBF8F6', borderRadius:10, padding:12, fontSize:12, color:'#00897B', border:'1px solid #B2DFDB' }}>
              ✅ Resumen: <strong>{form.nombre} {form.apellido}</strong> · DNI {form.dni} · {form.tipo_negocio || 'Sin negocio'} · {form.departamento} · {form.rol}
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="button" onClick={() => setPaso(2)} className="btn-secondary" style={{ flex:1, fontFamily:'inherit' }}>← Atrás</button>
              <button type="submit" disabled={loading} className="btn-primary" style={{ flex:2, fontFamily:'inherit', fontSize:15 }}>
                {loading ? '⏳ Creando cuenta...' : '🎉 Crear mi cuenta'}
              </button>
            </div>
          </form>
        )}

        <p style={{ textAlign:'center', fontSize:13, color:'#7B84A3', marginTop:24 }}>
          ¿Ya tienes cuenta? <Link to="/login" style={{ color:'#00A896', fontWeight:600, textDecoration:'none' }}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
