const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos de bloqueo
  max: 5, // Máximo 5 intentos por ventana desde la misma IP/cliente
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return forwarded.split(',')[0].trim();
    }
    return req.ip || 'unknown-client';
  },
  message: {
    error: 'Demasiados intentos de acceso. Por seguridad, intenta nuevamente en 15 minutos.',
  },
});

module.exports = { authLimiter };