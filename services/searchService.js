'use strict';

const { pool, toPgVector } = require('../db/pool');
const { getOriginEn, translateProductToEnglish } = require('../db/englishCatalog');
const { inferCategoryKey } = require('../db/seedData');
const aiProvider = require('./aiProvider');

const ORIGIN_ALIASES = {
  // Turkey
  turk: 'Türkiye',
  'turk mali': 'Türkiye',
  turkiye: 'Türkiye',
  turkey: 'Türkiye',
  turkish: 'Türkiye',
  tr: 'Türkiye',
  yerli: 'Türkiye',
  // Greece
  yunan: 'Yunanistan',
  'yunan mali': 'Yunanistan',
  yunanistan: 'Yunanistan',
  greece: 'Yunanistan',
  greek: 'Yunanistan',
  gr: 'Yunanistan',
  // Italy
  italyan: 'İtalya',
  'italyan mali': 'İtalya',
  italya: 'İtalya',
  italy: 'İtalya',
  italian: 'İtalya',
  it: 'İtalya',
  // Germany
  alman: 'Almanya',
  'alman mali': 'Almanya',
  almanya: 'Almanya',
  germany: 'Almanya',
  german: 'Almanya',
  de: 'Almanya',
  // Spain
  ispanyol: 'İspanya',
  'ispanyol mali': 'İspanya',
  ispanya: 'İspanya',
  spain: 'İspanya',
  spanish: 'İspanya',
  es: 'İspanya',
  // Belgium
  belcika: 'Belçika',
  belcikali: 'Belçika',
  belgium: 'Belçika',
  belgian: 'Belçika',
  be: 'Belçika',
  // France
  fransiz: 'Fransa',
  fransa: 'Fransa',
  france: 'Fransa',
  french: 'Fransa',
  fr: 'Fransa',
  // Japan
  japon: 'Japonya',
  'japon mali': 'Japonya',
  japonya: 'Japonya',
  japan: 'Japonya',
  japanese: 'Japonya',
  jp: 'Japonya',
  // Netherlands
  hollanda: 'Hollanda',
  'hollanda mali': 'Hollanda',
  hollandali: 'Hollanda',
  netherlands: 'Hollanda',
  'the netherlands': 'Hollanda',
  holland: 'Hollanda',
  dutch: 'Hollanda',
  nl: 'Hollanda',
  // United Kingdom
  ingiltere: 'İngiltere',
  ingiliz: 'İngiltere',
  'ingiliz mali': 'İngiltere',
  england: 'İngiltere',
  english: 'İngiltere',
  british: 'İngiltere',
  'united kingdom': 'İngiltere',
  uk: 'İngiltere',
  gb: 'İngiltere',
  // Switzerland
  isvicre: 'İsviçre',
  switzerland: 'İsviçre',
  swiss: 'İsviçre',
  ch: 'İsviçre',
};

