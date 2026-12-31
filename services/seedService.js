'use strict';

const { pool, toPgVector } = require('../db/pool');
const { getSeedProducts } = require('../db/seedData');
const aiProvider = require('./aiProvider');

const EMBED_BATCH_SIZE = 50;

/**
 * Veritabanı boşsa başlangıç ürünlerini yükler ve aktif AI sağlayıcıyla
 * gerçek 768 boyutlu vektörlerini 50'lik paketler halinde oluşturur.
 */
async function seedIfEmpty({ logger = console } = {}) {
  const countRes = await pool.query('SELECT COUNT(*)::int AS count FROM products');
  const existingCount = countRes.rows[0].count;

  if (existingCount > 0) {
    logger.log(`[Seed] Veritabanında zaten ${existingCount} ürün mevcut, otomatik yükleme atlandı.`);
    return { seeded: false, existingCount, inserted: 0, embedded: 0 };
  }

  return insertSeedProducts({ logger });
}

/**
 * Seed verilerini (barcode çakışması olmadan) ekler ve vektörleri 50'lik paketler halinde hızlıca üretir.
 */
async function insertSeedProducts({ logger = console } = {}) {
  const items = getSeedProducts();
  let inserted = 0;
  let embedded = 0;
  let firstEmbeddingError = null;

  const active = aiProvider.getActiveModels();
  logger.log(
    `[Seed] ${items.length} adet ürün yükleniyor (${active.provider} / ${active.embedModel}, paket boyutu: ${EMBED_BATCH_SIZE})...`
  );

  // 1) Ürünleri 50'lik paketler halinde vektörle (bir paket başarısız olursa önceki paketler korunur)
  const vectors = new Array(items.length).fill(null);
  for (let offset = 0; offset < items.length; offset += EMBED_BATCH_SIZE) {
    const chunk = items.slice(offset, offset + EMBED_BATCH_SIZE);
    const chunkTexts = chunk.map((item) => aiProvider.buildProductEmbeddingText(item));
    try {
      const chunkVectors = await aiProvider.generateEmbeddingsBatch(chunkTexts, {
        taskType: 'RETRIEVAL_DOCUMENT',
        batchSize: EMBED_BATCH_SIZE,
      });
      for (let i = 0; i < chunkVectors.length; i += 1) {
        vectors[offset + i] = chunkVectors[i];
        embedded += 1;
      }
      logger.log(`[Seed] Vektör ilerlemesi: ${embedded}/${items.length}`);
    } catch (err) {
      firstEmbeddingError = err.message;
      logger.warn(
        `[Seed] Paket ${Math.floor(offset / EMBED_BATCH_SIZE) + 1} embedding hatası (${err.message}). Kalan ürünler vektörsüz kaydedilecek; AI hazır olunca "Vektörleri Yeniden Oluştur" veya "node seed.js --reindex --missing-only" çalıştırabilirsiniz.`
      );
      break;
    }
  }

  // 2) Tüm ürünleri tek transaction içinde hızlıca PostgreSQL'e yaz
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const embeddingSql = vectors[i] ? toPgVector(vectors[i]) : null;
      const res = await client.query(
        `INSERT INTO products
           (name, name_en, category_en, brand, manufacturer, origin, origin_country_en, barcode, price, weight_grams, order_count, ingredients, ingredients_en, description, description_en, image_url, created_at, embedding)
         VALUES
           ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::text[], $13::text[], $14, $15, $16, $17::timestamp, $18::vector)
         ON CONFLICT (barcode) DO NOTHING`,
        [
          item.name,
          item.name_en || null,
          item.category_en || null,
          item.brand,
          item.manufacturer,
          item.origin,
          item.origin_country_en || null,
          item.barcode,
          item.price,
          item.weight_grams,
          item.order_count,
          item.ingredients,
          item.ingredients_en || [],
          item.description,
          item.description_en || '',
          item.image_url || null,
          item.created_at,
          embeddingSql,
        ]
      );
      if (res.rowCount > 0) {
        inserted += 1;
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  logger.log(`[Seed] Tamamlandı: ${inserted} ürün eklendi, ${embedded} ürün için 768 boyutlu vektör oluşturuldu.`);

  return {
    seeded: true,
    inserted,
    embedded,
    embeddingError: firstEmbeddingError,
  };
}

/**
 * Tüm (veya sadece vektörü eksik) ürünlerin embedding vektörlerini aktif AI sağlayıcıyla
 * 50'lik paketler halinde günceller.
 */
async function reindexEmbeddings({ missingOnly = false, logger = console } = {}) {
  const query = missingOnly
    ? `SELECT id, name, brand, manufacturer, origin, ingredients, description FROM products WHERE embedding IS NULL ORDER BY id ASC`
    : `SELECT id, name, brand, manufacturer, origin, ingredients, description FROM products ORDER BY id ASC`;

  const res = await pool.query(query);
  const rows = res.rows;
  let updated = 0;

  const active = aiProvider.getActiveModels();
  logger.log(
    `[Reindex] ${rows.length} ürün için vektör oluşturuluyor (${active.provider} / ${active.embedModel}, paket boyutu: ${EMBED_BATCH_SIZE})...`
  );

  for (let offset = 0; offset < rows.length; offset += EMBED_BATCH_SIZE) {
    const chunk = rows.slice(offset, offset + EMBED_BATCH_SIZE);
    const texts = chunk.map((product) => aiProvider.buildProductEmbeddingText(product));
    const vectors = await aiProvider.generateEmbeddingsBatch(texts, {
      taskType: 'RETRIEVAL_DOCUMENT',
      batchSize: EMBED_BATCH_SIZE,
    });

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < chunk.length; i += 1) {
        const vecSql = toPgVector(vectors[i]);
        await client.query('UPDATE products SET embedding = $1::vector WHERE id = $2', [vecSql, chunk[i].id]);
        updated += 1;
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    logger.log(`[Reindex] İlerleme: ${updated}/${rows.length}`);
  }

  logger.log(`[Reindex] Tamamlandı: ${updated}/${rows.length} ürünün vektörü güncellendi.`);

  return {
    totalProcessed: rows.length,
    updated,
    provider: active.provider,
    embedModel: active.embedModel,
  };
}

/**
 * Mevcut satırları silmeden ve embedding sütununa HİÇ dokunmadan (sıfır AI API isteği),
 * tüm seed ürünlerinin yalnızca `image_url` sütununu barkod üzerinden günceller.
 */
async function syncProductImages({ logger = console } = {}) {
  const items = getSeedProducts();
  let updated = 0;
  let notFound = 0;

  logger.log(
    `[Seed] ${items.length} ürünün yalnızca image_url alanı barkod üzerinden güncelleniyor (mevcut embedding vektörleri korunur)...`
  );

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const item of items) {
      const res = await client.query(
        'UPDATE products SET image_url = $1 WHERE barcode = $2',
        [item.image_url || null, item.barcode]
      );
      if (res.rowCount > 0) {
        updated += 1;
      } else {
        notFound += 1;
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  logger.log(
    `[Seed] Görsel senkronizasyonu tamamlandı: ${updated}/${items.length} ürün güncellendi${notFound > 0 ? ` (${notFound} barkod veritabanında yok)` : ''}.`
  );

  return {
    totalSeedItems: items.length,
    updated,
    notFound,
  };
}

/**
 * Mevcut satırları silmeden ve embedding sütununa HİÇ dokunmadan (sıfır AI API isteği),
 * tüm ürünlerin İngilizce katalog sütunlarını barkod üzerinden idempotent olarak günceller.
 */
async function syncEnglishCatalog({ targetPool = pool, logger = console } = {}) {
  const { inferCategoryKey } = require('../db/seedData');
  const { translateProductToEnglish } = require('../db/englishCatalog');
  const seedItems = getSeedProducts();
  const byBarcode = new Map(seedItems.map((item) => [item.barcode, item]));

  const existingRes = await targetPool.query(`
    SELECT id, barcode, name, brand, origin, ingredients, description
    FROM products
    ORDER BY id ASC
  `);
  const rows = existingRes.rows;
  let updatedFromSeed = 0;
  let updatedViaFallback = 0;

  logger.log(
    `[English Sync] ${rows.length} ürünün İngilizce sütunları güncelleniyor (mevcut 768-D vektörler korunur, sıfır AI API isteği)...`
  );

  const client = await targetPool.connect();
  try {
    await client.query('BEGIN');
    for (const row of rows) {
      const seedMatch = byBarcode.get(row.barcode);
      let en;
      if (seedMatch) {
        en = {
          name_en: seedMatch.name_en,
          category_en: seedMatch.category_en,
          origin_country_en: seedMatch.origin_country_en,
          ingredients_en: seedMatch.ingredients_en,
          description_en: seedMatch.description_en,
        };
        updatedFromSeed += 1;
      } else {
        const inferredCat = inferCategoryKey(`${row.name || ''} ${row.description || ''}`);
        en = translateProductToEnglish(row, inferredCat);
        updatedViaFallback += 1;
      }

      await client.query(
        `UPDATE products
         SET name_en = $1,
             category_en = $2,
             origin_country_en = $3,
             ingredients_en = $4::text[],
             description_en = $5
         WHERE id = $6`,
        [
          en.name_en,
          en.category_en,
          en.origin_country_en,
          en.ingredients_en,
          en.description_en,
          row.id,
        ]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  logger.log(
    `[English Sync] Tamamlandı: ${updatedFromSeed + updatedViaFallback}/${rows.length} ürün güncellendi (katalog eşleşmesi: ${updatedFromSeed}, otomatik çeviri: ${updatedViaFallback}).`
  );

  return {
    totalProcessed: rows.length,
    updatedFromSeed,
    updatedViaFallback,
  };
}

module.exports = {
  seedIfEmpty,
  insertSeedProducts,
  reindexEmbeddings,
  syncProductImages,
  syncEnglishCatalog,
};
