// src/middleware/auth.js
// Valida el JWT emitido por Supabase Auth
// El frontend envía: Authorization: Bearer <supabase_jwt>

import { supabase } from '../supabase.js';

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No autenticado' });
  }

  const token = authHeader.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return res.status(401).json({ success: false, message: 'Token inválido o expirado' });
  }

  // Obtener perfil con rol
  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, nombre, apellido, activo')
    .eq('id', user.id)
    .single();

  req.user  = user;
  req.token = token;
  req.perfil = perfil;
  next();
}

// Solo asesores, admins y gerentes
export function requireCore(req, res, next) {
  const rol = req.perfil?.rol;
  if (!['asesor', 'admin', 'gerente'].includes(rol)) {
    return res.status(403).json({ success: false, message: 'Acceso restringido al Core Financiero' });
  }
  next();
}

// Solo admin y gerente
export function requireAdmin(req, res, next) {
  const rol = req.perfil?.rol;
  if (!['admin', 'gerente'].includes(rol)) {
    return res.status(403).json({ success: false, message: 'Acceso restringido a administradores' });
  }
  next();
}