const INGREDIENT_SYNONYMS = {
  palm: ['palm', 'palmiye'],
  'palm yagi': ['palm', 'palmiye'],
  'palmiye yagi': ['palm', 'palmiye'],
  'palm oil': ['palm', 'palmiye'],
  gluten: ['gluten', 'bugday', 'wheat', 'arpa', 'barley', 'cavdar', 'rye'],
  bugday: ['bugday', 'wheat', 'gluten'],
  wheat: ['bugday', 'wheat', 'gluten'],
  seker: ['seker', 'sugar', 'glikoz', 'glucose', 'fruktoz', 'fructose'],
  sugar: ['seker', 'sugar', 'glikoz', 'glucose', 'fruktoz', 'fructose'],
  glikoz: ['glikoz', 'glucose'],
  glucose: ['glikoz', 'glucose'],
  sut: ['sut', 'milk', 'peynir', 'cheese', 'laktoz', 'lactose', 'whey'],
  milk: ['sut', 'milk', 'peynir', 'cheese', 'laktoz', 'lactose', 'whey'],
  dairy: ['sut', 'milk', 'peynir', 'cheese', 'laktoz', 'lactose', 'tereyagi', 'butter', 'whey'],
  lactose: ['sut', 'milk', 'peynir', 'cheese', 'laktoz', 'lactose', 'whey'],
  soya: ['soya', 'soy'],
  soy: ['soya', 'soy'],
  findik: ['findik', 'hazelnut'],
  hazelnut: ['findik', 'hazelnut'],
  hazelnuts: ['findik', 'hazelnut'],
  'yer fistigi': ['yer fistigi', 'peanut'],
  peanut: ['yer fistigi', 'peanut'],
  peanuts: ['yer fistigi', 'peanut'],
  'antep fistigi': ['antep fistigi', 'pistachio'],
  pistachio: ['antep fistigi', 'pistachio'],
  pistachios: ['antep fistigi', 'pistachio'],
  badem: ['badem', 'almond'],
  almond: ['badem', 'almond'],
  almonds: ['badem', 'almond'],
  ceviz: ['ceviz', 'walnut'],
  walnut: ['ceviz', 'walnut'],
  walnuts: ['ceviz', 'walnut'],
  bal: ['bal', 'honey'],
  honey: ['bal', 'honey'],
  zeytinyagi: ['zeytinyagi', 'olive oil'],
  'olive oil': ['zeytinyagi', 'olive oil'],
  zeytin: ['zeytin', 'olive'],
  olive: ['zeytin', 'olive'],
  olives: ['zeytin', 'olive'],
  kakao: ['kakao', 'cocoa', 'cacao'],
  cocoa: ['kakao', 'cocoa', 'cacao'],
  cacao: ['kakao', 'cocoa', 'cacao'],
  yulaf: ['yulaf', 'oat'],
  oat: ['yulaf', 'oat'],
  oats: ['yulaf', 'oat'],
  hurma: ['hurma', 'date'],
  date: ['hurma', 'date'],
  dates: ['hurma', 'date'],
  incir: ['incir', 'fig'],
  fig: ['incir', 'fig'],
  figs: ['incir', 'fig'],
  kayisi: ['kayisi', 'apricot'],
  apricot: ['kayisi', 'apricot'],
  apricots: ['kayisi', 'apricot'],
  susam: ['susam', 'sesame'],
  sesame: ['susam', 'sesame'],
  tahin: ['tahin', 'tahini'],
  tahini: ['tahin', 'tahini'],
  tarcin: ['tarcin', 'cinnamon'],
  cinnamon: ['tarcin', 'cinnamon'],
  'hindistan cevizi': ['hindistan cevizi', 'coconut'],
  coconut: ['hindistan cevizi', 'coconut'],
  karabugday: ['karabugday', 'buckwheat'],
  buckwheat: ['karabugday', 'buckwheat'],
  nohut: ['nohut', 'chickpea'],
  chickpea: ['nohut', 'chickpea'],
  chickpeas: ['nohut', 'chickpea'],
  mercimek: ['mercimek', 'lentil'],
  lentil: ['mercimek', 'lentil'],
  lentils: ['mercimek', 'lentil'],
  kinoa: ['kinoa', 'quinoa'],
  quinoa: ['kinoa', 'quinoa'],
  kahve: ['kahve', 'coffee'],
  coffee: ['kahve', 'coffee'],
  cay: ['cay', 'tea'],
  tea: ['cay', 'tea'],
  nar: ['nar', 'pomegranate'],
  pomegranate: ['nar', 'pomegranate'],
  propolis: ['propolis'],
  ari: ['ari', 'bee', 'propolis', 'polen', 'pollen'],
  bee: ['ari', 'bee', 'propolis', 'polen', 'pollen'],
};

function normalizeLang(lang) {
  return String(lang || '').toLowerCase().trim() === 'tr' ? 'tr' : 'en';
}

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
 * Veritabanı satırını aktif dile (en|tr) göre yerelleştirir; kanonik DB değerlerini korur.
 * Henüz İngilizce göçü çalıştırılmamış satırlarda deterministik fallback kullanır.
 */
