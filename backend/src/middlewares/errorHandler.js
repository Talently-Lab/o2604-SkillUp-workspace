const { mapPgError } = require('../utils/pgErrors');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const pgMapped = mapPgError(err);
  if (pgMapped) {
    return res.status(pgMapped.status).json({ error: pgMapped.message });
  }

  if (err.status && Number.isInteger(err.status) && err.status >= 400 && err.status < 600) {
    return res.status(err.status).json({ error: err.message || 'Error en la solicitud.' });
  }

  console.error('[ERROR NO CONTROLADO]', err);
  return res.status(500).json({
    error: 'Error interno del servidor',
    detalles: err.message || 'Ocurrió un error inesperado',
  });
};

module.exports = errorHandler;
