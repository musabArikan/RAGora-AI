'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const { pool } = require('./db/pool');
const { ensureSchema, checkDatabaseHealth } = require('./db/schema');
const aiProvider = require('./services/aiProvider');
const searchService = require('./services/searchService');
const ragService = require('./services/ragService');
const { seedIfEmpty, reindexEmbeddings } = require('./services/seedService');

const PORT = Number(process.env.PORT || 4000);
const IS_VERCEL = Boolean(process.env.VERCEL);
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Vercel Serverless soğuk başlangıcında ilk API isteğinde tek seferlik (promise cache'li)
// hafif şema güvencesi; mevcut tabloyu veya veriyi silmez.
let schemaReadyPromise = null;

function ensureSchemaOnce() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = ensureSchema().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

app.use('/api', async (req, _res, next) => {
  if (req.path === '/health' || req.path === '/ai/config' || req.path === '/ai/test') {
    return next();
  }
  try {
    await ensureSchemaOnce();
    return next();
  } catch (err) {
    return next(err);
  }
});

// ============================================================
// API ROTALARI
// ============================================================

app.get('/api/health', async (_req, res) => {
  try {
    await ensureSchemaOnce();
    const db = await checkDatabaseHealth();
    res.json({
      ok: true,
      service: 'RAGora AI',
      port: PORT,
      db,
      ai: aiProvider.getPublicConfig(),
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      service: 'RAGora AI',
      error: `Veritabanı bağlantısı kurulamadı: ${err.message}`,
      ai: aiProvider.getPublicConfig(),
    });
  }
});

app.get('/api/products/facets', async (_req, res) => {
  try {
    const facets = await searchService.getCatalogFacets();
    res.json(facets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const [result, facets] = await Promise.all([
      searchService.hybridSearch({
        q: req.query.q,
        origin: req.query.origin,
        brand: req.query.brand,
        manufacturer: req.query.manufacturer,
        barcode: req.query.barcode,
        min_price: req.query.min_price,
        max_price: req.query.max_price,
        min_orders: req.query.min_orders,
        max_orders: req.query.max_orders,
        min_weight: req.query.min_weight,
        max_weight: req.query.max_weight,
        include_ingredients: req.query.include_ingredients,
        exclude_ingredients: req.query.exclude_ingredients,
        date_after: req.query.date_after,
        date_before: req.query.date_before,
        sort: req.query.sort,
        page: req.query.page,
        limit: req.query.limit,
        offset: req.query.offset,
      }),
      searchService.getCatalogFacets(),
    ]);

    res.json({
      ...result,
      facets,
      activeAi: aiProvider.getActiveModels(),
    });
  } catch (err) {
    console.error('[GET /api/products] Hata:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await searchService.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const created = await searchService.createProduct(req.body || {});
    res.status(201).json(created);
  } catch (err) {
    const isValidation = /zorunludur|13 haneli|Geçerli bir|zaten başka|negatif/i.test(err.message);
    res.status(isValidation ? 400 : 500).json({ error: err.message });
  }
});

app.post('/api/products/reindex', async (req, res) => {
  try {
    const missingOnly = req.query.missingOnly === 'true' || req.body?.missingOnly === true;
    const summary = await reindexEmbeddings({ missingOnly });
    res.json({
      ok: true,
      ...summary,
    });
  } catch (err) {
    console.error('[POST /api/products/reindex] Hata:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/assistant/chat', async (req, res) => {
  try {
    const { message, history } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Lütfen bir soru yazın.' });
    }

    const response = await ragService.askAssistant(message, history);
    res.json(response);
  } catch (err) {
    console.error('[POST /api/assistant/chat] Hata:', err.message);
    res.status(502).json({
      error: err.message,
      activeAi: aiProvider.getActiveModels(),
    });
  }
});

app.get('/api/ai/config', (_req, res) => {
  res.json(aiProvider.getPublicConfig());
});

app.post('/api/ai/config', (req, res) => {
  try {
    const updated = aiProvider.updateConfig(req.body || {});
    res.json({
      ok: true,
      config: updated,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/ai/test', async (_req, res) => {
  try {
    const report = await aiProvider.testConnection();
    res.json(report);
  } catch (err) {
    res.status(502).json({
      ok: false,
      error: err.message,
      activeAi: aiProvider.getActiveModels(),
    });
  }
});

// Bilinmeyen /api rotaları için JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API uç noktası bulunamadı.' });
});

// /api katmanı hata yakalayıcı (serverless şema/bağlantı hataları için temiz JSON)
app.use('/api', (err, _req, res, _next) => {
  console.error('[API Hatası]', err.message);
  res.status(503).json({
    ok: false,
    error: `Veritabanı veya servis hatası: ${err.message}`,
  });
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================================
// LOKAL BAŞLATMA VE OTOMATİK ŞEMA / SEED KONTROLÜ
// ============================================================

async function waitForDatabase(maxAttempts = 6, delayMs = 1500) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      if (attempt === maxAttempts) {
        throw err;
      }
      console.log(`[Başlangıç] PostgreSQL bekleniyor (${attempt}/${maxAttempts})...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function bootstrap() {
  try {
    await waitForDatabase();
    await ensureSchemaOnce();
    await seedIfEmpty();

    const health = await checkDatabaseHealth();
    const active = aiProvider.getActiveModels();

    const server = app.listen(PORT, () => {
      console.log('');
      console.log('===============================================================');
      console.log(`  RAGora AI — Hibrit Ürün Arama & Akıllı RAG Asistanı`);
      console.log(`  Adres      : http://localhost:${PORT}`);
      console.log(`  Veritabanı : PostgreSQL + pgvector ${health.pgvectorVersion || ''} (${health.totalProducts} ürün, ${health.embeddedProducts} vektör)`);
      console.log(`  AI Motoru  : ${active.provider.toUpperCase()} | LLM: ${active.llmModel} | Embed: ${active.embedModel}`);
      console.log('===============================================================');
      console.log('');
    });

    const shutdown = async () => {
      console.log('\n[Sunucu] Kapatılıyor...');
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[Başlangıç Hatası] Sunucu başlatılamadı:', err.message);
    console.error('İpucu: Önce "docker-compose up -d" komutuyla PostgreSQL (pgvector) konteynerini başlattığınızdan emin olun.');
    await pool.end().catch(() => { });
    process.exit(1);
  }
}

if (require.main === module && !IS_VERCEL) {
  bootstrap();
}

module.exports = app;
