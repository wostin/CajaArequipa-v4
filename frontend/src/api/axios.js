// src/api/axios.js
import axios from 'axios';
import { supabase } from './supabase.js';

const api = axios.create({
  baseURL: '',        // usa el proxy de Vite: /api → localhost:3000
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor request: adjuntar JWT
api.interceptors.request.use(async (config) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
  } catch {
    // supabase no disponible — continuar sin token
  }
  return config;
}, (error) => Promise.reject(error));

// Interceptor response: refresh automático en 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const url = error.config?.url ?? '';
    const isAuthRoute = url.includes('/auth/login') || url.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthRoute && !error.config._retry) {
      error.config._retry = true;
      try {
        const { data: { session } } = await supabase.auth.refreshSession();
        if (session?.access_token) {
          error.config.headers.Authorization = `Bearer ${session.access_token}`;
          return api(error.config);
        }
      } catch { /* refresh falló */ }
      // No se pudo refrescar → logout
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
