const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 5, // Máximo 5 peticiones por minuto desde la misma IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Demasiados intentos desde esta IP. Por favor, intenta nuevamente en 1 minuto.',
  },
});

module.exports = { authLimiter };
