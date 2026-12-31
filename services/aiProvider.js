'use strict';

/**
 * Dinamik AI Sağlayıcı Katmanı (Saf REST API çağrıları - LangChain/SDK yok)
 * Desteklenen sağlayıcılar:
 *  - ollama (Local varsayılan: nomic-embed-text [768] + qwen2.5:3b)
 *  - gemini (Google Gemini REST API: gemini-embedding-001 [768] + gemini-4-hydrogen)
 *  - openai (OpenAI uyumlu REST API: text-embedding-3-small [768] + gpt-4o-mini)
 */

const EXPECTED_EMBEDDING_DIM = 768;
const VALID_PROVIDERS = new Set(['ollama', 'gemini', 'openai']);
const IS_SERVERLESS = Boolean(process.env.VERCEL);
const TRANSIENT_RETRY_DELAY_MS = 1200;

/**
 * Geçici yoğunluk / hız sınırı hatalarını tespit eder (429 / 503 / RESOURCE_EXHAUSTED / UNAVAILABLE).
 */
function isTransientAiError(err) {
  if (!err) return false;
  const status = Number(err.status || 0);
  if (status === 429 || status === 503) return true;
  const msg = `${err.apiStatus || ''} ${err.message || ''}`;
  return /\b(429|503)\b|RESOURCE_EXHAUSTED|UNAVAILABLE|overloaded|high demand|rate limit|quota/i.test(msg);
}

/**
 * Merkezi AI hata sınıflandırıcı:
 * Teknik hata kodlarını standart bir koda ve aktif dile (EN/TR) uygun sakin,
 * kullanıcı dostu bir mesaja dönüştürür.
 */
