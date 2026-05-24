// src/components/Layout.jsx — Sidebar v4 final con navegación completa
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_HB = [
  { section:'Principal' },
  { to:'/homebanking',                icon:'🏠', label:'Inicio'            },
  { to:'/homebanking/cuentas',         icon:'💳', label:'Mis Cuentas'       },
  { to:'/homebanking/transacciones',   icon:'📋', label:'Movimientos',  badge:'12' },
  { to:'/homebanking/pagos',           icon:'📄', label:'Pagos de Servicios' },
  { section:'Créditos' },
  { to:'/homebanking/prestamos',       icon:'💰', label:'Mis Préstamos'     },
  { section:'Finanzas' },
  { to:'/homebanking/ahorro',          icon:'🏆', label:'Cuenta de Ahorro'  },
];

const NAV_CORE = [
  { section:'Core Financiero' },
  { to:'/core',             icon:'📊', label:'Dashboard'         },
  { to:'/core/scoring',     icon:'⭐', label:'Scoring'           },
  { to:'/core/fichas',      icon:'📋', label:'Fichas de Campo'   },
  { section:'Red y Cartera' },
  { to:'/core/agencias',    icon:'🏢', label:'Agencias'          },
  { to:'/core/clientes',    icon:'👥', label:'Clientes'          },
];

const PAGE_TITLES = {
  '/homebanking':               'Inicio',
  '/homebanking/cuentas':       'Mis Cuentas',
  '/homebanking/transacciones': 'Movimientos',
  '/homebanking/pagos':         'Pagos de Servicios',
  '/homebanking/prestamos':     'Mis Préstamos',
  '/homebanking/ahorro':        'Cuenta de Ahorro',
  '/core':                      'Dashboard Gerencial',
  '/core/scoring':              'Scoring Transaccional',
  '/core/fichas':               'Fichas de Campo',
  '/core/agencias':             'Red de Agencias',
  '/core/clientes':             'Cartera de Clientes',
};

const TEAL = '#00A896';
const NAVY = '#0D2461';

function Sidebar({ mode, perfil, onLogout }) {
  const isCore = mode === 'core';
  const items  = isCore ? NAV_CORE : NAV_HB;

  return (
    <aside style={{ width:248, background:NAVY, display:'flex', flexDirection:'column', flexShrink:0, overflowY:'auto' }}>
      {/* Brand */}
      <div style={{ padding:'20px 18px', borderBottom:'1px solid rgba(255,255,255,.08)', display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ width:38, height:38, background:TEAL, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>🏦</div>
        <div>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:700, color:'#fff', lineHeight:1.2 }}>Caja Arequipa</div>
          <div style={{ fontSize:10, color:'rgba(255,255,255,.4)', fontWeight:500 }}>
            {isCore ? '⚙️ Core Financiero' : '🏠 Mi Banco · Portal'}
          </div>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ padding:'14px 10px', flex:1 }}>
        {items.map((item, i) => {
          if (item.section) return (
            <div key={i} style={{ fontSize:10, textTransform:'uppercase', letterSpacing:'.1em', color:'rgba(255,255,255,.3)', fontWeight:700, padding:'14px 10px 5px' }}>
              {item.section}
            </div>
          );
          return (
            <NavLink key={item.to} to={item.to} end={item.to === '/homebanking' || item.to === '/core'}
              style={({ isActive }) => ({
                display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
                borderRadius:11, cursor:'pointer', transition:'.15s',
                color: isActive ? '#fff' : 'rgba(255,255,255,.6)',
                background: isActive ? 'rgba(255,255,255,.12)' : 'transparent',
                fontSize:'13px', fontWeight:500, textDecoration:'none', marginBottom:2,
                position:'relative',
              })}>
              {({ isActive }) => (<>
                {isActive && <span style={{ position:'absolute', left:0, width:3, height:34, background:TEAL, borderRadius:'0 3px 3px 0' }}/>}
                <span style={{ fontSize:16, width:20, textAlign:'center', flexShrink:0 }}>{item.icon}</span>
                <span style={{ flex:1 }}>{item.label}</span>
                {item.badge && <span style={{ background:'#F97316', color:'#fff', fontSize:9, fontWeight:800, padding:'1px 6px', borderRadius:50, minWidth:18, textAlign:'center' }}>{item.badge}</span>}
              </>)}
            </NavLink>
          );
        })}
      </nav>

      {/* Usuario info */}
      <div style={{ padding:'14px 12px', borderTop:'1px solid rgba(255,255,255,.08)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, background:`linear-gradient(135deg,${TEAL},#008F7A)`, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color:'#fff', fontFamily:"'Sora',sans-serif", flexShrink:0 }}>
            {(perfil?.nombre?.[0] || '?').toUpperCase()}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:12, fontWeight:600, color:'#fff', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {perfil?.nombre} {perfil?.apellido}
            </div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,.4)', display:'flex', gap:4, alignItems:'center' }}>
              <span style={{ textTransform:'capitalize' }}>{perfil?.rol || 'cliente'}</span>
              {!isCore && <span style={{ color:'#F4C430', fontWeight:600 }}>· Score 541</span>}
            </div>
          </div>
          <button onClick={onLogout} title="Cerrar sesión"
            style={{ background:'none', border:'none', color:'rgba(255,255,255,.35)', cursor:'pointer', fontSize:16, padding:4, borderRadius:6, transition:'.2s' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.35)'; e.currentTarget.style.background = 'none'; }}>
            ⏻
          </button>
        </div>
      </div>
    </aside>
  );
}

export default function Layout({ mode = 'homebanking' }) {
  const { perfil, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || (mode === 'core' ? 'Core Financiero' : 'Mi Banco');

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'#F4F6FB' }}>
      <Sidebar mode={mode} perfil={perfil} onLogout={handleLogout}/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Topbar */}
        <div style={{ background:'#fff', padding:'0 24px', height:58, display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid #DDE2F0', flexShrink:0, boxShadow:'0 1px 8px rgba(13,36,97,.06)' }}>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:16, fontWeight:700, color:NAVY }}>{title}</div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, background:'#F4F6FB', border:'1px solid #DDE2F0', borderRadius:9, padding:'7px 14px', fontSize:13, color:'#7B84A3', width:210, cursor:'text' }}>
              🔍 Buscar...
            </div>
            <div style={{ width:36, height:36, borderRadius:9, background:'#F4F6FB', border:'1px solid #DDE2F0', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:16, position:'relative' }}>
              🔔
              <span style={{ position:'absolute', top:7, right:7, width:7, height:7, background:'#F97316', borderRadius:'50%', border:'1.5px solid #fff' }}/>
            </div>
            <span style={{ fontSize:11, color:'#7B84A3', whiteSpace:'nowrap' }}>Últ. acceso: hoy 09:42</span>
          </div>
        </div>
        {/* Contenido */}
        <div style={{ flex:1, overflowY:'auto', padding:22 }}>
          <Outlet/>
        </div>
      </div>
    </div>
  );
}
