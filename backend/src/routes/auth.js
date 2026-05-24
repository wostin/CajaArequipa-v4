// src/routes/auth.js
import { Router } from 'express';
import { supabase, supabaseAsUser } from '../supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, nombre, apellido, rol = 'cliente' } = req.body;

  if (!email || !password || !nombre || !apellido) {
    return res.status(400).json({ success: false, message: 'Todos los campos son requeridos' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 8 caracteres' });
  }
  if (!['cliente', 'asesor'].includes(rol)) {
    return res.status(400).json({ success: false, message: 'Rol inválido para registro' });
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nombre, apellido, rol } }
  });

  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.status(201).json({
    success: true,
    message: 'Usuario registrado exitosamente. Ya puedes iniciar sesión.',
    user: { id: data.user?.id, email: data.user?.email }
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email y contraseña requeridos' });
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error('[AUTH LOGIN]', error.message);
    const mensaje =
      error.message === 'Email not confirmed'       ? 'Email no confirmado.' :
      error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' :
      error.message;
    return res.status(401).json({ success: false, message: mensaje });
  }

  // ✅ FIX: manejar perfil null sin crash
  const { data: perfil } = await supabase
    .from('perfiles')
    .select('nombre, apellido, rol, dni, telefono')
    .eq('id', data.user.id)
    .single();

  return res.json({
    success: true,
    token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    user: {
      id:    data.user.id,
      email: data.user.email,
      // ✅ FIX: solo spread si perfil existe, con defaults seguros
      nombre:   perfil?.nombre   ?? data.user.user_metadata?.nombre   ?? '',
      apellido: perfil?.apellido ?? data.user.user_metadata?.apellido ?? '',
      rol:      perfil?.rol      ?? data.user.user_metadata?.rol      ?? 'cliente',
      dni:      perfil?.dni      ?? null,
      telefono: perfil?.telefono ?? null,
    }
  });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  const { data: perfil } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', req.user.id)
    .single();

  return res.json({
    success: true,
    user: {
      id:    req.user.id,
      email: req.user.email,
      ...(perfil || {}),
    }
  });
});

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req, res) => {
  try {
    const sb = supabaseAsUser(req.token);
    await sb.auth.signOut();
  } catch { /* ignorar errores de signOut */ }
  return res.json({ success: true, message: 'Sesión cerrada' });
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  const { refresh_token } = req.body;
  if (!refresh_token) return res.status(400).json({ success: false, message: 'refresh_token requerido' });

  const { data, error } = await supabase.auth.refreshSession({ refresh_token });
  if (error) return res.status(401).json({ success: false, message: 'Refresh token inválido' });

  return res.json({
    success: true,
    token: data.session.access_token,
    refresh_token: data.session.refresh_token
  });
});

export default router;
