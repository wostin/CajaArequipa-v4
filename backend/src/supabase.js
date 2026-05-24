// src/supabase.js — Clientes Supabase para el Backend
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL         = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY    = process.env.SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌  Faltan SUPABASE_URL o SUPABASE_ANON_KEY en .env');
  process.exit(1);
}

// Cliente anon: respeta RLS — usar para operaciones de usuario autenticado
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Cliente admin (service_role): bypasea RLS — solo para scoring batch, reportes, seed
export const supabaseAdmin = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// Cliente con JWT del usuario — RLS activo, accede solo a sus datos
export function supabaseAsUser(jwt) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
}