function localizeProduct(row, lang = 'en') {
  if (!row) return null;
  const activeLang = normalizeLang(lang);
  const hasStoredEn =
    Boolean(row.name_en && String(row.name_en).trim()) &&
    Array.isArray(row.ingredients_en) &&
    row.ingredients_en.length > 0;

  let enFields;
  if (hasStoredEn) {
    enFields = {
      name_en: row.name_en,
      category_en: row.category_en || 'Gourmet Pantry',
      origin_country_en: row.origin_country_en || getOriginEn(row.origin),
      ingredients_en: row.ingredients_en,
      description_en: row.description_en || row.description || '',
    };
  } else {
    const inferredCat = inferCategoryKey(`${row.name || ''} ${row.description || ''}`);
    const fallbackEn = translateProductToEnglish(row, inferredCat);
    enFields = {
      name_en: row.name_en && String(row.name_en).trim() ? row.name_en : fallbackEn.name_en,
      category_en: row.category_en || fallbackEn.category_en,
      origin_country_en: row.origin_country_en || fallbackEn.origin_country_en,
      ingredients_en:
        Array.isArray(row.ingredients_en) && row.ingredients_en.length > 0
          ? row.ingredients_en
          : fallbackEn.ingredients_en,
      description_en:
        row.description_en && String(row.description_en).trim()
          ? row.description_en
          : fallbackEn.description_en,
    };
  }

  const nameTr = row.name;
  const originTr = row.origin;
  const ingredientsTr = Array.isArray(row.ingredients) ? row.ingredients : [];
  const descriptionTr = row.description || '';

  return {
    ...row,
    ...enFields,
    name_tr: nameTr,
    origin_tr: originTr,
    origin_value: originTr,
    ingredients_tr: ingredientsTr,
    description_tr: descriptionTr,
    // Aktif dilde görüntülenecek birincil alanlar
    name: activeLang === 'en' ? enFields.name_en : nameTr,
    origin: activeLang === 'en' ? enFields.origin_country_en : originTr,
    ingredients: activeLang === 'en' ? enFields.ingredients_en : ingredientsTr,
    description: activeLang === 'en' ? enFields.description_en : descriptionTr,
    category: enFields.category_en,
  };
}

/**
 * Parametreli (SQL Injection'a kapalı) Çift Dilli (TR + EN) Hibrit Arama SQL sorgusunu inşa eder.
 * Test edilebilirlik için saf fonksiyon olarak ayrılmıştır.
 */
