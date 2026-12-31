'use strict';

const aiProvider = require('./aiProvider');
const searchService = require('./searchService');

const GENERIC_QUERY_STOPWORDS = new Set([
  // Turkish generic fillers
  'urun',
  'urunler',
  'urunleri',
  'urunlerini',
  'gida',
  'hepsi',
  'tumu',
  'listele',
  'goster',
  'getir',
  'bul',
  'neler',
  'nelerdir',
  'hangileri',
  'hangisidir',
  'kim',
  'kimdir',
  // English generic fillers
  'product',
  'products',
  'food',
  'foods',
  'item',
  'items',
  'all',
  'list',
  'show',
  'find',
  'get',
  'what',
  'which',
  'who',
  'tell',
  'me',
  'please',
  'any',
  'some',
  'goods',
  'options',
]);

const FILTER_JSON_SCHEMA = {
  type: 'object',
  properties: {
    origin: { type: ['string', 'null'] },
    min_price: { type: ['number', 'null'] },
    max_price: { type: ['number', 'null'] },
    min_orders: { type: ['integer', 'null'] },
    max_orders: { type: ['integer', 'null'] },
    min_weight: { type: ['integer', 'null'] },
    max_weight: { type: ['integer', 'null'] },
    exclude_ingredients: { type: 'array', items: { type: 'string' } },
    include_ingredients: { type: 'array', items: { type: 'string' } },
    barcode: { type: ['string', 'null'] },
    brand: { type: ['string', 'null'] },
    manufacturer: { type: ['string', 'null'] },
    date_after: { type: ['string', 'null'] },
    date_before: { type: ['string', 'null'] },
    sort_by: {
      type: ['string', 'null'],
      enum: ['relevance', 'popular', 'price_asc', 'price_desc', 'newest', 'weight_desc', null],
    },
    semantic_query: { type: ['string', 'null'] },
  },
  required: [
    'origin',
    'min_price',
    'max_price',
    'min_orders',
    'exclude_ingredients',
    'include_ingredients',
    'barcode',
    'brand',
    'manufacturer',
    'date_after',
    'semantic_query',
  ],
};

function isoDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function buildFilterExtractionPrompt() {
  const today = isoDaysAgo(0);
  const weekAgo = isoDaysAgo(7);
  const monthAgo = isoDaysAgo(30);
  const threeMonthsAgo = isoDaysAgo(90);

  return `You are a Bilingual (English & Turkish) E-Commerce Hybrid Search Query Parser for RAGora.
Extract ONLY a valid raw JSON filter object from the user's question (whether asked in English or Turkish). Do NOT write explanations or markdown—return raw JSON only.

REFERENCE DATES:
- Today: ${today}
- Last 7 days start: ${weekAgo}
- Last 30 days (1 month) start: ${monthAgo}
- Last 90 days (3 months) start: ${threeMonthsAgo}

JSON FIELDS:
- origin: Canonical country name or null ("Turkey"/"Turkish"/"Türk malı"/"yerli" -> "Türkiye", "Greece"/"Greek"/"Yunan" -> "Yunanistan", "Italy"/"Italian"/"İtalyan" -> "İtalya", "Germany"/"German"/"Alman" -> "Almanya", "Spain"/"Spanish"/"İspanyol" -> "İspanya", "Belgium"/"Belgian"/"Belçika" -> "Belçika", "France"/"French"/"Fransız" -> "Fransa", "Japan"/"Japanese"/"Japon" -> "Japonya", "Netherlands"/"Dutch"/"Hollanda" -> "Hollanda", "UK"/"British"/"England"/"İngiliz" -> "İngiltere", "Switzerland"/"Swiss"/"İsviçre" -> "İsviçre")
- min_price: Minimum price in TL (number) or null
- max_price: Maximum price in TL (number) or null (e.g. "under 200 TL" / "below 200" / "200 TL altı" -> 200)
- min_orders: Minimum order count (integer) or null (e.g. "more than 20 orders" / "20'den fazla sipariş" -> 21, "at least 20 orders" / "20+" -> 20)
- max_orders: Maximum order count (integer) or null (e.g. "fewer than 20 orders" / "20'den az sipariş" -> 19)
- min_weight: Minimum weight in grams (integer) or null (e.g. "over 500g" -> 500, "1 kg" -> 1000)
- max_weight: Maximum weight in grams (integer) or null
- exclude_ingredients: Array of ingredients that MUST NOT be in the product (e.g. "palm oil free" / "without palm oil" / "palm yağı olmayan" -> ["palm oil"], "sugar-free" / "no sugar" / "şekersiz" -> ["sugar"], "gluten-free" / "celiac" / "çölyak" / "glutensiz" -> ["gluten"], "dairy-free" / "lactose-free" -> ["milk"]). Default [].
- include_ingredients: Array of explicitly required raw ingredients. DEFAULT IS [] (EMPTY ARRAY)!
  * ONLY populate when the user explicitly requires a specific raw ingredient (e.g. "contains hazelnut" / "içinde fındık olan" -> ["hazelnut"], "with honey" / "bal içeren" -> ["honey"], "made with dates" / "hurma olan" -> ["date"]).
  * NEVER put product-type phrases or adjectives such as "milk chocolate", "cocoa biscuit", "hazelnut wafer", "sugar-free spread", "sütlü çikolata", "kakaolu bisküvi", "fındıklı gofret", "şekersiz ezme", "ballı lokum" into include_ingredients; put those ONLY in semantic_query!
  * When include_ingredients is used, use the plain ingredient noun ("milk", "hazelnut", "cocoa", "süt", "fındık", "kakao"), never adjectives ("sütlü", "fındıklı", "kakaolu").
- barcode: Digits only (e.g. "8690123456002" or "869") or null
- brand: Brand name or null
- manufacturer: Manufacturer company name or null
- date_after: "YYYY-MM-DD" start date or null
- date_before: "YYYY-MM-DD" end date or null
- sort_by: "relevance" | "popular" | "price_asc" | "price_desc" | "newest" | "weight_desc" | null
- semantic_query: Product type, flavor, use case, or concept beyond structured filters (e.g. "breakfast spread", "natural honey bee products", "gluten-free snacks", "bitter çikolata"). If ALL conditions in the question are already represented by the structured filters above (e.g. only origin, price, orders, barcode, date, or palm oil filter), semantic_query MUST be null!

EXAMPLES:
Q: "Palm oil free Turkish products"
JSON: {"origin":"Türkiye","min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":["palm oil"],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"popular","semantic_query":null}

Q: "Greek products with more than 20 orders"
JSON: {"origin":"Yunanistan","min_price":null,"max_price":null,"min_orders":21,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"popular","semantic_query":null}

Q: "Gluten-free snacks under 150 TL for celiac diets"
JSON: {"origin":null,"min_price":null,"max_price":150,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":["gluten"],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"gluten-free snacks"}

Q: "Palm oil free breakfast spreads under 200 TL"
JSON: {"origin":null,"min_price":null,"max_price":200,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":["palm oil"],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"breakfast spreads"}

Q: "Verify manufacturer and ingredients for barcode 8690123456002"
JSON: {"origin":null,"min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":"8690123456002","brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":null,"semantic_query":null}

Q: "100 TL altı sütlü çikolata var mı?"
JSON: {"origin":null,"min_price":null,"max_price":100,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"sütlü çikolata"}

Q: "Fındıklı gofret önerir misin?"
JSON: {"origin":null,"min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"fındıklı gofret"}

Q: "İçinde bal olan Türk malı ürünler"
JSON: {"origin":"Türkiye","min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":["bal"],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"popular","semantic_query":null}`;
}

/**
 * LLM'in döndürdüğü ham metinden güvenli şekilde JSON objesi ayıklar.
 */
function parseJsonFromLlm(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error(`LLM geçerli bir JSON filtre nesnesi döndürmedi: ${cleaned.slice(0, 160)}`);
  }
}

function cleanNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function cleanString(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'none') {
    return null;
  }
  return trimmed;
}

