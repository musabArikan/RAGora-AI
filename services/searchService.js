'use strict';

const { pool, toPgVector } = require('../db/pool');
const aiProvider = require('./aiProvider');

const ORIGIN_ALIASES = {
  turk: 'Türkiye',
  'turk mali': 'Türkiye',
  turkiye: 'Türkiye',
  tr: 'Türkiye',
  yerli: 'Türkiye',
  yunan: 'Yunanistan',
  'yunan mali': 'Yunanistan',
  yunanistan: 'Yunanistan',
  greece: 'Yunanistan',
  gr: 'Yunanistan',
  italyan: 'İtalya',
  'italyan mali': 'İtalya',
  italya: 'İtalya',
  italy: 'İtalya',
  it: 'İtalya',
  alman: 'Almanya',
  'alman mali': 'Almanya',
  almanya: 'Almanya',
  germany: 'Almanya',
  de: 'Almanya',
  ispanyol: 'İspanya',
  'ispanyol mali': 'İspanya',
  ispanya: 'İspanya',
  spain: 'İspanya',
  es: 'İspanya',
  belcika: 'Belçika',
  belcikali: 'Belçika',
  belgium: 'Belçika',
  be: 'Belçika',
  fransiz: 'Fransa',
  fransa: 'Fransa',
  france: 'Fransa',
  fr: 'Fransa',
  japon: 'Japonya',
  'japon mali': 'Japonya',
  japonya: 'Japonya',
  japan: 'Japonya',
  jp: 'Japonya',
  hollanda: 'Hollanda',
  'hollanda mali': 'Hollanda',
  hollandali: 'Hollanda',
  netherlands: 'Hollanda',
  dutch: 'Hollanda',
  nl: 'Hollanda',
  ingiltere: 'İngiltere',
  ingiliz: 'İngiltere',
  'ingiliz mali': 'İngiltere',
  england: 'İngiltere',
  uk: 'İngiltere',
  gb: 'İngiltere',
};

const INGREDIENT_SYNONYMS = {
  palm: ['palm', 'palmiye'],
  'palm yagi': ['palm', 'palmiye'],
  'palmiye yagi': ['palm', 'palmiye'],
  gluten: ['gluten', 'bugday', 'arpa', 'cavdar'],
  seker: ['seker', 'glikoz', 'fruktoz'],
  sut: ['sut', 'peynir', 'laktoz'],
};

/**
 * Türkçe karakterleri locale bağımsız eşleştirme için ASCII küçük harfe indirger.
 */
function foldTurkish(value) {
  return String(value || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .trim();
}

/**
 * PostgreSQL tarafında Türkçe karakter bağımsız katlama ifadesi.
 * translate() önce uygulanır; böylece en_US.UTF-8 gibi yerellerde lower('İ') kaynaklı
 * birleşik nokta (U+0307) kayması oluşmaz.
 */
function sqlFold(columnExpr) {
  return `lower(translate(${columnExpr}, 'İIıŞşĞğÜüÖöÇç', 'iiissgguuoocc'))`;
}

const TURKISH_WORD_START_BOUNDARY = '(^|[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ])';
const SHORT_TERM_MAX_LEN = 4;

/**
 * PostgreSQL POSIX regex (~*) içinde SQL/regex enjeksiyonunu önlemek için
 * özel karakterleri güvenli şekilde kaçırır.
 */
function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 4 karakter ve daha kısa terimler için Türkçe harflere duyarlı kelime başlangıcı
 * regex deseni üretir (örn. "arı" -> "arı", "arıcılık", "arı poleni" eşleşir;
 * "narı" veya "barı" eşleşmez).
 */
function buildWordStartPattern(term) {
  const folded = foldTurkish(term);
  if (!folded) return null;
  return `${TURKISH_WORD_START_BOUNDARY}${escapeRegex(folded)}`;
}

function normalizeOrigin(origin) {
  const folded = foldTurkish(origin);
  if (!folded) return null;
  return ORIGIN_ALIASES[folded] || String(origin).trim();
}

function normalizeStringList(value) {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : String(value).split(',');
  return raw
    .map((item) => String(item || '').trim())
    .filter(Boolean);
}

function parseOptionalNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function parseOptionalDate(value) {
  if (!value) return null;
  const str = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(str)) return null;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return null;
  return str.slice(0, 10);
}

