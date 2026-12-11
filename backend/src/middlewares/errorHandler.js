const { mapPgError } = require('../utils/pgErrors');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // 1. Error de PostgreSQL con código conocido
  const pgMapped = mapPgError(err);
  if (pgMapped) {
    return res.status(pgMapped.status).json({ error: pgMapped.message });
  }

  // 2. Error controlado lanzado con status explícito
  if (err.status && Number.isInteger(err.status) && err.status >= 400 && err.status < 600) {
    return res.status(err.status).json({ error: err.message || 'Error en la solicitud.' });
  }

  // 3. Error inesperado -> 500 unificado sin filtrar detalles internos en producción
  console.error('[ERROR NO CONTROLADO]', err);
  const response = { error: 'Error interno del servidor' };
  if (process.env.NODE_ENV !== 'production' && err.message) {
    response.detalles = err.message;
  }

  return res.status(500).json(response);
};

module.exports = errorHandler;