function cleanStringArray(val) {
  if (!Array.isArray(val)) return [];
  return [...new Set(val.map((v) => cleanString(String(v || ''))).filter(Boolean))];
}

const NON_ADJECTIVE_LI_WORDS = new Set([
  'musli',
  'brokoli',
  'ravioli',
  'cannoli',
  'aioli',
  'chili',
  'sili',
]);

function toIngredientRoot(term) {
  const trimmed = String(term || '').trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const last = words[words.length - 1];
  if (!NON_ADJECTIVE_LI_WORDS.has(searchService.foldTurkish(last))) {
    const match = last.match(/^(.{2,}?)(lı|li|lu|lü)$/i);
    if (match) {
      words[words.length - 1] = match[1];
    }
  }
  return words.join(' ');
}

function cleanIngredientRoots(val) {
  const list = cleanStringArray(val)
    .map(toIngredientRoot)
    .filter((t) => t && !/(sız|siz|suz|süz|-free)$/i.test(t));
  return [...new Set(list)];
}

function cleanDate(val) {
  const str = cleanString(val);
  if (!str) return null;
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return null;
  const parsed = new Date(match[1]);
  return Number.isNaN(parsed.getTime()) ? null : match[1];
}

function cleanSemanticQuery(rawQuery, hasStructuredFilters) {
  const q = cleanString(rawQuery);
  if (!q) return null;

  const tokens = searchService
    .foldTurkish(q)
    .split(/[^a-z0-9]+/i)
    .filter(Boolean);

  if (tokens.length === 0) return null;
  if (hasStructuredFilters && tokens.every((t) => GENERIC_QUERY_STOPWORDS.has(t))) {
    return null;
  }
  return q;
}

/**
 * LLM'den gelen ham filtre JSON'ını doğrular ve normalize eder.
 */
function sanitizeExtractedFilters(raw = {}, originalQuestion = '') {
  const originRaw = cleanString(raw.origin);
  const origin = originRaw ? searchService.normalizeOrigin(originRaw) : null;

  const barcodeRaw = cleanString(raw.barcode);
  let barcode = barcodeRaw ? barcodeRaw.replace(/[^0-9]/g, '') || null : null;

  if (!barcode) {
    const barcodeMatch = String(originalQuestion).match(/\b(\d{8,13})\b/);
    if (barcodeMatch) {
      barcode = barcodeMatch[1];
    }
  }

  const minPrice = cleanNumber(raw.min_price);
  const maxPrice = cleanNumber(raw.max_price);
  const minOrders = cleanNumber(raw.min_orders);
  const maxOrders = cleanNumber(raw.max_orders);
  const minWeight = cleanNumber(raw.min_weight);
  const maxWeight = cleanNumber(raw.max_weight);
  const excludeIngredients = cleanStringArray(raw.exclude_ingredients);
  const includeIngredients = cleanIngredientRoots(raw.include_ingredients);
  const brand = cleanString(raw.brand);
  const manufacturer = cleanString(raw.manufacturer);
  const dateAfter = cleanDate(raw.date_after);
  const dateBefore = cleanDate(raw.date_before);

  const validSorts = new Set(['relevance', 'popular', 'price_asc', 'price_desc', 'newest', 'weight_desc']);
  const sortBy = validSorts.has(raw.sort_by) ? raw.sort_by : null;

  const hasStructuredFilters = Boolean(
    origin ||
      minPrice !== null ||
      maxPrice !== null ||
      minOrders !== null ||
      maxOrders !== null ||
      minWeight !== null ||
      maxWeight !== null ||
      excludeIngredients.length > 0 ||
      includeIngredients.length > 0 ||
      barcode ||
      brand ||
      manufacturer ||
      dateAfter ||
      dateBefore
  );

  const semanticQuery = barcode
    ? null
    : cleanSemanticQuery(raw.semantic_query, hasStructuredFilters);

  return {
    origin,
    min_price: minPrice,
    max_price: maxPrice,
    min_orders: minOrders !== null ? Math.floor(minOrders) : null,
    max_orders: maxOrders !== null ? Math.floor(maxOrders) : null,
    min_weight: minWeight !== null ? Math.floor(minWeight) : null,
    max_weight: maxWeight !== null ? Math.floor(maxWeight) : null,
    exclude_ingredients: excludeIngredients,
    include_ingredients: includeIngredients,
    barcode,
    brand,
    manufacturer,
    date_after: dateAfter,
    date_before: dateBefore,
    sort_by: sortBy,
    semantic_query: semanticQuery,
  };
}

