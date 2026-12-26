'use strict';

const aiProvider = require('./aiProvider');
const searchService = require('./searchService');

const GENERIC_QUERY_STOPWORDS = new Set([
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

  return `Sen bir E-Ticaret Hibrit Arama Sorgu Ayrıştırıcısısın.
Kullanıcının Türkçe sorusundan YALNIZCA geçerli bir JSON filtre objesi çıkar. Açıklama veya markdown yazma, sadece ham JSON döndür.

REFERANS TARİHLER:
- Bugünün tarihi: ${today}
- Son 1 hafta (7 gün) başlangıcı: ${weekAgo}
- Son 1 ay (30 gün) başlangıcı: ${monthAgo}
- Son 3 ay (90 gün) başlangıcı: ${threeMonthsAgo}

JSON ALANLARI:
- origin: Ülke adı veya null (Örn: "Türk malı"/"yerli" -> "Türkiye", "Yunan malı" -> "Yunanistan", "İtalyan" -> "İtalya", "Alman" -> "Almanya", "İspanyol" -> "İspanya", "Belçika" -> "Belçika", "Japon" -> "Japonya")
- min_price: Minimum fiyat (TL, sayı) veya null
- max_price: Maksimum fiyat (TL, sayı) veya null (Örn: "200 TL altı" -> 200)
- min_orders: Minimum sipariş sayısı (tam sayı) veya null (Örn: "20'den fazla sipariş" -> 21, "en az 20 sipariş" -> 20)
- max_orders: Maksimum sipariş sayısı (tam sayı) veya null (Örn: "20'den az sipariş" -> 19)
- min_weight: Minimum ağırlık (gram, tam sayı) veya null (Örn: "500 gr üstü" -> 500, "1 kg" -> 1000)
- max_weight: Maksimum ağırlık (gram, tam sayı) veya null
- exclude_ingredients: Üründe OLMAMASI istenen malzemeler dizisi (Örn: "palm yağı olmayan" -> ["palm yağı"], "şekersiz" -> ["şeker"], "glutensiz" -> ["gluten"]). Yoksa [].
- include_ingredients: Üründe OLMASI istenen ham maddeler dizisi. VARSAYILAN DEĞER [] (BOŞ DİZİ)!
  * YALNIZCA kullanıcı açıkça belirli bir ham madde şartı söylediğinde doldur (Örn: "içinde fındık olan" -> ["fındık"], "bal içeren" -> ["bal"], "hurma olan" -> ["hurma"], "içinde zeytinyağı bulunan" -> ["zeytinyağı"]).
  * "sütlü çikolata", "kakaolu bisküvi", "fındıklı gofret", "şekersiz ezme", "ballı lokum" gibi ÜRÜN TÜRÜ / SIFAT ifadelerini include_ingredients içine KESİNLİKLE koyma; bunları SADECE semantic_query alanına yaz.
  * include_ingredients kullanılırsa sıfat ("sütlü", "fındıklı", "kakaolu") DEĞİL, yalın ham madde kökü ("süt", "fındık", "kakao") yaz.
- barcode: Barkod numarası veya ön eki (sadece rakamlar, örn: "8690123456001" veya "869") veya null
- brand: Marka adı veya null
- manufacturer: Üretici firma adı veya null
- date_after: "YYYY-MM-DD" formatında başlangıç tarihi veya null
- date_before: "YYYY-MM-DD" formatında bitiş tarihi veya null
- sort_by: "relevance" | "popular" | "price_asc" | "price_desc" | "newest" | "weight_desc" | null
- semantic_query: Yapısal filtreler dışındaki ürün türü, tat, kullanım amacı veya kavram araması (Örn: "kahvaltılık sağlıklı atıştırmalık", "zeytinyağı", "bitter çikolata"). Eğer sorudaki tüm koşullar zaten yukarıdaki kesin filtrelerle ifade edildiyse (örn. sadece ülke, fiyat, sipariş, barkod, tarih veya palm yağı filtresi varsa) semantic_query MUTLAKA null olmalıdır!

ÖRNEKLER:
Soru: "İçinde palm yağı olmayan Türk malı ürünler"
JSON: {"origin":"Türkiye","min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":["palm yağı"],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"popular","semantic_query":null}

Soru: "20'den fazla sipariş edilmiş Yunan malı ürünler"
JSON: {"origin":"Yunanistan","min_price":null,"max_price":null,"min_orders":21,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"popular","semantic_query":null}

Soru: "Barkodu 8690123456001 olan ürünün üreticisi kim?"
JSON: {"origin":null,"min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":"8690123456001","brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":null,"semantic_query":null}

Soru: "Son 1 ayda eklenen 200 TL altı ürünler"
JSON: {"origin":null,"min_price":null,"max_price":200,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":"${monthAgo}","date_before":null,"sort_by":"newest","semantic_query":null}

Soru: "Kahve yanında yenebilecek palm yağsız bitter çikolata önerir misin?"
JSON: {"origin":null,"min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":["palm yağı"],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"kahve yanı bitter çikolata"}

Soru: "100 TL altı sütlü çikolata var mı?"
JSON: {"origin":null,"min_price":null,"max_price":100,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"sütlü çikolata"}

Soru: "Fındıklı gofret önerir misin?"
JSON: {"origin":null,"min_price":null,"max_price":null,"min_orders":null,"max_orders":null,"min_weight":null,"max_weight":null,"exclude_ingredients":[],"include_ingredients":[],"barcode":null,"brand":null,"manufacturer":null,"date_after":null,"date_before":null,"sort_by":"relevance","semantic_query":"fındıklı gofret"}

Soru: "İçinde bal olan Türk malı ürünler"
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

/**
 * include_ingredients terimlerini yalın ham madde köküne indirger.
 * Küçük modeller bazen "sütlü", "fındıklı", "kakaolu" gibi sıfatlar döndürür;
 * bunları "süt", "fındık", "kakao" köklerine çeviririz.
 */
function toIngredientRoot(term) {
  const trimmed = String(term || '').trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  // Yalnızca son kelimedeki "-lı/-li/-lu/-lü" ekini kaldır (örn. "hindistan cevizli" -> "hindistan ceviz")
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
    // "-sız/-siz" (olumsuz) sıfatları asla pozitif filtre olarak kabul etme
    .filter((t) => t && !/(sız|siz|suz|süz)$/i.test(t));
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

  // Eğer yalnızca genel dolgu kelimeleri içeriyorsa ve kesin filtreler varsa null'a çek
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

  // Eğer kullanıcı sorusunda açıkça 8-13 haneli barkod geçiyorsa ama küçük model kaçırdıysa yakala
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

  // Barkod tam sorgusunda anlamsal sorgu gerekmez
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

function formatProductsContext(products) {
  if (!products || products.length === 0) {
    return 'VERİTABANI SONUCU: 0 ürün eşleşti (boş liste).';
  }

  return products
    .map((p, idx) => {
      const addedDate = p.created_at ? new Date(p.created_at).toISOString().slice(0, 10) : '-';
      const ingredientsStr = Array.isArray(p.ingredients) ? p.ingredients.join(', ') : '';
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
    })
    .join('\n\n');
}

function formatList(items) {
  return items.map((i) => `"${i}"`).join(', ');
}

/**
 * Uygulanan filtreleri teknik alan isimleri olmadan, doğal Türkçe cümlelerle özetler.
 * (LLM'in kullanıcıya JSON alan adlarını sızdırmasını önlemek için.)
 */
function describeFiltersNaturally(filters, searchResult) {
  const lines = [];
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

/**
 * 3 Aşamalı Akıllı RAG Asistan Akışı:
 * 1) LLM ile Yapısal JSON Filtre Çıkarımı
 * 2) PostgreSQL + pgvector Parametreli Hibrit Sorgu
 * 3) Yalnızca gerçek DB sonuçlarına dayanan (halüsinasyonsuz) Türkçe yanıt üretimi
 */
async function askAssistant(userMessage, history = []) {
  const question = String(userMessage || '').trim();
  if (!question) {
    throw new Error('Lütfen asistan için bir soru yazınız.');
  }

  const startedAt = Date.now();
  const activeModels = aiProvider.getActiveModels();

  // AŞAMA 1: Yapısal JSON Filtre Çıkarımı
  const extractionRaw = await aiProvider.generateChat({
    systemPrompt: buildFilterExtractionPrompt(),
    userPrompt: question,
    history: Array.isArray(history) ? history.slice(-4) : [],
    jsonMode: true,
    jsonSchema: FILTER_JSON_SCHEMA,
  });

  const parsedJson = parseJsonFromLlm(extractionRaw);
  const extractedFilters = sanitizeExtractedFilters(parsedJson, question);

  // AŞAMA 2: PostgreSQL + pgvector Hibrit Sorgusu
  const searchResult = await searchService.hybridSearch({
    ...extractedFilters,
    limit: 12,
    allowRelaxedRelevance: true,
    allowIngredientFallback: true,
  });

  // AŞAMA 3: Gerçek Veriye Dayalı (Grounded) Türkçe RAG Cevabı
  const ragSystemPrompt = `Sen TrendMaya E-Ticaret Akıllı Alışveriş Asistanısın.
KESİN KURALLAR:
1. YALNIZCA aşağıda verilen VERİTABANI SONUÇLARI bağlamındaki ürünlere dayanarak Türkçe yanıt ver.
2. Bağlamda bulunmayan hiçbir ürün, marka, üretici, barkod, fiyat, tarih veya içindekiler bilgisi UYDURMA (halüsinasyon yasak).
3. Veritabanından 0 ürün döndüyse bunu dürüstçe açıkla ve kullanıcıya hangi filtreyi esnetebileceğini kısaca öner.
4. Kullanıcı belirli bir bilgiyi (örneğin üretici firma, barkod, fiyat, sipariş adedi veya içindekiler) soruyorsa bağlamdaki kesin bilgiyi doğrudan ve net biçimde yaz.
5. Birden fazla ürün varsa kısa, düzenli maddeler halinde ürün adını, markasını, fiyatını ve öne çıkan özelliğini özetle.
6. Gereksiz uzatma yapma; net, güvenilir ve doğal Türkçe kullan.
7. Kullanıcıya asla 'include_ingredients', 'exclude_ingredients', 'semantic_query' gibi teknik JSON alan isimlerinden bahsetme; doğal ve anlaşılır Türkçe ile konuş. JSON, filtre nesnesi veya veritabanı sorgusu gibi teknik detayları da kullanıcıya aktarma.`;

  const ragUserPrompt = `KULLANICI SORUSU:
${question}

ARAMADA DİKKATE ALINAN KOŞULLAR:
${describeFiltersNaturally(extractedFilters, searchResult)}

VERİTABANI SONUÇLARI (Toplam ${searchResult.total} eşleşme, ilk ${searchResult.products.length} kayıt):
${formatProductsContext(searchResult.products)}

Yukarıdaki gerçek veritabanı kayıtlarına göre kullanıcı sorusunu yanıtla:`;

  const answer = await aiProvider.generateChat({
    systemPrompt: ragSystemPrompt,
    userPrompt: ragUserPrompt,
    history: [],
    jsonMode: false,
  });

  return {
    answer,
    extractedFilters,
    products: searchResult.products,
    meta: {
      ...activeModels,
      searchMode: searchResult.searchMode,
      embeddingWarning: searchResult.embeddingWarning,
      totalMatches: searchResult.total,
      ingredientFallbackApplied: searchResult.ingredientFallbackApplied,
      elapsedMs: Date.now() - startedAt,
    },
  };
}

module.exports = {
  FILTER_JSON_SCHEMA,
  parseJsonFromLlm,
  sanitizeExtractedFilters,
  askAssistant,
};