function expandIngredientTerms(term) {
  const folded = foldTurkish(term);
  if (!folded) return [];
  if (INGREDIENT_SYNONYMS[folded]) {
    return INGREDIENT_SYNONYMS[folded];
  }
  return [folded];
}

function tokenizeQuery(text) {
  const folded = foldTurkish(text);
  const tokens = folded
    .split(/[^a-z0-9]+/i)
    .filter((t) => t.length >= 2);
  return [...new Set(tokens)].slice(0, 8);
}

/**
 * Parametreli (SQL Injection'a kapalı) Hibrit Arama SQL sorgusunu inşa eder.
 * Test edilebilirlik için saf fonksiyon olarak ayrılmıştır.
 */
function buildHybridSearchSql(filters = {}, queryVectorSql = null) {
  const params = [];
  const addParam = (val) => {
    params.push(val);
    return `$${params.length}`;
  };

  const whereClauses = [];

  // 1. Menşei / Ülke filtresi (tekil veya çoklu)
  const origins = normalizeStringList(filters.origin)
    .map(normalizeOrigin)
    .filter(Boolean);
  if (origins.length > 0) {
    const foldedOrigins = origins.map(foldTurkish);
    const p = addParam(foldedOrigins);
    whereClauses.push(`${sqlFold('p.origin')} = ANY(${p}::text[])`);
  }

  // 2. Fiyat aralığı
  const minPrice = parseOptionalNumber(filters.min_price);
  const maxPrice = parseOptionalNumber(filters.max_price);
  if (minPrice !== null) {
    whereClauses.push(`p.price >= ${addParam(minPrice)}`);
  }
  if (maxPrice !== null) {
    whereClauses.push(`p.price <= ${addParam(maxPrice)}`);
  }

  // 3. Sipariş adedi
  const minOrders = parseOptionalNumber(filters.min_orders ?? filters.min_order_count);
  const maxOrders = parseOptionalNumber(filters.max_orders ?? filters.max_order_count);
  if (minOrders !== null) {
    whereClauses.push(`p.order_count >= ${addParam(Math.floor(minOrders))}`);
  }
  if (maxOrders !== null) {
    whereClauses.push(`p.order_count <= ${addParam(Math.floor(maxOrders))}`);
  }

  // 4. Ağırlık (gram)
  const minWeight = parseOptionalNumber(filters.min_weight);
  const maxWeight = parseOptionalNumber(filters.max_weight);
  if (minWeight !== null) {
    whereClauses.push(`p.weight_grams >= ${addParam(Math.floor(minWeight))}`);
  }
  if (maxWeight !== null) {
    whereClauses.push(`p.weight_grams <= ${addParam(Math.floor(maxWeight))}`);
  }

  // 5. Marka
  if (filters.brand && String(filters.brand).trim()) {
    const p = addParam(`%${foldTurkish(filters.brand)}%`);
    whereClauses.push(`${sqlFold('p.brand')} LIKE ${p}`);
  }

  // 6. Üretici firma
  if (filters.manufacturer && String(filters.manufacturer).trim()) {
    const p = addParam(`%${foldTurkish(filters.manufacturer)}%`);
    whereClauses.push(`${sqlFold('p.manufacturer')} LIKE ${p}`);
  }

  // 7. Barkod (13 haneli tam eşleşme veya ön ek eşleşmesi)
  if (filters.barcode && String(filters.barcode).trim()) {
    const digits = String(filters.barcode).replace(/[^0-9]/g, '');
    if (digits.length >= 13) {
      whereClauses.push(`p.barcode = ${addParam(digits.slice(0, 13))}`);
    } else if (digits.length > 0) {
      whereClauses.push(`p.barcode LIKE ${addParam(`${digits}%`)}`);
    }
  }

  // 8. Tarih aralığı
  const dateAfter = parseOptionalDate(filters.date_after);
  const dateBefore = parseOptionalDate(filters.date_before);
  if (dateAfter) {
    whereClauses.push(`p.created_at >= ${addParam(dateAfter)}::timestamp`);
  }
  if (dateBefore) {
    whereClauses.push(`p.created_at <= (${addParam(dateBefore)}::date + INTERVAL '1 day' - INTERVAL '1 second')`);
  }

  // 9. İçermesi gereken malzemeler (pozitif filtre)
  // Yalnızca ingredients[] dizisinde değil; ürün adı (name) ve açıklamasında (description) da
  // Türkçe karakter bağımsız ILIKE eşleşmesi aranır (örn. "süt" -> adında "Sütlü" geçen ürünler elenmez).
  const includeIngredients = normalizeStringList(filters.include_ingredients);
  for (const term of includeIngredients) {
    const expanded = expandIngredientTerms(term).map((t) => `%${t}%`);
    if (expanded.length > 0) {
      const p = addParam(expanded);
      whereClauses.push(
        `(EXISTS (SELECT 1 FROM unnest(p.ingredients) AS ing WHERE ${sqlFold('ing')} ILIKE ANY(${p}::text[]))
          OR ${sqlFold("COALESCE(p.name, '')")} ILIKE ANY(${p}::text[])
          OR ${sqlFold("COALESCE(p.description, '')")} ILIKE ANY(${p}::text[]))`
      );
    }
  }

  // 10. İçermeyen malzemeler (negatif filtre — sadece ingredients[] dizisinde kontrol edilir!)
  const excludeIngredients = normalizeStringList(filters.exclude_ingredients);
  for (const term of excludeIngredients) {
    const expanded = expandIngredientTerms(term).map((t) => `%${t}%`);
    if (expanded.length > 0) {
      const p = addParam(expanded);
      whereClauses.push(
        `NOT EXISTS (SELECT 1 FROM unnest(p.ingredients) AS ing WHERE ${sqlFold('ing')} LIKE ANY(${p}::text[]))`
      );
    }
  }

  // 11. Hibrit Metin + Vektör Skorlaması
  const queryText = String(filters.q || filters.semantic_query || '').trim();
  const hasQuery = queryText.length > 0;

  let keywordScoreSql = '0.0::float8';
  let vectorScoreSql = '0.0::float8';
  let hybridScoreSql = '0.0::float8';

  if (hasQuery) {
    const qRawParam = addParam(queryText);
    const foldedQuery = foldTurkish(queryText);
    const isShortQuery = foldedQuery.length > 0 && foldedQuery.length <= SHORT_TERM_MAX_LEN;
    const qMatchOp = isShortQuery ? '~*' : 'LIKE';
    const qMatchParam = addParam(
      isShortQuery ? buildWordStartPattern(foldedQuery) : `%${foldedQuery}%`
    );
    const tokens = tokenizeQuery(queryText);

    const combinedFoldExpr = sqlFold(
      `COALESCE(p.name, '') || ' ' || COALESCE(p.brand, '') || ' ' || COALESCE(p.manufacturer, '') || ' ' || COALESCE(p.origin, '') || ' ' || COALESCE(p.description, '') || ' ' || COALESCE(array_to_string(p.ingredients, ' '), '') || ' ' || COALESCE(p.barcode, '')`
    );

    const ftsExpr = `LEAST(1.0, COALESCE(ts_rank_cd(
      to_tsvector('turkish',
        COALESCE(p.name, '') || ' ' ||
        COALESCE(p.brand, '') || ' ' ||
        COALESCE(p.manufacturer, '') || ' ' ||
        COALESCE(p.origin, '') || ' ' ||
        COALESCE(p.description, '') || ' ' ||
        COALESCE(array_to_string(p.ingredients, ' '), '')
      ),
      websearch_to_tsquery('turkish', ${qRawParam})
    ), 0.0) * 2.5)`;

    const directLikeExpr = `CASE
      WHEN p.barcode = ${qRawParam} THEN 1.0
      WHEN p.barcode LIKE ${addParam(`${queryText.replace(/[^0-9]/g, '') || '__NO_BARCODE__'}%`)} AND length(${addParam(queryText.replace(/[^0-9]/g, ''))}) >= 3 THEN 0.95
      WHEN ${sqlFold('p.name')} ${qMatchOp} ${qMatchParam} THEN 0.90
      WHEN ${sqlFold('p.brand')} ${qMatchOp} ${qMatchParam} OR ${sqlFold('p.manufacturer')} ${qMatchOp} ${qMatchParam} THEN 0.80
      WHEN ${sqlFold("array_to_string(p.ingredients, ' ')")} ${qMatchOp} ${qMatchParam} THEN 0.72
      WHEN ${sqlFold('p.origin')} ${qMatchOp} ${qMatchParam} THEN 0.65
      WHEN ${sqlFold('p.description')} ${qMatchOp} ${qMatchParam} THEN 0.55
      ELSE 0.0
    END`;

    let tokenCoverageExpr = '0.0';
    if (tokens.length > 0) {
      const tokenChecks = tokens.map((tok) => {
        if (tok.length <= SHORT_TERM_MAX_LEN) {
          const tp = addParam(buildWordStartPattern(tok));
          return `(CASE WHEN ${combinedFoldExpr} ~* ${tp} THEN 1.0 ELSE 0.0 END)`;
        }
        const tp = addParam(`%${tok}%`);
        return `(CASE WHEN ${combinedFoldExpr} LIKE ${tp} THEN 1.0 ELSE 0.0 END)`;
      });
      tokenCoverageExpr = `((${tokenChecks.join(' + ')}) / ${tokens.length}.0) * 0.75`;
    }

    keywordScoreSql = `GREATEST(${ftsExpr}, ${directLikeExpr}, ${tokenCoverageExpr})::float8`;

    if (queryVectorSql) {
      const vecParam = addParam(queryVectorSql);
      vectorScoreSql = `CASE
        WHEN p.embedding IS NOT NULL
        THEN GREATEST(0.0, LEAST(1.0, 1.0 - (p.embedding <=> ${vecParam}::vector)))::float8
        ELSE 0.0::float8
      END`;

      // Adil hibrit skor:
      // - keyword_score > 0 ise: 0.40 * keyword_score + 0.60 * vector_score (tam kelime/barkod eşleşmesine öncelik korunur)
      // - keyword_score = 0 ise (saf anlamsal arama): skoru 0.60 ile ezmeden doğrudan vector_score kullan
      hybridScoreSql = `CASE
        WHEN keyword_score > 0.0 THEN
          GREATEST(
            (0.40 * keyword_score) + (0.60 * vector_score),
            CASE WHEN keyword_score >= 0.85 THEN keyword_score * 0.96 ELSE 0.0 END
          )
        ELSE vector_score
      END`;
    } else {
      hybridScoreSql = 'keyword_score';
    }
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const sortMap = {
    relevance: hasQuery ? 'hybrid_score DESC, order_count DESC, created_at DESC' : 'order_count DESC, created_at DESC',
    popular: 'order_count DESC, created_at DESC',
    price_asc: 'price ASC, order_count DESC',
    price_desc: 'price DESC, order_count DESC',
    newest: 'created_at DESC, id DESC',
    weight_desc: 'weight_grams DESC, price ASC',
  };
  const orderBy = sortMap[filters.sort || filters.sort_by] || sortMap.relevance;

  const page = Math.max(Math.floor(parseOptionalNumber(filters.page) || 1), 1);
  const limit = Math.min(Math.max(Math.floor(parseOptionalNumber(filters.limit) || 24), 1), 60);
  const offset =
    filters.page !== undefined && filters.page !== null && filters.page !== ''
      ? (page - 1) * limit
      : Math.max(Math.floor(parseOptionalNumber(filters.offset) || 0), 0);
  const limitParam = addParam(limit);
  const offsetParam = addParam(offset);

  // Relevance eşiği:
  // - Saf anlamsal aramada (keyword_score = 0): mutlak 0.65 alt eşiği ve göreli kesme
  //   (vector_score >= GREATEST(0.65, top_vector_score - 0.06)) uygula
  // - Hibrit aramada (keyword_score > 0): kesin eşleşme (keyword_score >= 0.55) yoksa hybrid_score < 0.40 olanları ele
  const minHybridScore = parseOptionalNumber(filters.min_hybrid_score) ?? 0.40;
  const minSemanticScore = parseOptionalNumber(filters.min_semantic_score) ?? 0.65;
  const semanticRelativeMargin = parseOptionalNumber(filters.semantic_relative_margin) ?? 0.06;
  let outerWhereSql = '';
  if (hasQuery && filters.enforceRelevance !== false) {
    const hybridParam = addParam(minHybridScore);
    if (queryVectorSql) {
      const semanticParam = addParam(minSemanticScore);
      const marginParam = addParam(semanticRelativeMargin);
      outerWhereSql = `WHERE (keyword_score > 0.0 AND (keyword_score >= 0.55 OR hybrid_score >= ${hybridParam}))
        OR (keyword_score = 0.0 AND vector_score::numeric >= GREATEST(${semanticParam}::numeric, top_vector_score::numeric - ${marginParam}::numeric))`;
    } else {
      outerWhereSql = `WHERE keyword_score >= 0.55 OR hybrid_score >= ${hybridParam}`;
    }
  } else if (hasQuery && filters.requirePositiveScore) {
    outerWhereSql = 'WHERE hybrid_score > 0.0';
  }

  const sql = `
    WITH raw_scores AS (
      SELECT
        p.id,
        p.name,
        p.brand,
        p.manufacturer,
        p.origin,
        p.barcode,
        p.price::float8 AS price,
        p.weight_grams,
        p.order_count,
        p.ingredients,
        p.description,
        p.image_url,
        p.created_at,
        (p.embedding IS NOT NULL) AS has_embedding,
        ROUND((${keywordScoreSql})::numeric, 4)::float8 AS keyword_score,
        ROUND((${vectorScoreSql})::numeric, 4)::float8 AS vector_score
      FROM products p
      ${whereSql}
    ),
    scored AS (
      SELECT
        *,
        ROUND((${hybridScoreSql})::numeric, 4)::float8 AS hybrid_score,
        MAX(vector_score) OVER() AS top_vector_score
      FROM raw_scores
    )
    SELECT
      id,
      name,
      brand,
      manufacturer,
      origin,
      barcode,
      price,
      weight_grams,
      order_count,
      ingredients,
      description,
      image_url,
      created_at,
      has_embedding,
      keyword_score,
      vector_score,
      hybrid_score,
      COUNT(*) OVER()::int AS total_count
    FROM scored
    ${outerWhereSql}
    ORDER BY ${orderBy}
    LIMIT ${limitParam}
    OFFSET ${offsetParam}
  `;

  return {
    sql,
    params,
    hasQuery,
    hasStrictFilters: whereClauses.length > 0,
  };
}

/**
 * Hibrit aramayı PostgreSQL + pgvector üzerinde çalıştırır.
 */
async function hybridSearch(filters = {}) {
  const queryText = String(filters.q || filters.semantic_query || '').trim();
  let queryVectorSql = null;
  let searchMode = queryText ? 'hybrid' : 'sql_filter';
  let embeddingWarning = null;

  if (queryText) {
    try {
      const vec = await aiProvider.generateEmbedding(queryText, { taskType: 'RETRIEVAL_QUERY' });
      queryVectorSql = toPgVector(vec);
    } catch (err) {
      // Asla sahte vektör üretme: gerçek hatayı bildirip PostgreSQL FTS/ILIKE ile devam et
      searchMode = 'lexical_fallback';
      embeddingWarning = err.message;
    }
  }

  const page = Math.max(Math.floor(parseOptionalNumber(filters.page) || 1), 1);
  const requestedLimit = Math.min(Math.max(Math.floor(parseOptionalNumber(filters.limit) || 24), 1), 60);
  const requestedOffset =
    filters.page !== undefined && filters.page !== null && filters.page !== ''
      ? (page - 1) * requestedLimit
      : Math.max(Math.floor(parseOptionalNumber(filters.offset) || 0), 0);

  const runQuery = async (activeFilters) => {
    let built = buildHybridSearchSql(activeFilters, queryVectorSql);
    let result = await pool.query(built.sql, built.params);
    let relevanceFallbackApplied = false;

    // Tüm ürünler alt eşiğin altında kalırsa, kesin SQL filtrelerini koruyarak
    // en yakın 3 sonucu fallback olarak döndür.
    if (
      result.rows.length === 0 &&
      built.hasQuery &&
      activeFilters.enforceRelevance !== false &&
      requestedOffset === 0
    ) {
      const allowZeroScore = Boolean(activeFilters.allowRelaxedRelevance && built.hasStrictFilters);
      built = buildHybridSearchSql(
        {
          ...activeFilters,
          enforceRelevance: false,
          requirePositiveScore: !allowZeroScore,
          sort: 'relevance',
          page: 1,
          limit: Math.min(requestedLimit, 3),
          offset: 0,
        },
        queryVectorSql
      );
      result = await pool.query(built.sql, built.params);
      relevanceFallbackApplied = result.rows.length > 0;
    }
    return { result, relevanceFallbackApplied };
  };

  let { result, relevanceFallbackApplied } = await runQuery(filters);
  let ingredientFallbackApplied = false;
  const relaxedIncludeIngredients = [];

  // Güvenli Fallback: include_ingredients yüzünden 0 sonuç döndüyse, YALNIZCA bu kısıtı kaldırıp
  // diğer tüm kesin filtreleri (exclude_ingredients, origin, fiyat, sipariş, barkod, tarih, marka...)
  // aynen koruyarak hibrit aramayı bir kez daha çalıştır.
  const includeList = normalizeStringList(filters.include_ingredients);
  if (result.rows.length === 0 && includeList.length > 0 && filters.allowIngredientFallback) {
    relaxedIncludeIngredients.push(...includeList);
    ({ result, relevanceFallbackApplied } = await runQuery({ ...filters, include_ingredients: [] }));
    ingredientFallbackApplied = true;
  }

  const products = result.rows.map(({ total_count, ...row }) => row);
  let total = relevanceFallbackApplied
    ? products.length
    : result.rows.length > 0
      ? result.rows[0].total_count
      : 0;

  // İstenen sayfa toplam sayfa sayısını aştıysa (offset >= total), gerçek toplamı koru
  if (total === 0 && requestedOffset > 0) {
    const probeBuilt = buildHybridSearchSql(
      { ...filters, page: 1, limit: 1, offset: 0 },
      queryVectorSql
    );
    const probeRes = await pool.query(probeBuilt.sql, probeBuilt.params);
    if (probeRes.rows.length > 0) {
      total = probeRes.rows[0].total_count;
    }
  }

  const totalPages = Math.max(Math.ceil(total / requestedLimit), 1);

  return {
    products,
    total,
    page,
    limit: requestedLimit,
    totalPages,
    searchMode,
    embeddingWarning,
    ingredientFallbackApplied,
    relaxedIncludeIngredients,
    relevanceFallbackApplied,
  };
}

/**
 * Sol filtre paneli için PostgreSQL'den canlı faset verilerini toplar.
 */
async function getCatalogFacets() {
  const [originsRes, brandsRes, rangeRes, ingredientsRes] = await Promise.all([
    pool.query(`
      SELECT origin, COUNT(*)::int AS count
      FROM products
      GROUP BY origin
      ORDER BY count DESC, origin ASC
    `),
    pool.query(`
      SELECT brand, COUNT(*)::int AS count
      FROM products
      GROUP BY brand
      ORDER BY brand ASC
    `),
    pool.query(`
      SELECT
        COALESCE(MIN(price)::float8, 0) AS min_price,
        COALESCE(MAX(price)::float8, 0) AS max_price,
        COALESCE(MIN(weight_grams), 0) AS min_weight,
        COALESCE(MAX(weight_grams), 0) AS max_weight,
        COALESCE(MAX(order_count), 0) AS max_orders,
        COUNT(*)::int AS total_products
      FROM products
    `),
    pool.query(`
      SELECT ing AS ingredient, COUNT(*)::int AS count
      FROM products, unnest(ingredients) AS ing
      GROUP BY ing
      ORDER BY count DESC, ing ASC
      LIMIT 16
    `),
  ]);

  return {
    origins: originsRes.rows,
    brands: brandsRes.rows,
    ranges: rangeRes.rows[0],
    topIngredients: ingredientsRes.rows,
  };
}

async function getProductById(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;

  const res = await pool.query(
    `SELECT id, name, brand, manufacturer, origin, barcode, price::float8 AS price,
            weight_grams, order_count, ingredients, description, image_url, created_at,
            (embedding IS NOT NULL) AS has_embedding
     FROM products
     WHERE id = $1`,
    [numId]
  );
  return res.rows[0] || null;
}

/**
 * Yeni ürün ekler ve aktif AI sağlayıcıyla gerçek 768 boyutlu vektörünü kaydeder.
 */
async function createProduct(payload) {
  const name = String(payload.name || '').trim();
  const brand = String(payload.brand || '').trim();
  const manufacturer = String(payload.manufacturer || '').trim();
  const origin = normalizeOrigin(payload.origin) || '';
  const barcode = String(payload.barcode || '').replace(/[^0-9]/g, '');
  const price = parseOptionalNumber(payload.price);
  const weightGrams = parseOptionalNumber(payload.weight_grams);
  const orderCount = parseOptionalNumber(payload.order_count) ?? 0;
  const ingredients = normalizeStringList(payload.ingredients);
  const description = String(payload.description || '').trim();
  const imageUrl = typeof payload.image_url === 'string' && payload.image_url.trim()
    ? payload.image_url.trim()
    : null;

  if (!name || !brand || !manufacturer || !origin) {
    throw new Error('Ürün adı, marka, üretici firma ve menşei alanları zorunludur.');
  }
  if (!/^\d{13}$/.test(barcode)) {
    throw new Error('Barkod numarası tam olarak 13 haneli rakam olmalıdır.');
  }
  if (price === null || price < 0) {
    throw new Error('Geçerli bir fiyat (TL) giriniz.');
  }
  if (weightGrams === null || weightGrams <= 0) {
    throw new Error('Geçerli bir ağırlık (gram) giriniz.');
  }
  if (orderCount < 0) {
    throw new Error('Sipariş adedi negatif olamaz.');
  }

  let embeddingSql = null;
  let embeddingWarning = null;
  try {
    const embedText = aiProvider.buildProductEmbeddingText({
      name,
      brand,
      manufacturer,
      origin,
      ingredients,
      description,
    });
    const vector = await aiProvider.generateEmbedding(embedText, { taskType: 'RETRIEVAL_DOCUMENT' });
    embeddingSql = toPgVector(vector);
  } catch (err) {
    embeddingWarning = `Ürün veritabanına kaydedildi ancak embedding oluşturulamadı: ${err.message}`;
  }

  try {
    const res = await pool.query(
      `INSERT INTO products
         (name, brand, manufacturer, origin, barcode, price, weight_grams, order_count, ingredients, description, image_url, created_at, embedding)
       VALUES
         ($1, $2, $3, $4, $5, $6, $7, $8, $9::text[], $10, $11, NOW(), $12::vector)
       RETURNING id, name, brand, manufacturer, origin, barcode, price::float8 AS price,
                 weight_grams, order_count, ingredients, description, image_url, created_at,
                 (embedding IS NOT NULL) AS has_embedding`,
      [
        name,
        brand,
        manufacturer,
        origin,
        barcode,
        price,
        Math.round(weightGrams),
        Math.round(orderCount),
        ingredients,
        description,
        imageUrl,
        embeddingSql,
      ]
    );

    return {
      product: res.rows[0],
      embeddingWarning,
    };
  } catch (err) {
    if (err.code === '23505') {
      throw new Error(`Bu barkod (${barcode}) zaten başka bir üründe kayıtlı.`);
    }
    throw err;
  }
}

module.exports = {
  foldTurkish,
  escapeRegex,
  buildWordStartPattern,
  normalizeOrigin,
  buildHybridSearchSql,
  hybridSearch,
  getCatalogFacets,
  getProductById,
  createProduct,
};