/**
 * Gemini yoğunluğu nedeniyle Aşama 1 (LLM filtre çıkarma) başarısız olduğunda
 * temel kısıtları (barkod, fiyat, diyet, menşei, sipariş) deterministik olarak yakalar.
 */
function extractHeuristicFilters(question) {
  const raw = String(question || '').trim();
  const folded = searchService.foldTurkish(raw);
  const filters = {
    origin: null,
    min_price: null,
    max_price: null,
    min_orders: null,
    max_orders: null,
    min_weight: null,
    max_weight: null,
    exclude_ingredients: [],
    include_ingredients: [],
    barcode: null,
    brand: null,
    manufacturer: null,
    date_after: null,
    date_before: null,
    sort_by: 'relevance',
    semantic_query: null,
  };

  const barcodeMatch = raw.match(/\b(\d{8,13})\b/);
  if (barcodeMatch) {
    filters.barcode = barcodeMatch[1];
    return sanitizeExtractedFilters(filters, raw);
  }

  const maxPriceMatch =
    folded.match(/(?:under|below|less than|max(?:imum)?|up to)\s*(\d+(?:\.\d+)?)\s*(?:tl|try|₺)?/) ||
    folded.match(/(\d+(?:\.\d+)?)\s*(?:tl|try|₺)?\s*(?:alti|altinda|ve alti|en fazla|en cok)/);
  if (maxPriceMatch) filters.max_price = Number(maxPriceMatch[1]);

  const minPriceMatch =
    folded.match(/(?:over|above|more than|min(?:imum)?|at least)\s*(\d+(?:\.\d+)?)\s*(?:tl|try|₺)/) ||
    folded.match(/(\d+(?:\.\d+)?)\s*(?:tl|try|₺)\s*(?:ustu|ustunde|ve uzeri|uzeri)/);
  if (minPriceMatch) filters.min_price = Number(minPriceMatch[1]);

  const minOrdersMatch =
    folded.match(/(?:more than|over)\s*(\d+)\s*orders?/) ||
    folded.match(/(\d+)\s*(?:'den|'dan|'ten|'tan)?\s*(?:fazla|ustu)\s*siparis/);
  if (minOrdersMatch) filters.min_orders = Number(minOrdersMatch[1]) + 1;
  else {
    const plusOrders = folded.match(/(\d+)\+\s*(?:orders?|siparis)/);
    if (plusOrders) filters.min_orders = Number(plusOrders[1]);
  }

  if (/palm\s*(?:oil\s*)?free|without\s+palm|no\s+palm|palm\s*yagsiz|palm\s*yagi\s*(?:olmayan|icermeyen)/.test(folded)) {
    filters.exclude_ingredients.push('palm oil');
  }
  if (/gluten[\s-]*free|celiac|colyak|glutensiz/.test(folded)) {
    filters.exclude_ingredients.push('gluten');
  }
  if (/sugar[\s-]*free|no\s+(?:added\s+)?sugar|without\s+sugar|sekersiz|seker\s*ilavesiz/.test(folded)) {
    filters.exclude_ingredients.push('sugar');
  }

  const originMatchers = [
    [/\b(turk|turkiye|turkey|turkish|yerli)\b/, 'Türkiye'],
    [/\b(yunan|yunanistan|greece|greek)\b/, 'Yunanistan'],
    [/\b(italyan|italya|italy|italian)\b/, 'İtalya'],
    [/\b(alman|almanya|germany|german)\b/, 'Almanya'],
    [/\b(ispanyol|ispanya|spain|spanish)\b/, 'İspanya'],
    [/\b(belcika|belgium|belgian)\b/, 'Belçika'],
    [/\b(fransiz|fransa|france|french)\b/, 'Fransa'],
    [/\b(japon|japonya|japan|japanese)\b/, 'Japonya'],
    [/\b(hollanda|netherlands|dutch)\b/, 'Hollanda'],
    [/\b(ingiltere|ingiliz|england|british|united kingdom|uk)\b/, 'İngiltere'],
  ];
  for (const [re, canonical] of originMatchers) {
    if (re.test(folded)) {
      filters.origin = canonical;
      break;
    }
  }

  // Anlamsal sorgu olarak kullanıcı sorusunu koru (saf yapısal değilse)
  filters.semantic_query = raw;
  return sanitizeExtractedFilters(filters, raw);
}

