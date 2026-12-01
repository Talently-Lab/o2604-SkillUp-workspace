require('dotenv').config();
const { Pool } = require('pg');

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET'];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`[FATAL] Faltan variables de entorno requeridas: ${missing.join(', ')}`);
  console.error('Copiá .env.example a .env y completá los valores.');
  process.exit(1);
}

const isLocal =
  process.env.DATABASE_URL.includes('localhost') ||
  process.env.DATABASE_URL.includes('127.0.0.1');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

pool.connect()
  .then((client) => {
    console.log('✅ Base de datos PostgreSQL conectada correctamente');
    client.release();
  })
  .catch((err) => {
    console.error('❌ Error conectando a PostgreSQL:', err.message);
    process.exit(1);
  });

module.exports = { pool };
