// Login.jsx — Estilo fiel a homebanking.cajaarequipa.pe
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CONSEJOS = [
  { icon:'🔒', titulo:'Evita el fraude digital', desc:'Antes de ingresar tus datos, asegúrate que la URL sea la correcta.' },
  { icon:'🛡️', titulo:'Protege tu información', desc:'Nunca compartas tu número de tarjeta ni contraseña por teléfono, correo o redes sociales.' },
  { icon:'📱', titulo:'Usa canales oficiales', desc:'Descarga la app solo desde Google Play o App Store. Desconfía de links sospechosos.' },
  { icon:'🔔', titulo:'Activa alertas', desc:'Configura notificaciones para cada transacción. Detecta operaciones no autorizadas al instante.' },
  { icon:'⚠️', titulo:'Cuidado con el phishing', desc:'Caja Arequipa nunca te pedirá datos por correo o WhatsApp. Ante dudas, llama al 0800-00-234.' },
];

const NAVY  = '#003366';
const TEAL  = '#009688';
const TEAL2 = '#00BCD4';

export default function Login() {
  const [modo, setModo]       = useState('email');
  const [tarjeta, setTarjeta] = useState('');
  const [dni, setDni]         = useState('');
  const [email, setEmail]     = useState('');
  const [pass, setPass]       = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [slide, setSlide]     = useState(0);
  const { login, user }       = useAuth();
  const navigate              = useNavigate();

  // Si ya está logueado, redirigir
  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    const id = setInterval(() => setSlide(s => (s + 1) % CONSEJOS.length), 5000);
    return () => clearInterval(id);
  }, []);

  const formatTarjeta = v => {
    const digits = v.replace(/\D/g,'').slice(0,16);
    return digits.replace(/(.{4})/g,'$1 – ').replace(/ – $/, '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const credentials = modo === 'email'
        ? { email, password: pass }
        : { email: `tarjeta_${tarjeta.replace(/\D/g,'')}@cajaarequipa.pe`, password: dni };

      const data = await login(credentials.email, credentials.password);

      // ✅ FIX: navegar según el ROL del usuario, no siempre a /homebanking
      const rol = data?.user?.rol;
      if (['asesor','admin','gerente'].includes(rol)) {
        navigate('/core', { replace: true });
      } else {
        navigate('/homebanking', { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error al iniciar sesión';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const DEMOS = [
    { label:'Cliente',  email:'cliente1@continental.com', pass:'Demo1234!',  color:TEAL   },
    { label:'Asesor',   email:'asesor1@demo.pe',          pass:'Demo1234!',  color:NAVY   },
    { label:'Gerente',  email:'gerente@cmac.pe',          pass:'Admin1234!', color:'#F97316' },
  ];

  const c = CONSEJOS[slide];

  return (
    <div style={{ minHeight:'100vh', display:'flex', fontFamily:"'DM Sans',sans-serif", background:'#f0f4f8' }}>

      {/* ── Panel izquierdo ── */}
      <div style={{ flex:1, background:NAVY, display:'flex', flexDirection:'column', position:'relative', overflow:'hidden' }}>
        <div style={{ padding:'28px 36px', display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:42, height:42, background:TEAL2, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>🏦</div>
          <div>
            <div style={{ fontFamily:"'Sora',sans-serif", fontSize:18, fontWeight:800, color:'#fff' }}>caja</div>
            <div style={{ fontSize:9, color:TEAL2, textTransform:'uppercase', letterSpacing:'.12em', fontWeight:700 }}>arequipa</div>
          </div>
        </div>

        <div style={{ position:'absolute', right:-80, top:'50%', width:400, height:400, borderRadius:'50%', background:'rgba(0,188,212,.06)', transform:'translateY(-50%)' }}/>
        <div style={{ position:'absolute', left:-60, bottom:60, width:280, height:280, borderRadius:'50%', background:'rgba(0,150,136,.08)' }}/>

        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'0 48px' }}>
          <div style={{ textAlign:'center', maxWidth:400, position:'relative', zIndex:1 }}>
            <div style={{ fontSize:64, marginBottom:24 }}>{c.icon}</div>
            <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:700, color:'#fff', marginBottom:14 }}>{c.titulo}</h2>
            <p style={{ color:'rgba(255,255,255,.7)', fontSize:15, lineHeight:1.7 }}>{c.desc}</p>
          </div>
        </div>

        <div style={{ display:'flex', gap:8, justifyContent:'center', padding:'0 0 36px' }}>
          {CONSEJOS.map((_,i) => (
            <div key={i} onClick={() => setSlide(i)}
              style={{ width:i===slide?24:8, height:8, borderRadius:4, background:i===slide?TEAL2:'rgba(255,255,255,.25)', cursor:'pointer', transition:'.3s' }}/>
          ))}
        </div>

        <div style={{ padding:'14px 36px', borderTop:'1px solid rgba(255,255,255,.08)', display:'flex', justifyContent:'space-between', fontSize:11.5, color:'rgba(255,255,255,.35)' }}>
          <span>Caja Arequipa S.A. · RUC: 20100209641</span>
          <span>Contáctanos: (51)(54) 380670</span>
        </div>
      </div>

      {/* ── Panel derecho ── */}
      <div style={{ width:480, background:'#fff', display:'flex', flexDirection:'column', justifyContent:'center', padding:'40px 48px', overflowY:'auto' }}>

        <div style={{ display:'flex', background:'#f4f6fb', borderRadius:12, padding:4, marginBottom:28 }}>
          {[['tarjeta','💳 Número de tarjeta'],['email','📧 Correo electrónico']].map(([k,l]) => (
            <button key={k} onClick={() => { setModo(k); setError(''); }}
              style={{ flex:1, padding:'9px', borderRadius:9, border:'none', cursor:'pointer', fontFamily:'inherit', fontSize:13, fontWeight:600,
                background:modo===k?'#fff':'transparent', color:modo===k?NAVY:'#7B84A3',
                boxShadow:modo===k?'0 2px 8px rgba(0,0,0,.1)':'none', transition:'.2s' }}>
              {l}
            </button>
          ))}
        </div>

        <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:700, color:NAVY, marginBottom:6 }}>Iniciar sesión</h2>
        <p style={{ fontSize:13.5, color:'#7B84A3', marginBottom:24 }}>Bienvenido al portal HomeBanking</p>

        {error && (
          <div style={{ background:'#FEE2E2', border:'1px solid #FECACA', borderRadius:10, padding:'10px 14px', fontSize:13, color:'#DC2626', marginBottom:16 }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {modo === 'tarjeta' ? (
            <>
              <div>
                <label style={{ fontSize:12, fontWeight:600, color:'#374060', display:'block', marginBottom:6 }}>Número de Tarjeta</label>
                <input id="tarjeta" name="tarjeta" value={tarjeta} onChange={e => setTarjeta(formatTarjeta(e.target.value))}
                  placeholder="XXXX – XXXX – XXXX – XXXX" autoComplete="cc-number"
                  style={{ width:'100%', border:'1.5px solid #DDE2F0', borderRadius:10, padding:'12px 14px', fontSize:14, outline:'none', boxSizing:'border-box', fontFamily:'monospace' }}
                  onFocus={e => e.target.style.borderColor=TEAL2} onBlur={e => e.target.style.borderColor='#DDE2F0'}/>
              </div>
              <div>
                <label style={{ fontSize:12, fontWeight:600, color:'#374060', display:'block', marginBottom:6 }}>Nro. Documento (DNI)</label>
                <input id="dni" name="dni" value={dni} onChange={e => setDni(e.target.value.replace(/\D/,'').slice(0,8))}
                  placeholder="12345678" maxLength={8} autoComplete="off"
                  style={{ width:'100%', border:'1.5px solid #DDE2F0', borderRadius:10, padding:'12px 14px', fontSize:14, outline:'none', boxSizing:'border-box' }}
                  onFocus={e => e.target.style.borderColor=TEAL2} onBlur={e => e.target.style.borderColor='#DDE2F0'}/>
              </div>
              <button type="submit" disabled={loading}
                style={{ background:NAVY, border:'none', color:'#fff', padding:'14px', borderRadius:12, cursor:loading?'not-allowed':'pointer', fontFamily:'inherit', fontSize:16, fontWeight:700, opacity:loading?0.7:1 }}>
                {loading ? '⏳ Verificando...' : 'Continuar →'}
              </button>
            </>
          ) : (
            <>
              <div>
                <label style={{ fontSize:12, fontWeight:600, color:'#374060', display:'block', marginBottom:6 }}>Correo electrónico</label>
                <input id="email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="tu@correo.com" required autoComplete="email"
                  style={{ width:'100%', border:'1.5px solid #DDE2F0', borderRadius:10, padding:'12px 14px', fontSize:14, outline:'none', boxSizing:'border-box' }}
                  onFocus={e => e.target.style.borderColor=TEAL2} onBlur={e => e.target.style.borderColor='#DDE2F0'}/>
              </div>
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <label htmlFor="password" style={{ fontSize:12, fontWeight:600, color:'#374060' }}>Contraseña</label>
                  <span style={{ fontSize:12, color:TEAL, cursor:'pointer', fontWeight:500 }}>¿Olvidaste tu contraseña?</span>
                </div>
                <input id="password" name="password" type="password" value={pass} onChange={e => setPass(e.target.value)}
                  placeholder="••••••••" required autoComplete="current-password"
                  style={{ width:'100%', border:'1.5px solid #DDE2F0', borderRadius:10, padding:'12px 14px', fontSize:14, outline:'none', boxSizing:'border-box' }}
                  onFocus={e => e.target.style.borderColor=TEAL2} onBlur={e => e.target.style.borderColor='#DDE2F0'}/>
              </div>
              <button type="submit" disabled={loading}
                style={{ background:TEAL2, border:'none', color:'#fff', padding:'14px', borderRadius:12, cursor:loading?'not-allowed':'pointer', fontFamily:'inherit', fontSize:15, fontWeight:700, opacity:loading?0.7:1 }}>
                {loading ? '⏳ Ingresando...' : 'Ingresar →'}
              </button>
            </>
          )}
        </form>

        {/* Demo accesos */}
        <div style={{ marginTop:24, paddingTop:20, borderTop:'1px solid #EEF1F8' }}>
          <p style={{ fontSize:12, color:'#7B84A3', textAlign:'center', marginBottom:12 }}>⚡ Accesos demo rápidos</p>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {DEMOS.map(d => (
              <button key={d.label} onClick={() => { setModo('email'); setEmail(d.email); setPass(d.pass); }}
                style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 14px', border:'1.5px solid #DDE2F0', borderRadius:10, background:'#F4F6FB', cursor:'pointer', fontFamily:'inherit', transition:'.2s', textAlign:'left' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor=d.color; e.currentTarget.style.background='#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='#DDE2F0'; e.currentTarget.style.background='#F4F6FB'; }}>
                <div style={{ width:28, height:28, borderRadius:8, background:d.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, color:'#fff', fontWeight:700, flexShrink:0 }}>{d.label[0]}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:'#0D2461' }}>{d.label}</div>
                  <div style={{ fontSize:11, color:'#7B84A3' }}>{d.email}</div>
                </div>
                <span style={{ fontSize:11, color:d.color, fontWeight:600 }}>Usar →</span>
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign:'center', fontSize:13, color:'#7B84A3', marginTop:20 }}>
          ¿No tienes cuenta? <Link to="/register" style={{ color:TEAL, fontWeight:600, textDecoration:'none' }}>Regístrate aquí</Link>
        </p>
        <p style={{ textAlign:'center', fontSize:12, marginTop:8 }}>
          <Link to="/" style={{ color:'#7B84A3', textDecoration:'none', fontSize:12 }}>← Volver al inicio</Link>
        </p>
      </div>
    </div>
  );
}
