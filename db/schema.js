'use strict';

const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');

/**
 * Veritabanı şemasının ve pgvector eklentisinin kurulu olduğundan emin olur.
 * Mevcut tabloyu veya veriyi silmez; hem lokal Docker hem Neon/Vercel üzerinde güvenle çalışır.
 */
async function ensureSchema(targetPool = pool) {
  const initSqlPath = path.join(__dirname, 'init.sql');
  const sql = fs.readFileSync(initSqlPath, 'utf8');
  await targetPool.query(sql);
  // Mevcut tabloları güvenli şekilde güncelle
  await targetPool.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT');
}

/**
 * Veritabanı bağlantı durumunu ve özet metrikleri döndürür.
 */
async function checkDatabaseHealth(targetPool = pool) {
  const result = await targetPool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM products) AS total_products,
      (SELECT COUNT(embedding)::int FROM products) AS embedded_products,
      (SELECT extversion FROM pg_catalog.pg_extension WHERE extname = 'vector' LIMIT 1) AS pgvector_version
  `);

  const row = result.rows[0] || {};
  return {
    connected: true,
    totalProducts: row.total_products || 0,
    embeddedProducts: row.embedded_products || 0,
    pgvectorVersion: row.pgvector_version || null,
  };
}

module.exports = {
  ensureSchema,
  initSchema: ensureSchema,
  checkDatabaseHealth,
};
