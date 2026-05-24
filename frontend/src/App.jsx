// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing   from './pages/Landing';
import Login     from './pages/Login';
import Register  from './pages/Register';

import HBDashboard     from './pages/homebanking/Dashboard';
import HBCuentas       from './pages/homebanking/Cuentas';
import HBTransacciones from './pages/homebanking/Transacciones';
import HBPagos         from './pages/homebanking/Pagos';
import HBPrestamos     from './pages/homebanking/Prestamos';
import HBAhorro        from './pages/homebanking/Ahorro';

import CoreDashboard from './pages/core/Dashboard';
import CoreScoring   from './pages/core/Scoring';
import CoreFichas    from './pages/core/Fichas';
import CoreAgencias  from './pages/core/Agencias';
import CoreClientes  from './pages/core/Clientes';

import Layout from './components/Layout';

const Spinner = () => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#F4F6FB' }}>
    <div style={{ textAlign:'center' }}>
      <div style={{ width:44, height:44, border:'3px solid #DDE2F0', borderTopColor:'#00A896',
        borderRadius:'50%', animation:'spin 0.7s linear infinite', margin:'0 auto 12px' }}/>
      <div style={{ fontFamily:"'Sora',sans-serif", fontSize:13, color:'#7B84A3' }}>Cargando...</div>
    </div>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

function ProtectedRoute({ children, requireCore = false }) {
  const { user, perfil, loading, isCore } = useAuth();
  if (loading) return <Spinner />;
  if (!user)   return <Navigate to="/login" replace />;
  if (requireCore && !isCore) return <Navigate to="/homebanking" replace />;
  return children;
}

function RootRedirect() {
  const { user, perfil, loading, authError } = useAuth();

  if (loading) return <Spinner />;

  if (authError) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#F4F6FB', fontFamily:'sans-serif' }}>
      <div style={{ textAlign:'center', maxWidth:440, padding:32, background:'#fff', borderRadius:20, boxShadow:'0 4px 24px rgba(0,0,0,.08)' }}>
        <div style={{ fontSize:48, marginBottom:16 }}>⚠️</div>
        <h2 style={{ color:'#DC2626', marginBottom:8, fontFamily:"'Sora',sans-serif" }}>Error de conexión</h2>
        <p style={{ color:'#7B84A3', marginBottom:12 }}>No se pudo conectar a Supabase. Verifica tu archivo <strong>frontend/.env</strong>:</p>
        <code style={{ background:'#FEE2E2', padding:'10px 14px', borderRadius:8, fontSize:12, display:'block', wordBreak:'break-all', color:'#DC2626', textAlign:'left' }}>
          {authError}
        </code>
        <p style={{ color:'#7B84A3', fontSize:12, marginTop:16 }}>
          Asegúrate de tener <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> correctos.
        </p>
        <button onClick={() => window.location.reload()} style={{ marginTop:16, background:'#00A896', color:'#fff', border:'none', padding:'10px 24px', borderRadius:10, cursor:'pointer', fontWeight:600 }}>
          Reintentar
        </button>
      </div>
    </div>
  );

  if (!user) return <Landing />;
  if (['asesor','admin','gerente'].includes(perfil?.rol)) return <Navigate to="/core" replace />;
  return <Navigate to="/homebanking" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      {/* ✅ future flags eliminan warnings de React Router v6 */}
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/"         element={<RootRedirect />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/homebanking" element={
            <ProtectedRoute><Layout mode="homebanking" /></ProtectedRoute>
          }>
            <Route index                element={<HBDashboard />} />
            <Route path="cuentas"       element={<HBCuentas />} />
            <Route path="transacciones" element={<HBTransacciones />} />
            <Route path="pagos"         element={<HBPagos />} />
            <Route path="prestamos"     element={<HBPrestamos />} />
            <Route path="ahorro"        element={<HBAhorro />} />
          </Route>

          <Route path="/core" element={
            <ProtectedRoute requireCore><Layout mode="core" /></ProtectedRoute>
          }>
            <Route index             element={<CoreDashboard />} />
            <Route path="scoring"    element={<CoreScoring />} />
            <Route path="fichas"     element={<CoreFichas />} />
            <Route path="agencias"   element={<CoreAgencias />} />
            <Route path="clientes"   element={<CoreClientes />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