function classifyAiError(err, lang = 'en') {
  const isTr = String(lang || '').toLowerCase() === 'tr';
  const status = Number(err?.status || 0);
  const rawMessage = String(err?.message || '');
  const apiStatus = String(err?.apiStatus || '');
  const combined = `${apiStatus} ${rawMessage}`;
  const provider = runtimeConfig.provider;
  const isGemini = provider === 'gemini' || /gemini/i.test(combined);
  const serviceEn = isGemini ? 'Gemini AI' : provider === 'openai' ? 'OpenAI' : 'The local AI service';
  const serviceTr = isGemini
    ? 'Gemini yapay zeka servisi'
    : provider === 'openai'
      ? 'OpenAI servisi'
      : 'Yerel yapay zeka servisi';

  if (
    status === 429 ||
    err?.code === 'AI_RATE_LIMITED' ||
    /\b429\b|RESOURCE_EXHAUSTED|rate limit|quota exceeded/i.test(combined)
  ) {
    return {
      code: 'AI_RATE_LIMITED',
      retryable: true,
      httpStatus: 429,
      userMessage: isTr
        ? `${serviceTr} şu an yoğunluk yaşıyor. Bu durum RAGora'dan kaynaklı değildir; lütfen birkaç saniye bekleyip tekrar deneyin.`
        : `${serviceEn} is currently experiencing high traffic. This isn't an issue with RAGora—please wait a few seconds and try again.`,
      detail: rawMessage,
    };
  }

  if (
    status === 503 ||
    status === 502 ||
    err?.code === 'AI_OVERLOADED' ||
    /\b(503|502)\b|UNAVAILABLE|overloaded|high traffic|high demand|service unavailable/i.test(combined)
  ) {
    return {
      code: 'AI_OVERLOADED',
      retryable: true,
      httpStatus: 503,
      userMessage: isTr
        ? `${serviceTr} şu an yoğunluk nedeniyle geçici olarak meşgul. Bu durum RAGora'dan kaynaklı değildir; lütfen birkaç saniye bekleyip tekrar deneyin.`
        : `${serviceEn} is currently experiencing high traffic. This isn't an issue with RAGora—please wait a few seconds and try again.`,
      detail: rawMessage,
    };
  }

  if (
    err?.isTimeout ||
    err?.code === 'AI_TIMEOUT' ||
    err?.name === 'TimeoutError' ||
    err?.name === 'AbortError' ||
    /zaman aşım|timeout|timed out|ETIMEDOUT|ECONNRESET|ECONNREFUSED|fetch failed|bağlantı hatası/i.test(combined)
  ) {
    return {
      code: 'AI_TIMEOUT',
      retryable: true,
      httpStatus: 504,
      userMessage: isTr
        ? `${serviceTr} geçici yoğunluk nedeniyle yanıt vermekte gecikti veya bağlantı kesildi. Lütfen birkaç saniye bekleyip tekrar deneyin.`
        : `${serviceEn} took too long to respond due to temporary congestion. Please wait a few seconds and try again.`,
      detail: rawMessage,
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    err?.code === 'AI_AUTH_ERROR' ||
    /API anahtarı|API key|UNAUTHENTICATED|PERMISSION_DENIED|invalid.*key|unauthorized/i.test(combined)
  ) {
    return {
      code: 'AI_AUTH_ERROR',
      retryable: false,
      httpStatus: 401,
      userMessage: isTr
        ? 'Yapay zeka servis anahtarı doğrulanamadı. Lütfen Model Ayarları bölümünden API anahtarınızı kontrol edin.'
        : 'AI service credentials could not be verified. Please check your API key in Model Settings.',
      detail: rawMessage,
    };
  }

  return {
    code: 'AI_GENERIC_ERROR',
    retryable: true,
    httpStatus: 502,
    userMessage: isTr
      ? `${serviceTr} şu an bu isteği tamamlayamadı. Lütfen kısa bir süre sonra tekrar deneyin.`
      : `${serviceEn} could not complete this request right now. Please try again in a moment.`,
    detail: rawMessage,
  };
}

function trimSlash(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

function maskKey(key) {
  if (!key) return '';
  const trimmed = String(key).trim();
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

// Runtime konfigürasyonu .env değerleriyle başlar, arayüzden anlık güncellenebilir.
const runtimeConfig = {
  provider: VALID_PROVIDERS.has((process.env.AI_PROVIDER || '').toLowerCase())
    ? process.env.AI_PROVIDER.toLowerCase()
    : 'ollama',

  ollama: {
    baseUrl: trimSlash(process.env.OLLAMA_BASE_URL || 'http://localhost:11434'),
    llmModel: (process.env.OLLAMA_LLM_MODEL || 'qwen2.5:3b').trim(),
    embedModel: (process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text').trim(),
  },

  gemini: {
    apiKey: (process.env.GEMINI_API_KEY || '').trim(),
    llmModel: (process.env.GEMINI_LLM_MODEL || 'gemini-4-hydrogen').trim(),
    embedModel: (process.env.GEMINI_EMBED_MODEL || 'gemini-embedding-001').trim(),
  },

  openai: {
    apiKey: (process.env.OPENAI_API_KEY || '').trim(),
    baseUrl: trimSlash(process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'),
    llmModel: (process.env.OPENAI_LLM_MODEL || 'gpt-4o-mini').trim(),
    embedModel: (process.env.OPENAI_EMBED_MODEL || 'text-embedding-3-small').trim(),
  },
};

function getConfig() {
  return runtimeConfig;
}

function getPublicConfig() {
  return {
    provider: runtimeConfig.provider,
    embeddingDimensions: EXPECTED_EMBEDDING_DIM,
    ollama: {
      baseUrl: runtimeConfig.ollama.baseUrl,
      llmModel: runtimeConfig.ollama.llmModel,
      embedModel: runtimeConfig.ollama.embedModel,
    },
    gemini: {
      hasApiKey: Boolean(runtimeConfig.gemini.apiKey),
      apiKeyMasked: maskKey(runtimeConfig.gemini.apiKey),
      llmModel: runtimeConfig.gemini.llmModel,
      embedModel: runtimeConfig.gemini.embedModel,
    },
    openai: {
      hasApiKey: Boolean(runtimeConfig.openai.apiKey),
      apiKeyMasked: maskKey(runtimeConfig.openai.apiKey),
      baseUrl: runtimeConfig.openai.baseUrl,
      llmModel: runtimeConfig.openai.llmModel,
      embedModel: runtimeConfig.openai.embedModel,
    },
  };
}

function getActiveModels() {
  const provider = runtimeConfig.provider;
  const section = runtimeConfig[provider];
  return {
    provider,
    llmModel: section.llmModel,
    embedModel: section.embedModel,
  };
}

function updateConfig(payload = {}) {
  if (payload.provider) {
    const normalized = String(payload.provider).toLowerCase().trim();
    if (!VALID_PROVIDERS.has(normalized)) {
      throw new Error(`Geçersiz AI sağlayıcı: "${payload.provider}". (ollama, gemini veya openai olmalı)`);
    }
    runtimeConfig.provider = normalized;
  }

  if (payload.ollama && typeof payload.ollama === 'object') {
    if (typeof payload.ollama.baseUrl === 'string' && payload.ollama.baseUrl.trim()) {
      runtimeConfig.ollama.baseUrl = trimSlash(payload.ollama.baseUrl);
    }
    if (typeof payload.ollama.llmModel === 'string' && payload.ollama.llmModel.trim()) {
      runtimeConfig.ollama.llmModel = payload.ollama.llmModel.trim();
    }
    if (typeof payload.ollama.embedModel === 'string' && payload.ollama.embedModel.trim()) {
      runtimeConfig.ollama.embedModel = payload.ollama.embedModel.trim();
    }
  }

  if (payload.gemini && typeof payload.gemini === 'object') {
    if (typeof payload.gemini.apiKey === 'string' && payload.gemini.apiKey.trim()) {
      runtimeConfig.gemini.apiKey = payload.gemini.apiKey.trim();
    } else if (payload.gemini.clearApiKey === true) {
      runtimeConfig.gemini.apiKey = '';
    }
    if (typeof payload.gemini.llmModel === 'string' && payload.gemini.llmModel.trim()) {
      runtimeConfig.gemini.llmModel = payload.gemini.llmModel.trim();
    }
    if (typeof payload.gemini.embedModel === 'string' && payload.gemini.embedModel.trim()) {
      runtimeConfig.gemini.embedModel = payload.gemini.embedModel.trim();
    }
  }

  if (payload.openai && typeof payload.openai === 'object') {
    if (typeof payload.openai.apiKey === 'string' && payload.openai.apiKey.trim()) {
      runtimeConfig.openai.apiKey = payload.openai.apiKey.trim();
    } else if (payload.openai.clearApiKey === true) {
      runtimeConfig.openai.apiKey = '';
    }
    if (typeof payload.openai.baseUrl === 'string' && payload.openai.baseUrl.trim()) {
      runtimeConfig.openai.baseUrl = trimSlash(payload.openai.baseUrl);
    }
    if (typeof payload.openai.llmModel === 'string' && payload.openai.llmModel.trim()) {
      runtimeConfig.openai.llmModel = payload.openai.llmModel.trim();
    }
    if (typeof payload.openai.embedModel === 'string' && payload.openai.embedModel.trim()) {
      runtimeConfig.openai.embedModel = payload.openai.embedModel.trim();
    }
  }

  return getPublicConfig();
}

function hasPalmOilInIngredients(ingredients) {
  const items = Array.isArray(ingredients)
    ? ingredients
    : String(ingredients || '').split(',');
  return items.some((item) => {
    const folded = String(item || '')
      .replace(/İ/g, 'i')
      .replace(/I/g, 'i')
      .replace(/ı/g, 'i')
      .toLowerCase();
    return folded.includes('palm') || folded.includes('palmiye');
  });
}

/**
 * Yalnızca saf anlamsal alanlardan (sayısal/teknik gürültü olmadan) embedding metni oluşturur.
 */
function buildProductEmbeddingText(product) {
  const ingredientsArr = Array.isArray(product.ingredients)
    ? product.ingredients.map((i) => String(i || '').trim()).filter(Boolean)
    : String(product.ingredients || '')
      .split(',')
      .map((i) => i.trim())
      .filter(Boolean);
  const ingredientsList = ingredientsArr.join(', ');
  const palmStatus = hasPalmOilInIngredients(ingredientsArr)
    ? 'Palm yağı içerir'
    : 'Palm yağı içermez (palm yağsız)';

  return [
    product.name ? `Ürün: ${product.name}` : '',
    product.brand ? `Marka: ${product.brand}` : '',
    product.origin ? `Menşei: ${product.origin}` : '',
    product.description ? `Açıklama: ${product.description}` : '',
    ingredientsList ? `İçindekiler: ${ingredientsList}` : '',
    `Palm Yağı Durumu: ${palmStatus}`,
  ]
    .filter(Boolean)
    .join('\n');
}

async function fetchJson(url, options, timeoutMs, contextLabel) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      const timeoutErr = new Error(`${contextLabel} zaman aşımına uğradı (${Math.round(timeoutMs / 1000)} sn).`);
      timeoutErr.isTimeout = true;
      timeoutErr.code = 'AI_TIMEOUT';
      throw timeoutErr;
    }
    const causeMsg = err.cause?.code || err.message;
    const connErr = new Error(`${contextLabel} bağlantı hatası (${url}): ${causeMsg}`);
    connErr.isTimeout = true;
    connErr.code = 'AI_TIMEOUT';
    throw connErr;
  }

  const rawText = await response.text();
  let data = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const apiMessage =
      data?.error?.message ||
      data?.error ||
      data?.message ||
      rawText.slice(0, 300) ||
      `HTTP ${response.status}`;
    const err = new Error(`${contextLabel} API Hatası (${response.status}): ${apiMessage}`);
    err.status = response.status;
    err.apiStatus = data?.error?.status || null;
    throw err;
  }

  return data;
}

function validateEmbedding(vector, providerName, modelName) {
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new Error(`${providerName} (${modelName}) geçerli bir embedding vektörü döndürmedi.`);
  }
  if (vector.length !== EXPECTED_EMBEDDING_DIM) {
    throw new Error(
      `${providerName} (${modelName}) ${vector.length} boyutlu vektör döndürdü; veritabanı vector(${EXPECTED_EMBEDDING_DIM}) bekliyor.`
    );
  }
  return vector;
}

