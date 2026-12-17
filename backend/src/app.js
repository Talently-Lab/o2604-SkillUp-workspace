require('dotenv').config();
const express           = require('express');
const cors              = require('cors');
const authRoutes        = require('./routes/auth.routes');
const coursesRoutes     = require('./routes/courses.routes');
const enrollmentsRoutes = require('./routes/enrollments.routes');
const adminRoutes       = require('./routes/admin.routes');
const errorHandler      = require('./middlewares/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Confiar en el reverse proxy de Render para leer la IP real en rateLimit ──
app.set('trust proxy', 1);

// ── CORS preparado para desarrollo local, producción y previews (*.vercel.app) ──
const configuredOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',')
      .map((url) => url.trim().replace(/\/+$/, ''))
      .filter((url) => url && url !== '*')
  : [];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.replace(/\/+$/, '');
    const isConfigured = configuredOrigins.includes(cleanOrigin);
    const isVercelPreview = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleanOrigin);
    const isLocalhost = /^http:\/\/localhost:\d+$/.test(cleanOrigin);

    if (isConfigured || isVercelPreview || isLocalhost) {
      return callback(null, true);
    }

    return callback(new Error(`Origen no permitido por CORS: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Body parser con límite de tamaño ─────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'API de SkillUp Campus funcionando correctamente',
    status: 'OK',
  });
});

// ── Rutas ────────────────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/courses',     coursesRoutes);
app.use('/api/enrollments', enrollmentsRoutes);
app.use('/api/admin',       adminRoutes);

// ── Manejador 404 JSON para rutas inexistentes ───────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// ── Middleware global de errores (debe ir DESPUÉS de las rutas) ───────────────
app.use(errorHandler);

// ── Inicio del servidor ──────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Servidor SkillUp corriendo en http://localhost:${PORT}`);
});
