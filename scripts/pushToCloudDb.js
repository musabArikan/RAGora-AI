'use strict';

require('dotenv').config();

const { Pool } = require('pg');
const { buildPoolConfig, shouldUseSsl } = require('../db/pool');
const { initSchema, checkDatabaseHealth } = require('../db/schema');

function parseTargetUrl(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--target=')) {
      return arg.slice('--target='.length).replace(/^["']|["']$/g, '').trim();
    }
    if (arg === '--target' && argv[i + 1]) {
      return argv[i + 1].replace(/^["']|["']$/g, '').trim();
    }
  }
  return String(process.env.TARGET_DATABASE_URL || '').trim();
}

function maskConnectionString(connStr) {
  try {
    const parsed = new URL(connStr);
    if (parsed.password) parsed.password = '****';
    return parsed.toString();
  } catch {
    return '(bağlantı adresi gizlendi)';
  }
}

async function main() {
  const targetUrl = parseTargetUrl(process.argv.slice(2));
  if (!targetUrl) {
    console.error('[Cloud Push] Hedef bulut PostgreSQL bağlantı adresi belirtilmedi.');
    console.error('Kullanım:');
    console.error('  node scripts/pushToCloudDb.js --target="postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require"');
    console.error('  veya .env / ortam değişkeninde TARGET_DATABASE_URL tanımlayıp "npm run db:push-cloud" çalıştırın.');
    process.exit(1);
  }

  const sourceConfig = buildPoolConfig();
  if (sourceConfig.connectionString && sourceConfig.connectionString.trim() === targetUrl) {
    console.error('[Cloud Push] Kaynak ve hedef veritabanı adresleri aynı olamaz.');
    process.exit(1);
  }

  const targetConfig = {
    connectionString: targetUrl,
    max: 5,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 15000,
  };
  if (shouldUseSsl(targetUrl)) {
    targetConfig.ssl = { rejectUnauthorized: false };
  }

  const sourcePool = new Pool(sourceConfig);
  const targetPool = new Pool(targetConfig);

  try {
    console.log('[Cloud Push] Kaynak lokal veritabanına bağlanılıyor...');
    const srcHealth = await checkDatabaseHealth(sourcePool);
    console.log(
      `[Cloud Push] Kaynak hazır: ${srcHealth.totalProducts} ürün, ${srcHealth.embeddedProducts} hazır 768-D vektör.`
    );

    if (srcHealth.totalProducts === 0) {
      throw new Error('Kaynak veritabanında aktarılacak ürün bulunamadı.');
    }

    console.log(`[Cloud Push] Hedef bulut veritabanına bağlanılıyor: ${maskConnectionString(targetUrl)}`);
    await targetPool.query('SELECT 1');

    console.log('[Cloud Push] Hedefte pgvector eklentisi ve tablo şeması doğrulanıyor...');
    await targetPool.query('CREATE EXTENSION IF NOT EXISTS vector');
    await initSchema(targetPool);

    console.log('[Cloud Push] Kaynaktaki ürünler ve hazır pgvector vektörleri okunuyor (sıfır AI API çağrısı)...');
    const sourceRes = await sourcePool.query(`
      SELECT
        name,
        name_en,
        category_en,
        brand,
        manufacturer,
        origin,
        origin_country_en,
        barcode,
        price,
        weight_grams,
        order_count,
        ingredients,
        ingredients_en,
        description,
        description_en,
        image_url,
        created_at,
        embedding::text AS embedding_text
      FROM products
      ORDER BY id ASC
    `);

    const rows = sourceRes.rows;
    console.log(`[Cloud Push] ${rows.length} ürün hedefe aktarılıyor...`);

    const targetClient = await targetPool.connect();
    let synced = 0;
    let withVector = 0;

    try {
      await targetClient.query('BEGIN');
      for (const row of rows) {
        await targetClient.query(
          `INSERT INTO products
             (name, name_en, category_en, brand, manufacturer, origin, origin_country_en, barcode, price, weight_grams, order_count, ingredients, ingredients_en, description, description_en, image_url, created_at, embedding)
           VALUES
             ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::text[], $13::text[], $14, $15, $16, $17::timestamp, $18::vector)
           ON CONFLICT (barcode) DO UPDATE SET
             name = EXCLUDED.name,
             name_en = COALESCE(EXCLUDED.name_en, products.name_en),
             category_en = COALESCE(EXCLUDED.category_en, products.category_en),
             brand = EXCLUDED.brand,
             manufacturer = EXCLUDED.manufacturer,
             origin = EXCLUDED.origin,
             origin_country_en = COALESCE(EXCLUDED.origin_country_en, products.origin_country_en),
             price = EXCLUDED.price,
             weight_grams = EXCLUDED.weight_grams,
             order_count = EXCLUDED.order_count,
             ingredients = EXCLUDED.ingredients,
             ingredients_en = CASE WHEN cardinality(EXCLUDED.ingredients_en) > 0 THEN EXCLUDED.ingredients_en ELSE products.ingredients_en END,
             description = EXCLUDED.description,
             description_en = CASE WHEN EXCLUDED.description_en <> '' THEN EXCLUDED.description_en ELSE products.description_en END,
             image_url = EXCLUDED.image_url,
             created_at = EXCLUDED.created_at,
             embedding = COALESCE(EXCLUDED.embedding, products.embedding)`,
          [
            row.name,
            row.name_en || null,
            row.category_en || null,
            row.brand,
            row.manufacturer,
            row.origin,
            row.origin_country_en || null,
            row.barcode,
            row.price,
            row.weight_grams,
            row.order_count,
            row.ingredients,
            row.ingredients_en || [],
            row.description,
            row.description_en || '',
            row.image_url || null,
            row.created_at,
            row.embedding_text || null,
          ]
        );
        synced += 1;
        if (row.embedding_text) withVector += 1;
        if (synced % 100 === 0 || synced === rows.length) {
          console.log(`[Cloud Push] İlerleme: ${synced}/${rows.length} ürün (${withVector} vektör)`);
        }
      }
      await targetClient.query('COMMIT');
    } catch (err) {
      await targetClient.query('ROLLBACK');
      throw err;
    } finally {
      targetClient.release();
    }

    const targetHealth = await checkDatabaseHealth(targetPool);
    console.log('');
    console.log('===============================================================');
    console.log('  RAGora AI — Bulut Veritabanı Aktarımı Tamamlandı');
    console.log(`  Hedef Durumu : ${targetHealth.totalProducts} ürün, ${targetHealth.embeddedProducts} vektör (pgvector ${targetHealth.pgvectorVersion || ''})`);
    console.log('===============================================================');
  } catch (err) {
    console.error('[Cloud Push] Hata:', err.message);
    process.exitCode = 1;
  } finally {
    await sourcePool.end().catch(() => { });
    await targetPool.end().catch(() => { });
  }
}

main();