function l2Normalize(vector) {
  let sumSq = 0;
  for (let i = 0; i < vector.length; i += 1) {
    const v = vector[i];
    sumSq += v * v;
  }
  const norm = Math.sqrt(sumSq);
  if (!Number.isFinite(norm) || norm === 0) {
    return vector;
  }
  return vector.map((v) => v / norm);
}

// ============================================================
// EMBEDDING (768 BOYUT)
// ============================================================

async function embedWithOllama(text) {
  const { baseUrl, embedModel } = runtimeConfig.ollama;

  // Modern Ollama (/api/embed) -> eski sürümlerde 404 alırsa /api/embeddings fallback
  try {
    const data = await fetchJson(
      `${baseUrl}/api/embed`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: embedModel,
          input: text,
        }),
      },
      30000,
      'Ollama Embedding'
    );

    const vector = Array.isArray(data?.embeddings?.[0])
      ? data.embeddings[0]
      : data?.embedding;

    return validateEmbedding(vector, 'Ollama', embedModel);
  } catch (err) {
    if (err.status === 404) {
      const legacy = await fetchJson(
        `${baseUrl}/api/embeddings`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: embedModel,
            prompt: text,
          }),
        },
        30000,
        'Ollama Embedding (Legacy)'
      );
      return validateEmbedding(legacy?.embedding, 'Ollama', embedModel);
    }
    throw err;
  }
}