function formatProductsContext(products, lang = 'en') {
  const isTr = lang === 'tr';
  if (!products || products.length === 0) {
    return isTr
      ? 'VERİTABANI SONUCU: 0 ürün eşleşti (boş liste).'
      : 'DATABASE RESULT: 0 matching products (empty list).';
  }

  return products
    .map((p, idx) => {
      const addedDate = p.created_at ? new Date(p.created_at).toISOString().slice(0, 10) : '-';
      const ingredientsStr = Array.isArray(p.ingredients) ? p.ingredients.join(', ') : '';
      if (isTr) {
        return [
          `[Ürün #${idx + 1}]`,
          `- Ad: ${p.name}`,
          `- Marka: ${p.brand}`,
          `- Üretici Firma: ${p.manufacturer}`,
          `- Menşei: ${p.origin}`,
          `- Barkod: ${p.barcode}`,
          `- Fiyat: ${Number(p.price).toFixed(2)} TL`,
          `- Ağırlık: ${p.weight_grams} g`,
          `- Sipariş Adedi: ${p.order_count}`,
          `- Eklenme Tarihi: ${addedDate}`,
          `- İçindekiler: ${ingredientsStr}`,
          `- Açıklama: ${p.description}`,
        ].join('\n');
      }
      return [
        `[Product #${idx + 1}]`,
        `- Name: ${p.name}`,
        `- Category: ${p.category_en || p.category || '-'}`,
        `- Brand: ${p.brand}`,
        `- Manufacturer: ${p.manufacturer}`,
        `- Origin: ${p.origin}`,
        `- Barcode: ${p.barcode}`,
        `- Price: ${Number(p.price).toFixed(2)} TL`,
        `- Weight: ${p.weight_grams} g`,
        `- Orders: ${p.order_count}`,
        `- Date Added: ${addedDate}`,
        `- Ingredients: ${ingredientsStr}`,
        `- Description: ${p.description}`,
      ].join('\n');
    })
    .join('\n\n');
}

function formatList(items) {
  return items.map((i) => `"${i}"`).join(', ');
}

