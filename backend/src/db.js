const { Sequelize } = require('sequelize');
require('dotenv').config();

/**
 * Database connection
 *
 * We support two modes:
 * 1) DATABASE_URL (recommended for Neon and cloud DBs)
 * 2) Individual DB_* env vars (local development)
 */

let sequelize;

if (process.env.DATABASE_URL) {
  // Neon connection via single connection string
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });
} else {
  // Fallback to individual env vars (local Postgres)
  if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_PASS) {
    console.error(
      'Missing database configuration. Set DATABASE_URL or DB_NAME/DB_USER/DB_PASS in .env'
    );
    process.exit(1);
  }

  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    }
  );
}

module.exports = sequelize;