async function embedWithGemini(text, { taskType } = {}) {
  const { apiKey, embedModel } = runtimeConfig.gemini;
  if (!apiKey) {
    throw new Error('Gemini API anahtarı (GEMINI_API_KEY) tanımlı değil. AI Ayarları menüsünden ekleyin.');
  }

  const cleanModel = embedModel.replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:embedContent`;

  const body = {
    model: `models/${cleanModel}`,
    content: {
      parts: [{ text }],
    },
    outputDimensionality: EXPECTED_EMBEDDING_DIM,
  };

  if (taskType) {
    body.taskType = taskType;
  }

  const timeoutMs = IS_SERVERLESS ? 12000 : 30000;
  let data;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      data = await fetchJson(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(body),
        },
        timeoutMs,
        'Gemini Embedding'
      );
      break;
    } catch (err) {
      if (attempt < 2 && isTransientAiError(err)) {
        await sleep(TRANSIENT_RETRY_DELAY_MS);
        continue;
      }
      throw err;
    }
  }

  const vector = validateEmbedding(data?.embedding?.values, 'Gemini', cleanModel);
  return l2Normalize(vector);
}

async function embedWithOpenAI(text) {
  const { apiKey, baseUrl, embedModel } = runtimeConfig.openai;
  if (!apiKey) {
    throw new Error('OpenAI API anahtarı (OPENAI_API_KEY) tanımlı değil. AI Ayarları menüsünden ekleyin.');
  }

  const body = {
    model: embedModel,
    input: text,
    dimensions: EXPECTED_EMBEDDING_DIM,
  };

  const data = await fetchJson(
    `${baseUrl}/embeddings`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    },
    30000,
    'OpenAI Embedding'
  );

  return validateEmbedding(data?.data?.[0]?.embedding, 'OpenAI', embedModel);
}

async function generateEmbedding(text, options = {}) {
  const cleaned = String(text || '').trim();
  if (!cleaned) {
    throw new Error('Embedding oluşturmak için boş metin gönderilemez.');
  }

  const taskType = options && typeof options === 'object' ? options.taskType : undefined;

  switch (runtimeConfig.provider) {
    case 'ollama':
      return embedWithOllama(cleaned);
    case 'gemini':
      return embedWithGemini(cleaned, { taskType });
    case 'openai':
      return embedWithOpenAI(cleaned);
    default:
      throw new Error(`Desteklenmeyen AI sağlayıcı: ${runtimeConfig.provider}`);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function embedBatchWithGemini(texts, { taskType = 'RETRIEVAL_DOCUMENT' } = {}) {
  const { apiKey, embedModel } = runtimeConfig.gemini;
  if (!apiKey) {
    throw new Error('Gemini API anahtarı (GEMINI_API_KEY) tanımlı değil. AI Ayarları menüsünden ekleyin.');
  }

  const cleanModel = embedModel.replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:batchEmbedContents`;

  const body = {
    requests: texts.map((text) => ({
      model: `models/${cleanModel}`,
      content: {
        parts: [{ text }],
      },
      outputDimensionality: EXPECTED_EMBEDDING_DIM,
      ...(taskType ? { taskType } : {}),
    })),
  };

  const maxAttempts = 5;
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const data = await fetchJson(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(body),
        },
        60000,
        'Gemini Batch Embedding'
      );

      const embeddings = data?.embeddings;
      if (!Array.isArray(embeddings) || embeddings.length !== texts.length) {
        throw new Error(
          `Gemini batchEmbedContents beklenen sayıda (${texts.length}) vektör döndürmedi (gelen: ${embeddings?.length ?? 0}).`
        );
      }

      return embeddings.map((item) => {
        const vector = validateEmbedding(item?.values, 'Gemini', cleanModel);
        return l2Normalize(vector);
      });
    } catch (err) {
      lastErr = err;
      const retryable = err.status === 429 || err.status === 503 || err.status === 500;
      if (retryable && attempt < maxAttempts) {
        const backoffMs = Math.min(2000 * Math.pow(2, attempt - 1), 30000);
        await sleep(backoffMs);
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function embedBatchWithOllama(texts) {
  const { baseUrl, embedModel } = runtimeConfig.ollama;
  try {
    const data = await fetchJson(
      `${baseUrl}/api/embed`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: embedModel,
          input: texts,
        }),
      },
      120000,
      'Ollama Batch Embedding'
    );
    if (Array.isArray(data?.embeddings) && data.embeddings.length === texts.length) {
      return data.embeddings.map((vec) => validateEmbedding(vec, 'Ollama', embedModel));
    }
  } catch (err) {
    if (err.status !== 404) throw err;
  }

  const results = [];
  for (const text of texts) {
    results.push(await embedWithOllama(text));
  }
  return results;
}