function buildHybridSearchSql(filters = {}, queryVectorSql = null) {
  const params = [];
  const addParam = (val) => {
    params.push(val);
    return `$${params.length}`;
  };

  const whereClauses = [];

  // 1. Menşei / Ülke filtresi (tekil veya çoklu — hem TR hem EN eşleşir)
  const origins = normalizeStringList(filters.origin)
    .map(normalizeOrigin)
    .filter(Boolean);
  if (origins.length > 0) {
    const foldedOrigins = [
      ...new Set(
        origins.flatMap((o) => [foldTurkish(o), foldTurkish(getOriginEn(o))]).filter(Boolean)
      ),
    ];
    const p = addParam(foldedOrigins);
    whereClauses.push(
      `(${sqlFold('p.origin')} = ANY(${p}::text[]) OR ${sqlFold("COALESCE(p.origin_country_en, '')")} = ANY(${p}::text[]))`
    );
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

  // 9. İçermesi gereken malzemeler (pozitif filtre — hem TR hem EN sütunlarında aranır)
  const includeIngredients = normalizeStringList(filters.include_ingredients);
  for (const term of includeIngredients) {
    const expanded = expandIngredientTerms(term).map((t) => `%${t}%`);
    if (expanded.length > 0) {
      const p = addParam(expanded);
      whereClauses.push(
        `(EXISTS (SELECT 1 FROM unnest(p.ingredients || COALESCE(p.ingredients_en, '{}')) AS ing WHERE ${sqlFold('ing')} ILIKE ANY(${p}::text[]))
          OR ${sqlFold("COALESCE(p.name, '') || ' ' || COALESCE(p.name_en, '')")} ILIKE ANY(${p}::text[])
          OR ${sqlFold("COALESCE(p.description, '') || ' ' || COALESCE(p.description_en, '')")} ILIKE ANY(${p}::text[]))`
      );
    }
  }

  // 10. İçermeyen malzemeler (negatif filtre — hem TR hem EN ingredients dizilerinde kontrol edilir)
  const excludeIngredients = normalizeStringList(filters.exclude_ingredients);
  for (const term of excludeIngredients) {
    const expanded = expandIngredientTerms(term).map((t) => `%${t}%`);
    if (expanded.length > 0) {
      const p = addParam(expanded);
      whereClauses.push(
        `NOT EXISTS (SELECT 1 FROM unnest(p.ingredients || COALESCE(p.ingredients_en, '{}')) AS ing WHERE ${sqlFold('ing')} LIKE ANY(${p}::text[]))`
      );
    }
  }

  // 11. Hibrit Metin (TR + EN) + Vektör Skorlaması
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

    const nameBothFold = sqlFold(`COALESCE(p.name, '') || ' ' || COALESCE(p.name_en, '')`);
    const originBothFold = sqlFold(`COALESCE(p.origin, '') || ' ' || COALESCE(p.origin_country_en, '')`);
    const categoryFold = sqlFold(`COALESCE(p.category_en, '')`);
    const descBothFold = sqlFold(`COALESCE(p.description, '') || ' ' || COALESCE(p.description_en, '')`);
    const ingBothFold = sqlFold(
      `COALESCE(array_to_string(p.ingredients, ' '), '') || ' ' || COALESCE(array_to_string(p.ingredients_en, ' '), '')`
    );

    const combinedFoldExpr = sqlFold(
      `COALESCE(p.name, '') || ' ' || COALESCE(p.name_en, '') || ' ' || COALESCE(p.category_en, '') || ' ' || COALESCE(p.brand, '') || ' ' || COALESCE(p.manufacturer, '') || ' ' || COALESCE(p.origin, '') || ' ' || COALESCE(p.origin_country_en, '') || ' ' || COALESCE(p.description, '') || ' ' || COALESCE(p.description_en, '') || ' ' || COALESCE(array_to_string(p.ingredients, ' '), '') || ' ' || COALESCE(array_to_string(p.ingredients_en, ' '), '') || ' ' || COALESCE(p.barcode, '')`
    );

    const ftsTrExpr = `LEAST(1.0, COALESCE(ts_rank_cd(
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

    const ftsEnExpr = `LEAST(1.0, COALESCE(ts_rank_cd(
      to_tsvector('english',
        COALESCE(p.name_en, '') || ' ' ||
        COALESCE(p.category_en, '') || ' ' ||
        COALESCE(p.brand, '') || ' ' ||
        COALESCE(p.manufacturer, '') || ' ' ||
        COALESCE(p.origin_country_en, '') || ' ' ||
        COALESCE(p.description_en, '') || ' ' ||
        COALESCE(array_to_string(p.ingredients_en, ' '), '')
      ),
      websearch_to_tsquery('english', ${qRawParam})
    ), 0.0) * 2.5)`;

    const ftsExpr = `GREATEST(${ftsTrExpr}, ${ftsEnExpr})`;

    const directLikeExpr = `CASE
      WHEN p.barcode = ${qRawParam} THEN 1.0
      WHEN p.barcode LIKE ${addParam(`${queryText.replace(/[^0-9]/g, '') || '__NO_BARCODE__'}%`)} AND length(${addParam(queryText.replace(/[^0-9]/g, ''))}) >= 3 THEN 0.95
      WHEN ${nameBothFold} ${qMatchOp} ${qMatchParam} THEN 0.90
      WHEN ${sqlFold('p.brand')} ${qMatchOp} ${qMatchParam} OR ${sqlFold('p.manufacturer')} ${qMatchOp} ${qMatchParam} THEN 0.80
      WHEN ${categoryFold} ${qMatchOp} ${qMatchParam} THEN 0.78
      WHEN ${ingBothFold} ${qMatchOp} ${qMatchParam} THEN 0.72
      WHEN ${originBothFold} ${qMatchOp} ${qMatchParam} THEN 0.65
      WHEN ${descBothFold} ${qMatchOp} ${qMatchParam} THEN 0.55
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
      // - keyword_score > 0 ise: 0.40 * keyword_score + 0.60 * vector_score
      // - keyword_score = 0 ise (saf anlamsal arama): doğrudan vector_score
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
  // - Saf anlamsal aramada (keyword_score = 0): mutlak 0.65 alt eşiği ve göreli 0.06 kesme
  // - Hibrit aramada (keyword_score > 0): kesin eşleşme (keyword_score >= 0.55) yoksa hybrid_score < 0.40 ele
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
        p.name_en,
        p.category_en,
        p.brand,
        p.manufacturer,
        p.origin,
        p.origin_country_en,
        p.barcode,
        p.price::float8 AS price,
        p.weight_grams,
        p.order_count,
        p.ingredients,
        p.ingredients_en,
        p.description,
        p.description_en,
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
  const lang = normalizeLang(filters.lang);
  const queryText = String(filters.q || filters.semantic_query || '').trim();
  let queryVectorSql = null;
  let searchMode = queryText ? 'hybrid' : 'sql_filter';
  let embeddingWarning = null;

  if (queryText) {
    try {
      const vec = await aiProvider.generateEmbedding(queryText, { taskType: 'RETRIEVAL_QUERY' });
      queryVectorSql = toPgVector(vec);
    } catch (err) {
      // Asla sahte vektör üretme: kullanıcı dostu uyarı üretip PostgreSQL FTS/ILIKE ile devam et
      searchMode = 'lexical_fallback';
      embeddingWarning = aiProvider.classifyAiError(err, lang).userMessage;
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

  const includeList = normalizeStringList(filters.include_ingredients);
  if (result.rows.length === 0 && includeList.length > 0 && filters.allowIngredientFallback) {
    relaxedIncludeIngredients.push(...includeList);
    ({ result, relevanceFallbackApplied } = await runQuery({ ...filters, include_ingredients: [] }));
    ingredientFallbackApplied = true;
  }

  const products = result.rows.map(({ total_count, ...row }) => localizeProduct(row, lang));
  let total = relevanceFallbackApplied
    ? products.length
    : result.rows.length > 0
      ? result.rows[0].total_count
      : 0;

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
    lang,
    searchMode,
    embeddingWarning,
    ingredientFallbackApplied,
    relaxedIncludeIngredients,
    relevanceFallbackApplied,
  };
}

/**
 * Sol filtre paneli için PostgreSQL'den canlı faset verilerini (EN/TR etiketli) toplar.
 */
async function getCatalogFacets(lang = 'en') {
  const activeLang = normalizeLang(lang);
  const [originsRes, brandsRes, rangeRes, ingredientsRes] = await Promise.all([
    pool.query(`
      SELECT origin, MAX(origin_country_en) AS origin_country_en, COUNT(*)::int AS count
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
    pool.query(
      activeLang === 'en'
        ? `
          SELECT ing AS ingredient, COUNT(*)::int AS count
          FROM products,
               unnest(CASE WHEN cardinality(ingredients_en) > 0 THEN ingredients_en ELSE ingredients END) AS ing
          GROUP BY ing
          ORDER BY count DESC, ing ASC
          LIMIT 16
        `
        : `
          SELECT ing AS ingredient, COUNT(*)::int AS count
          FROM products, unnest(ingredients) AS ing
          GROUP BY ing
          ORDER BY count DESC, ing ASC
          LIMIT 16
        `
    ),
  ]);

  const origins = originsRes.rows.map((row) => ({
    origin: row.origin,
    value: row.origin,
    label: activeLang === 'en' ? (row.origin_country_en || getOriginEn(row.origin)) : row.origin,
    count: row.count,
  }));

  return {
    lang: activeLang,
    origins,
    brands: brandsRes.rows,
    ranges: rangeRes.rows[0],
    topIngredients: ingredientsRes.rows,
  };
}

async function getProductById(id, lang = 'en') {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;

  const res = await pool.query(
    `SELECT id, name, name_en, category_en, brand, manufacturer, origin, origin_country_en,
            barcode, price::float8 AS price, weight_grams, order_count,
            ingredients, ingredients_en, description, description_en, image_url, created_at,
            (embedding IS NOT NULL) AS has_embedding
     FROM products
     WHERE id = $1`,
    [numId]
  );
  return localizeProduct(res.rows[0] || null, lang);
}

/**
 * Yeni ürün ekler (EN ve TR modlarını eksiksiz destekler) ve 768-D vektörünü kaydeder.
 */
async function createProduct(payload, lang = 'en') {
  const activeLang = normalizeLang(lang);
  const isTr = activeLang === 'tr';

  const rawName = String(payload.name || payload.name_en || '').trim();
  const brand = String(payload.brand || '').trim();
  const manufacturer = String(payload.manufacturer || '').trim();
  const origin = normalizeOrigin(payload.origin || payload.origin_country_en) || '';
  const barcode = String(payload.barcode || '').replace(/[^0-9]/g, '');
  const price = parseOptionalNumber(payload.price);
  const weightGrams = parseOptionalNumber(payload.weight_grams);
  const orderCount = parseOptionalNumber(payload.order_count) ?? 0;
  const rawIngredients = normalizeStringList(payload.ingredients || payload.ingredients_en);
  const rawDescription = String(payload.description || payload.description_en || '').trim();
  const imageUrl =
    typeof payload.image_url === 'string' && payload.image_url.trim()
      ? payload.image_url.trim()
      : null;

  if (!rawName || !brand || !manufacturer || !origin) {
    throw new Error(
      isTr
        ? 'Ürün adı, marka, üretici firma ve menşei alanları zorunludur.'
        : 'Product name, brand, manufacturer, and origin are required.'
    );
  }
  if (!/^\d{13}$/.test(barcode)) {
    throw new Error(
      isTr
        ? 'Barkod numarası tam olarak 13 haneli rakam olmalıdır.'
        : 'Barcode must be exactly 13 digits.'
    );
  }
  if (price === null || price < 0) {
    throw new Error(isTr ? 'Geçerli bir fiyat (TL) giriniz.' : 'Please enter a valid price (TL).');
  }
  if (weightGrams === null || weightGrams <= 0) {
    throw new Error(
      isTr ? 'Geçerli bir ağırlık (gram) giriniz.' : 'Please enter a valid weight in grams.'
    );
  }
  if (orderCount < 0) {
    throw new Error(isTr ? 'Sipariş adedi negatif olamaz.' : 'Order count cannot be negative.');
  }

  // Boş bırakılan dil sütunlarını otomatik doldur
  const inferredCat = inferCategoryKey(`${rawName} ${rawDescription}`);
  const translatedEn = translateProductToEnglish(
    {
      name: rawName,
      origin,
      ingredients: rawIngredients,
      description: rawDescription,
      barcode,
    },
    inferredCat
  );

  const nameTr = String(payload.name || rawName).trim();
  const nameEn =
    typeof payload.name_en === 'string' && payload.name_en.trim()
      ? payload.name_en.trim()
      : activeLang === 'en'
        ? rawName
        : translatedEn.name_en;

  const originCountryEn =
    typeof payload.origin_country_en === 'string' && payload.origin_country_en.trim()
      ? payload.origin_country_en.trim()
      : getOriginEn(origin);

  const categoryEn =
    typeof payload.category_en === 'string' && payload.category_en.trim()
      ? payload.category_en.trim()
      : translatedEn.category_en;

  const ingredientsTr = rawIngredients;
  const ingredientsEn =
    Array.isArray(payload.ingredients_en) && payload.ingredients_en.length > 0
      ? normalizeStringList(payload.ingredients_en)
      : activeLang === 'en'
        ? rawIngredients
        : translatedEn.ingredients_en;

  const descriptionTr = rawDescription;
  const descriptionEn =
    typeof payload.description_en === 'string' && payload.description_en.trim()
      ? payload.description_en.trim()
      : activeLang === 'en'
        ? rawDescription
        : translatedEn.description_en;

  let embeddingSql = null;
  let embeddingWarning = null;
  try {
    const embedText = aiProvider.buildProductEmbeddingText({
      name: nameTr,
      brand,
      manufacturer,
      origin,
      ingredients: ingredientsTr,
      description: descriptionTr,
    });
    const vector = await aiProvider.generateEmbedding(embedText, { taskType: 'RETRIEVAL_DOCUMENT' });
    embeddingSql = toPgVector(vector);
  } catch (err) {
    const friendly = aiProvider.classifyAiError(err, activeLang).userMessage;
    embeddingWarning = isTr
      ? `Ürün veritabanına kaydedildi ancak embedding oluşturulamadı: ${friendly}`
      : `Product was saved to the database, but embedding generation failed: ${friendly}`;
  }

  try {
    const res = await pool.query(
      `INSERT INTO products
         (name, name_en, category_en, brand, manufacturer, origin, origin_country_en, barcode, price, weight_grams, order_count, ingredients, ingredients_en, description, description_en, image_url, created_at, embedding)
       VALUES
         ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::text[], $13::text[], $14, $15, $16, NOW(), $17::vector)
       RETURNING id, name, name_en, category_en, brand, manufacturer, origin, origin_country_en,
                 barcode, price::float8 AS price, weight_grams, order_count,
                 ingredients, ingredients_en, description, description_en, image_url, created_at,
                 (embedding IS NOT NULL) AS has_embedding`,
      [
        nameTr,
        nameEn,
        categoryEn,
        brand,
        manufacturer,
        origin,
        originCountryEn,
        barcode,
        price,
        Math.round(weightGrams),
        Math.round(orderCount),
        ingredientsTr,
        ingredientsEn,
        descriptionTr,
        descriptionEn,
        imageUrl,
        embeddingSql,
      ]
    );

    return {
      product: localizeProduct(res.rows[0], activeLang),
      embeddingWarning,
    };
  } catch (err) {
    if (err.code === '23505') {
      throw new Error(
        isTr
          ? `Bu barkod (${barcode}) zaten başka bir üründe kayıtlı.`
          : `Barcode (${barcode}) is already registered to another product.`
      );
    }
    throw err;
  }
}

module.exports = {
  normalizeLang,
  foldTurkish,
  escapeRegex,
  buildWordStartPattern,
  normalizeOrigin,
  localizeProduct,
  buildHybridSearchSql,
  hybridSearch,
  getCatalogFacets,
  getProductById,
  createProduct,
};
