'use strict';

require('dotenv').config();

const { pool } = require('./db/pool');
const { ensureSchema } = require('./db/schema');
const {
  seedIfEmpty,
  insertSeedProducts,
  reindexEmbeddings,
  syncProductImages,
  syncEnglishCatalog,
} = require('./services/seedService');

async function main() {
  const args = new Set(process.argv.slice(2));
  const shouldSyncImages = args.has('--sync-images');
  const shouldSyncEn = args.has('--sync-en');
  const shouldReset = args.has('--reset');
  const shouldReindex = args.has('--reindex');
  const missingOnly = args.has('--missing-only');

  try {
    console.log('[Seed CLI] PostgreSQL şeması doğrulanıyor...');
    await ensureSchema();

    if (shouldSyncImages) {
      await syncProductImages();
    } else if (shouldSyncEn) {
      await syncEnglishCatalog();
    } else if (shouldReset) {
      console.log('[Seed CLI] Mevcut ürünler temizleniyor (--reset)...');
      await pool.query('TRUNCATE TABLE products RESTART IDENTITY');
      const result = await insertSeedProducts();
      if (shouldReindex && result.embedded < result.inserted) {
        console.log('[Seed CLI] Eksik vektörler yeniden oluşturuluyor (--reindex)...');
        await reindexEmbeddings({ missingOnly: true });
      }
    } else if (shouldReindex) {
      await reindexEmbeddings({ missingOnly });
    } else {
      const result = await seedIfEmpty();
      if (!result.seeded) {
        console.log(
          '[Seed CLI] Yalnızca görselleri güncellemek için "node seed.js --sync-images", vektörleri yenilemek için "node seed.js --reindex", sıfırlamak için "node seed.js --reset" kullanabilirsiniz.'
        );
      }
    }
  } catch (err) {
    console.error('[Seed CLI] Hata:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
