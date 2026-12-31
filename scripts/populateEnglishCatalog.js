'use strict';

require('dotenv').config();

const { Pool } = require('pg');
const { buildPoolConfig, shouldUseSsl } = require('../db/pool');
const { ensureSchema, checkDatabaseHealth } = require('../db/schema');
const { syncEnglishCatalog } = require('../services/seedService');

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
  if (!connStr) return 'local (.env)';
  try {
    const parsed = new URL(connStr);
    if (parsed.password) parsed.password = '****';
    return parsed.toString();
  } catch {
    return '(connection string masked)';
  }
}

async function main() {
  const targetUrl = parseTargetUrl(process.argv.slice(2));
  const poolConfig = targetUrl
    ? {
        connectionString: targetUrl,
        max: 5,
        idleTimeoutMillis: 15000,
        connectionTimeoutMillis: 15000,
        ...(shouldUseSsl(targetUrl) ? { ssl: { rejectUnauthorized: false } } : {}),
      }
    : buildPoolConfig();

  const targetPool = new Pool(poolConfig);

  try {
    console.log(
      `[Populate EN] Connecting to PostgreSQL: ${maskConnectionString(targetUrl || poolConfig.connectionString)}`
    );
    await targetPool.query('SELECT 1');

    console.log('[Populate EN] Ensuring bilingual columns and indexes (ADD COLUMN IF NOT EXISTS)...');
    await ensureSchema(targetPool);

    const summary = await syncEnglishCatalog({ targetPool, logger: console });
    const health = await checkDatabaseHealth(targetPool);

    console.log('');
    console.log('===============================================================');
    console.log('  RAGora AI — English Catalog Migration Complete');
    console.log(`  Products Updated : ${summary.totalProcessed} (seed map: ${summary.updatedFromSeed}, fallback: ${summary.updatedViaFallback})`);
    console.log(`  Database Status  : ${health.totalProducts} products | ${health.englishProducts} with EN | ${health.embeddedProducts} pgvector embeddings preserved`);
    console.log('===============================================================');
  } catch (err) {
    console.error('[Populate EN] Migration failed:', err.message);
    process.exitCode = 1;
  } finally {
    await targetPool.end().catch(() => {});
  }
}

main();