async function embedBatchWithOpenAI(texts) {
  const { apiKey, baseUrl, embedModel } = runtimeConfig.openai;
  if (!apiKey) {
    throw new Error('OpenAI API anahtarı (OPENAI_API_KEY) tanımlı değil. AI Ayarları menüsünden ekleyin.');
  }

  const maxAttempts = 4;
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const data = await fetchJson(
        `${baseUrl}/embeddings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: embedModel,
            input: texts,
            dimensions: EXPECTED_EMBEDDING_DIM,
          }),
        },
        60000,
        'OpenAI Batch Embedding'
      );

      const items = Array.isArray(data?.data) ? [...data.data].sort((a, b) => a.index - b.index) : [];
      if (items.length !== texts.length) {
        throw new Error(`OpenAI batch embedding beklenen sayıda (${texts.length}) vektör döndürmedi.`);
      }
      return items.map((item) => validateEmbedding(item?.embedding, 'OpenAI', embedModel));
    } catch (err) {
      lastErr = err;
      const retryable = err.status === 429 || err.status === 503 || err.status === 500;
      if (retryable && attempt < maxAttempts) {
        await sleep(Math.min(2000 * Math.pow(2, attempt - 1), 20000));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

/**
 * Birden fazla metin için paketler halinde (maks 50) hızlı toplu embedding üretir.
 */
async function generateEmbeddingsBatch(texts, { taskType = 'RETRIEVAL_DOCUMENT', batchSize = 50, onProgress } = {}) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  const cleanedTexts = texts.map((t) => {
    const s = String(t || '').trim();
    if (!s) throw new Error('Toplu embedding içinde boş metin gönderilemez.');
    return s;
  });

  const chunkSize = Math.min(Math.max(Number(batchSize) || 50, 1), 50);
  const allVectors = [];

  for (let offset = 0; offset < cleanedTexts.length; offset += chunkSize) {
    const chunk = cleanedTexts.slice(offset, offset + chunkSize);
    let chunkVectors;

    switch (runtimeConfig.provider) {
      case 'gemini':
        chunkVectors = await embedBatchWithGemini(chunk, { taskType });
        break;
      case 'ollama':
        chunkVectors = await embedBatchWithOllama(chunk);
        break;
      case 'openai':
        chunkVectors = await embedBatchWithOpenAI(chunk);
        break;
      default:
        throw new Error(`Desteklenmeyen AI sağlayıcı: ${runtimeConfig.provider}`);
    }

    allVectors.push(...chunkVectors);
    if (typeof onProgress === 'function') {
      onProgress(allVectors.length, cleanedTexts.length);
    }

    if (offset + chunkSize < cleanedTexts.length && runtimeConfig.provider !== 'ollama') {
      await sleep(200);
    }
  }

  return allVectors;
}

// ============================================================
// LLM METİN / JSON ÜRETİMİ
// ============================================================

async function chatWithOllama({ systemPrompt, userPrompt, history = [], jsonMode = false }) {
  const { baseUrl, llmModel } = runtimeConfig.ollama;

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  for (const turn of history) {
    if (turn?.role && turn?.content) {
      messages.push({ role: turn.role, content: String(turn.content) });
    }
  }
  messages.push({ role: 'user', content: userPrompt });

  const body = {
    model: llmModel,
    messages,
    stream: false,
    // CPU performans optimizasyonu: modeli 15 dk bellekte tut, bağlamı ve çıktı uzunluğunu sınırla
    keep_alive: '15m',
    options: {
      temperature: jsonMode ? 0.0 : 0.2,
      num_ctx: 2048,
      num_predict: 350,
    },
  };

  if (jsonMode) {
    body.format = 'json';
  }

  const data = await fetchJson(
    `${baseUrl}/api/chat`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    180000,
    'Ollama LLM'
  );

  const content = data?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('Ollama boş yanıt döndürdü.');
  }
  return content.trim();
}

function extractGeminiInteractionText(data) {
  // Güncel Interactions API şeması: steps -> type: "model_output" -> content -> type: "text"
  if (Array.isArray(data?.steps)) {
    const parts = [];
    for (const step of data.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item?.type === 'text' && typeof item.text === 'string') {
            parts.push(item.text);
          }
        }
      }
    }
    if (parts.length > 0) {
      return parts.join('').trim();
    }
  }

  // Olası eski revizyon uyumluluğu
  if (Array.isArray(data?.outputs)) {
    const parts = data.outputs
      .filter((o) => o?.type === 'text' && typeof o.text === 'string')
      .map((o) => o.text);
    if (parts.length > 0) {
      return parts.join('').trim();
    }
  }

  return '';
}

async function chatWithGemini({ systemPrompt, userPrompt, history = [], jsonMode = false, jsonSchema = null }) {
  const { apiKey, llmModel } = runtimeConfig.gemini;
  if (!apiKey) {
    throw new Error('Gemini API anahtarı (GEMINI_API_KEY) tanımlı değil. AI Ayarları menüsünden ekleyin.');
  }

  let inputPayload = userPrompt;
  if (Array.isArray(history) && history.length > 0) {
    const transcript = history
      .filter((t) => t?.role && t?.content)
      .slice(-6)
      .map((t) => `${t.role === 'user' ? 'Kullanıcı' : 'Asistan'}: ${t.content}`)
      .join('\n');
    inputPayload = `Önceki Sohbet Bağlamı:\n${transcript}\n\nGüncel İstek:\n${userPrompt}`;
  }

  const body = {
    model: llmModel,
    input: inputPayload,
    store: false,
  };

  if (systemPrompt) {
    body.system_instruction = systemPrompt;
  }

  if (jsonMode) {
    body.response_format = {
      type: 'text',
      mime_type: 'application/json',
      ...(jsonSchema ? { schema: jsonSchema } : {}),
    };
  }

  const timeoutMs = IS_SERVERLESS ? 14000 : 60000;
  let data;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      data = await fetchJson(
        'https://generativelanguage.googleapis.com/v1/interactions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(body),
        },
        timeoutMs,
        'Gemini Interactions LLM'
      );
      break;
    } catch (err) {
      if (attempt < 2 && isTransientAiError(err)) {
        await sleep(TRANSIENT_RETRY_DELAY_MS);
        continue;
      }
      throw err;
    }
  }

  const text = extractGeminiInteractionText(data);
  if (!text) {
    throw new Error('Gemini API yanıtından metin çıkarılamadı.');
  }
  return text;
}

async function chatWithOpenAI({ systemPrompt, userPrompt, history = [], jsonMode = false }) {
  const { apiKey, baseUrl, llmModel } = runtimeConfig.openai;
  if (!apiKey) {
    throw new Error('OpenAI API anahtarı (OPENAI_API_KEY) tanımlı değil. AI Ayarları menüsünden ekleyin.');
  }

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  for (const turn of history) {
    if (turn?.role && turn?.content) {
      messages.push({ role: turn.role, content: String(turn.content) });
    }
  }
  messages.push({ role: 'user', content: userPrompt });

  const body = {
    model: llmModel,
    messages,
    temperature: jsonMode ? 0.0 : 0.2,
  };

  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const data = await fetchJson(
    `${baseUrl}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    },
    60000,
    'OpenAI Uyumlu LLM'
  );

  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('OpenAI uyumlu API boş yanıt döndürdü.');
  }
  return content.trim();
}