function describeFiltersNaturally(filters, searchResult, lang = 'en') {
  const isTr = lang === 'tr';
  const lines = [];

  if (isTr) {
    if (filters.origin) lines.push(`Menşei: ${filters.origin}`);
    if (filters.min_price !== null) lines.push(`Fiyat en az ${filters.min_price} TL`);
    if (filters.max_price !== null) lines.push(`Fiyat en fazla ${filters.max_price} TL`);
    if (filters.min_orders !== null) lines.push(`En az ${filters.min_orders} sipariş`);
    if (filters.max_orders !== null) lines.push(`En fazla ${filters.max_orders} sipariş`);
    if (filters.min_weight !== null) lines.push(`Ağırlık en az ${filters.min_weight} g`);
    if (filters.max_weight !== null) lines.push(`Ağırlık en fazla ${filters.max_weight} g`);
    if (filters.exclude_ingredients.length > 0) {
      lines.push(`İçermemesi istenenler: ${formatList(filters.exclude_ingredients)}`);
    }
    if (filters.include_ingredients.length > 0 && !searchResult.ingredientFallbackApplied) {
      lines.push(`İçermesi istenenler: ${formatList(filters.include_ingredients)}`);
    }
    if (filters.barcode) lines.push(`Barkod: ${filters.barcode}`);
    if (filters.brand) lines.push(`Marka: ${filters.brand}`);
    if (filters.manufacturer) lines.push(`Üretici: ${filters.manufacturer}`);
    if (filters.date_after) lines.push(`Eklenme tarihi ${filters.date_after} ve sonrası`);
    if (filters.date_before) lines.push(`Eklenme tarihi ${filters.date_before} ve öncesi`);
    if (filters.semantic_query) lines.push(`Aranan ürün türü / konu: ${filters.semantic_query}`);

    let text = lines.length > 0 ? lines.map((l) => `- ${l}`).join('\n') : '- Belirli bir kısıt yok';
    if (searchResult.ingredientFallbackApplied) {
      text += `\n\nNOT: ${formatList(searchResult.relaxedIncludeIngredients)} içeren ve diğer tüm koşullara uyan ürün bulunamadığı için bu içerik şartı esnetildi; diğer tüm koşullar aynen korundu. Kullanıcıya bunu doğal bir dille kısaca belirt.`;
    }
    return text;
  }

  if (filters.origin) lines.push(`Origin: ${filters.origin}`);
  if (filters.min_price !== null) lines.push(`Minimum price: ${filters.min_price} TL`);
  if (filters.max_price !== null) lines.push(`Maximum price: ${filters.max_price} TL`);
  if (filters.min_orders !== null) lines.push(`Minimum orders: ${filters.min_orders}`);
  if (filters.max_orders !== null) lines.push(`Maximum orders: ${filters.max_orders}`);
  if (filters.min_weight !== null) lines.push(`Minimum weight: ${filters.min_weight} g`);
  if (filters.max_weight !== null) lines.push(`Maximum weight: ${filters.max_weight} g`);
  if (filters.exclude_ingredients.length > 0) {
    lines.push(`Excluded ingredients: ${formatList(filters.exclude_ingredients)}`);
  }
  if (filters.include_ingredients.length > 0 && !searchResult.ingredientFallbackApplied) {
    lines.push(`Required ingredients: ${formatList(filters.include_ingredients)}`);
  }
  if (filters.barcode) lines.push(`Barcode: ${filters.barcode}`);
  if (filters.brand) lines.push(`Brand: ${filters.brand}`);
  if (filters.manufacturer) lines.push(`Manufacturer: ${filters.manufacturer}`);
  if (filters.date_after) lines.push(`Added on or after: ${filters.date_after}`);
  if (filters.date_before) lines.push(`Added on or before: ${filters.date_before}`);
  if (filters.semantic_query) lines.push(`Product category / topic: ${filters.semantic_query}`);

  let text = lines.length > 0 ? lines.map((l) => `- ${l}`).join('\n') : '- No specific constraint';
  if (searchResult.ingredientFallbackApplied) {
    text += `\n\nNOTE: No product matched every condition with ${formatList(searchResult.relaxedIncludeIngredients)}, so only that ingredient constraint was relaxed while all other strict filters were preserved. Mention this briefly in natural English.`;
  }
  return text;
}

function buildPartialFallbackNotice(classified, lang = 'en') {
  const isTr = lang === 'tr';
  if (classified.code === 'AI_TIMEOUT') {
    return {
      code: classified.code,
      retryable: true,
      message: isTr
        ? 'Gemini şu an geçici gecikme yaşadığı için yazılı özet oluşturulamadı; kriterlerinize uyan ürünler doğrudan aşağıda listelendi.'
        : 'Gemini AI took too long to generate the written summary; matching products from the catalog are listed directly below.',
    };
  }
  return {
    code: classified.code,
    retryable: classified.retryable !== false,
    message: isTr
      ? 'Gemini şu an yoğun olduğu için yazılı özet oluşturulamadı; kriterlerinize uyan ürünler doğrudan aşağıda listelendi.'
      : 'Gemini AI is currently experiencing high traffic, so the written summary could not be generated; matching products are listed directly below.',
  };
}

