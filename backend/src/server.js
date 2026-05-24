// src/server.js — CMAC Arequipa API v4.0
import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';

import authRoutes          from './routes/auth.js';
import cuentasRoutes       from './routes/cuentas.js';
import transaccionesRoutes from './routes/transacciones.js';
import pagosRoutes         from './routes/pagos.js';
import prestamosRoutes     from './routes/prestamos.js';
import dashboardRoutes     from './routes/dashboard.js';
import scoringRoutes       from './routes/scoring.js';
import agenciasRoutes      from './routes/agencias.js';

dotenv.config();

const app  = express();
const PORT = parseInt(process.env.PORT || '3000');

// ── CORS ─────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:5173',
];
app.use(cors({
  origin: (origin, cb) => {
    // Permitir requests sin origin (Postman, curl) en desarrollo
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origen ${origin} no permitido`));
  },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));
app.use(express.json({ limit: '2mb' }));

// ── Request logger (solo dev) ─────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString().slice(11,19)} ${req.method} ${req.path}`);
    next();
  });
}

// ── Rutas ────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/cuentas',       cuentasRoutes);
app.use('/api/transacciones', transaccionesRoutes);
app.use('/api/pagos',         pagosRoutes);
app.use('/api/prestamos',     prestamosRoutes);
app.use('/api/dashboard',     dashboardRoutes);
app.use('/api/scoring',       scoringRoutes);
app.use('/api/agencias',      agenciasRoutes);

// ── Health check ─────────────────────────────────────────
app.get('/health', (_, res) => res.json({
  status:    'ok',
  app:       'CMAC Arequipa API',
  version:   '4.0.0',
  timestamp: new Date().toISOString(),
  env:       process.env.NODE_ENV || 'development',
}));

// ── 404 ──────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({
  success: false,
  message: `Ruta ${req.method} ${req.path} no encontrada`,
}));

// ── Error handler global ──────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('[ERROR]', err.message || err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'
      : err.message || 'Error desconocido',
  });
});

// ── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏦  CMAC Arequipa API · http://localhost:${PORT}`);
  console.log(`📋  Health:  http://localhost:${PORT}/health`);
  console.log(`🔑  Auth:    http://localhost:${PORT}/api/auth`);
  console.log(`📊  Scoring: http://localhost:${PORT}/api/scoring\n`);
});
