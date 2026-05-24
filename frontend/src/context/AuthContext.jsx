// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../api/supabase';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [perfil, setPerfil]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const loadPerfil = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/me');
      if (res.data?.user) setPerfil(res.data.user);
    } catch {
      // Backend no disponible — perfil queda vacío, la app sigue funcionando
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('[Auth] getSession:', error.message);
          setAuthError(error.message);
        }
        if (session?.user) {
          setUser(session.user);
          await loadPerfil();
        }
      } catch (err) {
        console.error('[Auth] init crash:', err.message);
        setAuthError(err.message);
      } finally {
        setLoading(false); // SIEMPRE termina, aunque falle
      }
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setPerfil(null);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, [loadPerfil]);

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password });
    const { token, refresh_token, user: userData } = res.data;

    // Activar sesión en cliente Supabase
    await supabase.auth.setSession({ access_token: token, refresh_token });

    // Setear inmediatamente sin esperar onAuthStateChange
    setUser({ id: userData.id, email: userData.email });
    setPerfil(userData);

    return res.data;
  };

  const register = async (datos) => {
    const res = await api.post('/api/auth/register', datos);
    return res.data;
  };

  const logout = async () => {
    try { await api.post('/api/auth/logout'); } catch { /* ignorar */ }
    await supabase.auth.signOut();
    setUser(null);
    setPerfil(null);
  };

  const isCore  = ['asesor', 'admin', 'gerente'].includes(perfil?.rol);
  const isAdmin = ['admin', 'gerente'].includes(perfil?.rol);

  return (
    <AuthContext.Provider value={{
      user, perfil, loading, authError,
      login, register, logout,
      isCore, isAdmin,
      refreshPerfil: loadPerfil,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};