/**
 * 3 Aşamalı Akıllı Çift Dilli (EN/TR) RAG Asistan Akışı + Akıllı Yoğunluk Yedeği:
 * 1) LLM ile Yapısal JSON Filtre Çıkarımı (hata durumunda heuristik yedek)
 * 2) PostgreSQL + pgvector Parametreli Hibrit Sorgu
 * 3) Yalnızca gerçek DB sonuçlarına dayanan (halüsinasyonsuz) EN veya TR yanıt üretimi
 *    (Aşama 3 yoğunluk yüzünden başarısız olursa bulunan görsel ürün kartları yine de döndürülür!)
 */
async function askAssistant(userMessage, history = [], options = {}) {
  const lang = searchService.normalizeLang(options.lang);
  const isTr = lang === 'tr';
  const question = String(userMessage || '').trim();
  if (!question) {
    throw new Error(isTr ? 'Lütfen asistan için bir soru yazınız.' : 'Please enter a question for the assistant.');
  }

  const startedAt = Date.now();
  const activeModels = aiProvider.getActiveModels();

  // AŞAMA 1: Yapısal JSON Filtre Çıkarımı (yoğunlukta heuristik fallback ile devam et)
  let extractedFilters = null;
  let stage1Error = null;
  try {
    const extractionRaw = await aiProvider.generateChat({
      systemPrompt: buildFilterExtractionPrompt(),
      userPrompt: question,
      history: Array.isArray(history) ? history.slice(-4) : [],
      jsonMode: true,
      jsonSchema: FILTER_JSON_SCHEMA,
    });
    const parsedJson = parseJsonFromLlm(extractionRaw);
    extractedFilters = sanitizeExtractedFilters(parsedJson, question);
  } catch (err) {
    stage1Error = err;
    extractedFilters = extractHeuristicFilters(question);
  }

  // AŞAMA 2: PostgreSQL + pgvector Hibrit Sorgusu
  const searchResult = await searchService.hybridSearch({
    ...extractedFilters,
    lang,
    limit: 12,
    allowRelaxedRelevance: true,
    allowIngredientFallback: true,
  });

  // Aşama 1 zaten AI yoğunluğu yüzünden düştüyse:
  // Ürün bulunduysa akıllı fallback ile ürünleri hemen döndür; bulunamadıysa sakin hata fırlat
  if (stage1Error) {
    const classified = aiProvider.classifyAiError(stage1Error, lang);
    if (searchResult.products.length > 0) {
      return {
        answer: '',
        partialFallback: true,
        aiNotice: buildPartialFallbackNotice(classified, lang),
        extractedFilters,
        products: searchResult.products,
        meta: {
          ...activeModels,
          lang,
          searchMode: searchResult.searchMode,
          embeddingWarning: searchResult.embeddingWarning,
          totalMatches: searchResult.total,
          ingredientFallbackApplied: searchResult.ingredientFallbackApplied,
          partialFallback: true,
          elapsedMs: Date.now() - startedAt,
        },
      };
    }
    const wrapped = new Error(classified.userMessage);
    wrapped.classified = classified;
    throw wrapped;
  }

  // AŞAMA 3: Gerçek Veriye Dayalı (Grounded) EN/TR RAG Cevabı
  const ragSystemPrompt = isTr
    ? `Sen RAGora E-Ticaret Akıllı Alışveriş Asistanısın.
KESİN KURALLAR:
1. YALNIZCA aşağıda verilen VERİTABANI SONUÇLARI bağlamındaki ürünlere dayanarak Türkçe yanıt ver.
2. Bağlamda bulunmayan hiçbir ürün, marka, üretici, barkod, fiyat, tarih veya içindekiler bilgisi UYDURMA (halüsinasyon yasak).
3. Veritabanından 0 ürün döndüyse bunu dürüstçe açıkla ve kullanıcıya hangi filtreyi esnetebileceğini kısaca öner.
4. Kullanıcı belirli bir bilgiyi (örneğin üretici firma, barkod, fiyat, sipariş adedi veya içindekiler) soruyorsa bağlamdaki kesin bilgiyi doğrudan ve net biçimde yaz.
5. Birden fazla ürün varsa kısa, düzenli maddeler halinde ürün adını, markasını, fiyatını ve öne çıkan özelliğini özetle.
6. Gereksiz uzatma yapma; net, güvenilir ve doğal Türkçe kullan.
7. Kullanıcıya asla 'include_ingredients', 'exclude_ingredients', 'semantic_query' gibi teknik JSON alan isimlerinden bahsetme; doğal ve anlaşılır Türkçe ile konuş. JSON, filtre nesnesi veya veritabanı sorgusu gibi teknik detayları da kullanıcıya aktarma.`
    : `You are the RAGora Smart Shopping Assistant.
STRICT RULES:
1. Respond ONLY in clear, natural English using ONLY the verified products provided in DATABASE RESULTS below. Always refer to products using their exact English names from the list.
2. NEVER invent or hallucinate any product, brand, manufacturer, barcode, price, date, or ingredient that is not explicitly present in DATABASE RESULTS.
3. If 0 products matched, state this honestly and briefly suggest which constraint the user could relax.
4. If the user asks for a specific fact (such as manufacturer, barcode, price, order count, or ingredients), state the exact verified fact directly and concisely.
5. When multiple products match, summarize the best options in crisp bullet points with English product name, brand, price (TL), and key highlight.
6. Keep your answer concise, helpful, and natural—no filler.
7. NEVER mention technical JSON field names such as 'include_ingredients', 'exclude_ingredients', or 'semantic_query', and never expose internal SQL/JSON filter mechanics to the user.`;

  const ragUserPrompt = isTr
    ? `KULLANICI SORUSU:
${question}

ARAMADA DİKKATE ALINAN KOŞULLAR:
${describeFiltersNaturally(extractedFilters, searchResult, 'tr')}

VERİTABANI SONUÇLARI (Toplam ${searchResult.total} eşleşme, ilk ${searchResult.products.length} kayıt):
${formatProductsContext(searchResult.products, 'tr')}

Yukarıdaki gerçek veritabanı kayıtlarına göre kullanıcı sorusunu yanıtla:`
    : `USER QUESTION:
${question}

SEARCH CRITERIA APPLIED:
${describeFiltersNaturally(extractedFilters, searchResult, 'en')}

DATABASE RESULTS (Total ${searchResult.total} matches, top ${searchResult.products.length} shown):
${formatProductsContext(searchResult.products, 'en')}

Answer the user's question in natural English strictly from the verified catalog records above:`;

  try {
    const answer = await aiProvider.generateChat({
      systemPrompt: ragSystemPrompt,
      userPrompt: ragUserPrompt,
      history: [],
      jsonMode: false,
    });

    return {
      answer,
      partialFallback: false,
      aiNotice: null,
      extractedFilters,
      products: searchResult.products,
      meta: {
        ...activeModels,
        lang,
        searchMode: searchResult.searchMode,
        embeddingWarning: searchResult.embeddingWarning,
        totalMatches: searchResult.total,
        ingredientFallbackApplied: searchResult.ingredientFallbackApplied,
        partialFallback: false,
        elapsedMs: Date.now() - startedAt,
      },
    };
  } catch (err) {
    const classified = aiProvider.classifyAiError(err, lang);

    // Akıllı Fallback: Ürünler SQL + pgvector ile zaten bulunduysa görsel kartları mutlaka döndür!
    if (searchResult.products.length > 0) {
      return {
        answer: '',
        partialFallback: true,
        aiNotice: buildPartialFallbackNotice(classified, lang),
        extractedFilters,
        products: searchResult.products,
        meta: {
          ...activeModels,
          lang,
          searchMode: searchResult.searchMode,
          embeddingWarning: searchResult.embeddingWarning,
          totalMatches: searchResult.total,
          ingredientFallbackApplied: searchResult.ingredientFallbackApplied,
          partialFallback: true,
          elapsedMs: Date.now() - startedAt,
        },
      };
    }

    const wrapped = new Error(classified.userMessage);
    wrapped.classified = classified;
    throw wrapped;
  }
}

module.exports = {
  FILTER_JSON_SCHEMA,
  parseJsonFromLlm,
  sanitizeExtractedFilters,
  extractHeuristicFilters,
  askAssistant,
};