async function generateChat(options) {
  switch (runtimeConfig.provider) {
    case 'ollama':
      return chatWithOllama(options);
    case 'gemini':
      return chatWithGemini(options);
    case 'openai':
      return chatWithOpenAI(options);
    default:
      throw new Error(`Desteklenmeyen AI sağlayıcı: ${runtimeConfig.provider}`);
  }
}

/**
 * Aktif sağlayıcı ile gerçek embedding + LLM bağlantı testi yapar.
 */
async function testConnection() {
  const startedAt = Date.now();
  const active = getActiveModels();

  const embedding = await generateEmbedding('bağlantı testi zeytinyağı', { taskType: 'RETRIEVAL_QUERY' });
  const reply = await generateChat({
    systemPrompt: 'Sadece tek kelime ile "OK" yanıtı ver.',
    userPrompt: 'Durum kontrolü',
    jsonMode: false,
  });

  return {
    ok: true,
    ...active,
    embeddingDimension: embedding.length,
    llmSampleReply: reply.slice(0, 60),
    latencyMs: Date.now() - startedAt,
  };
}

module.exports = {
  EXPECTED_EMBEDDING_DIM,
  isTransientAiError,
  classifyAiError,
  getConfig,
  getPublicConfig,
  getActiveModels,
  updateConfig,
  buildProductEmbeddingText,
  generateEmbedding,
  generateEmbeddingsBatch,
  generateChat,
  testConnection,
};
