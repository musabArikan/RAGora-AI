'use strict';

const { Pool } = require('pg');

const IS_SERVERLESS = Boolean(process.env.VERCEL);

/**
 * Bağlantı adresinin lokal mi yoksa bulut (Neon vb.) mu olduğuna bakarak
 * SSL gerekip gerekmediğini belirler.
 */
function isLocalConnection(connectionString) {
  if (!connectionString) return true;
  return /@(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\//i.test(connectionString);
}

function shouldUseSsl(connectionString) {
  if (String(process.env.DB_SSL || '').toLowerCase() === 'false') {
    return false;
  }
  if (connectionString && /sslmode=disable/i.test(connectionString)) {
    return false;
  }
  if (
    String(process.env.DB_SSL || '').toLowerCase() === 'true' ||
    String(process.env.PGSSLMODE || '').toLowerCase() === 'require' ||
    IS_SERVERLESS
  ) {
    return true;
  }
  if (connectionString && !isLocalConnection(connectionString)) {
    return true;
  }
  return false;
}

/**
 * Node.js lokal ve Vercel Serverless ortamlarına uygun PostgreSQL Pool ayarlarını üretir.
 */
function buildPoolConfig(connectionStringOverride = null) {
  const connectionString = connectionStringOverride || process.env.DATABASE_URL || '';
  const max = IS_SERVERLESS ? 5 : 10;
  const idleTimeoutMillis = IS_SERVERLESS ? 10000 : 30000;

  if (connectionString) {
    const config = {
      connectionString,
      max,
      idleTimeoutMillis,
      connectionTimeoutMillis: 10000,
    };
    if (shouldUseSsl(connectionString)) {
      config.ssl = { rejectUnauthorized: false };
    }
    return config;
  }

  const host = process.env.DB_HOST || process.env.PGHOST || 'localhost';
  const config = {
    host,
    port: Number(process.env.DB_PORT || process.env.PGPORT || 5432),
    user: process.env.DB_USER || process.env.PGUSER || 'trendmaya',
    password: process.env.DB_PASSWORD || process.env.PGPASSWORD || 'trendmaya123',
    database: process.env.DB_NAME || process.env.PGDATABASE || 'trendmaya_db',
    max,
    idleTimeoutMillis,
    connectionTimeoutMillis: 10000,
  };

  const isLocalHost = /^(localhost|127\.0\.0\.1|::1)$/i.test(host);
  if (
    String(process.env.DB_SSL || '').toLowerCase() === 'true' ||
    String(process.env.PGSSLMODE || '').toLowerCase() === 'require' ||
    (IS_SERVERLESS && !isLocalHost)
  ) {
    config.ssl = { rejectUnauthorized: false };
  }

  return config;
}

const pool = new Pool(buildPoolConfig());

pool.on('error', (err) => {
  console.error('[PostgreSQL] Beklenmeyen havuz hatası:', err.message);
});

/**
 * Sayı dizisini pgvector metin gösterimine dönüştürür: '[0.12,-0.34,...]'
 * Boyut ve sonlu sayı doğrulaması yapar.
 */
function toPgVector(embedding, expectedDim = 768) {
  if (!Array.isArray(embedding) || embedding.length !== expectedDim) {
    throw new Error(
      `Geçersiz embedding boyutu: ${Array.isArray(embedding) ? embedding.length : typeof embedding} (beklenen: ${expectedDim})`
    );
  }
  const clean = embedding.map((val) => {
    const num = Number(val);
    if (!Number.isFinite(num)) {
      throw new Error('Embedding vektörü geçersiz (NaN/Infinity) değer içeriyor.');
    }
    return num;
  });
  return `[${clean.join(',')}]`;
}

module.exports = {
  pool,
  toPgVector,
  shouldUseSsl,
  buildPoolConfig,
};
