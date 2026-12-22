const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos de bloqueo
  max: 5, // Máximo 5 intentos por ventana
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Si envía email (login/register), bloquear por cuenta de correo aunque Vercel rote de IP
    if (req.body && typeof req.body.email === 'string' && req.body.email.trim()) {
      return `email:${req.body.email.trim().toLowerCase()}`;
    }
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return `ip:${forwarded.split(',')[0].trim()}`;
    }
    return `ip:${req.ip || 'unknown-client'}`;
  },
  message: {
    error: 'Demasiados intentos de acceso. Por seguridad, intenta nuevamente en 15 minutos.',
  },
});

module.exports = { authLimiter };
