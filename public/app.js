'use strict';

/**
 * RAGora — Bilingual (EN/TR) Hybrid Search & RAG Catalog
 * Client Application (Vanilla Modern JS, Zero Frameworks)
 */

const ORIGIN_PREVIEW_LIMIT = 6;
const LANG_STORAGE_KEY = 'ragora-lang';

const I18N = {
  en: {
    pageTitle: 'RAGora — Hybrid Search & RAG Catalog',
    toggleFilters: 'Toggle Filters',
    brandHome: 'RAGora Home',
    brandSubtitle: 'Hybrid Search & RAG Catalog',
    searchPlaceholder: 'Search products, brands, ingredients, or barcodes...',
    searchAria: 'Search catalog',
    clearSearch: 'Clear search',
    searchBtn: 'Search',
    languageSwitcher: 'Language',
    modelSettingsTitle: 'Model & Connection Settings',
    modelSettingsBtn: 'Model Settings',
    addProductBtn: 'Add Product',
    switchTheme: 'Switch Theme',
    switchToDark: 'Switch to dark theme',
    switchToLight: 'Switch to light theme',
    dismiss: 'Dismiss',
    dismissHeroAria: 'Dismiss showcase banner',
    heroEyebrow: 'HYBRID SEARCH & RAG CATALOG',
    heroTitle: 'Search Intelligently by Ingredients or Ask the AI Assistant',
    heroDesc:
      'Explore 500 gourmet food products with natural-language hybrid search, instant palm oil checks, and allergen filtering.',
    heroTryLabel: 'Try quickly:',
    heroChip0: 'Natural honey & bee products',
    heroChip0Query: 'Natural honey & bee products',
    heroChip1: 'Palm oil free breakfast under 200 TL',
    heroChip1Query: 'Palm oil free breakfast spreads under 200 TL',
    heroChip2: 'Celiac-friendly gluten-free snacks',
    heroChip2Query: 'Gluten-free snacks under 150 TL for celiac diets',
    heroProductsCount: (n) => `${n} Products`,
    heroStat1Sub: '16 categories · 10 countries',
    heroStat2Sub: '768-D semantic search',
    heroStat3Sub: 'Grounded answers',
    heroOpenAssistant: 'Open AI Assistant',
    filtersAria: 'Product Filters',
    filtersTitle: 'Filters',
    resetBtn: 'Reset',
    quickIngredientsTitle: 'Quick Ingredient Filters',
    presetPalmFree: 'Palm Oil Free',
    presetSugarFree: 'Sugar Free',
    presetGlutenFree: 'Gluten Free',
    originTitle: 'Origin / Country',
    loading: 'Loading...',
    searching: 'Searching...',
    showAll: 'Show all',
    showAllPlus: (n) => `Show all (+${n})`,
    showLess: 'Show less',
    noOrigins: 'No country data yet.',
    facetsLoadError: 'Could not load filters.',
    priceRangeTitle: 'Price Range (TL)',
    minPlaceholder: 'Min',
    maxPlaceholder: 'Max',
    minPriceAria: 'Minimum price',
    maxPriceAria: 'Maximum price',
    under150: 'Under 150 TL',
    under200: 'Under 200 TL',
    over200: '200 TL+',
    minOrdersTitle: 'Minimum Orders',
    minOrdersPlaceholder: 'e.g. 20',
    minOrdersAria: 'Minimum order count',
    orders20Plus: '20+ orders',
    customIngredientsTitle: 'Include / Exclude Ingredients',
    excludeLabel: 'Exclude (Negative)',
    excludePlaceholder: 'e.g. soy, glucose...',
    includeLabel: 'Include (Positive)',
    includePlaceholder: 'e.g. hazelnut, olive oil...',
    addBtn: 'Add',
    weightTitle: 'Weight (Grams)',
    minWeightPlaceholder: 'Min g',
    maxWeightPlaceholder: 'Max g',
    minWeightAria: 'Minimum weight',
    maxWeightAria: 'Maximum weight',
    dateAddedTitle: 'Date Added',
    dateAfterAria: 'Added after date',
    last7Days: 'Last 7 Days',
    last30Days: 'Last 30 Days',
    last90Days: 'Last 3 Months',
    brandBarcodeTitle: 'Brand, Manufacturer & Barcode',
    brandPlaceholder: 'Brand (e.g. HellenicGrove)',
    brandAria: 'Brand',
    manufacturerPlaceholder: 'Manufacturer',
    manufacturerAria: 'Manufacturer',
    barcodePlaceholder: 'Barcode (e.g. 869...)',
    barcodeAria: 'Barcode',
    catalogHeading: 'Product Catalog',
    searchResultsHeading: (q) => `Search Results for "${q}"`,
    showingRange: (total, start, end) => `Showing ${start}–${end} of ${total} products`,
    listingCount: (total) => `${total} ${total === 1 ? 'product' : 'products'}`,
    hybridBadge: 'Hybrid: pgvector + SQL',
    lexicalBadge: 'Keyword / SQL Mode',
    sortBy: 'Sort by',
    sortRelevance: 'Recommended / Hybrid Score',
    sortPopular: 'Most Ordered',
    sortPriceAsc: 'Lowest Price',
    sortPriceDesc: 'Highest Price',
    sortNewest: 'Newest Added',
    sortWeightDesc: 'Weight (High to Low)',
    paginationAria: 'Pagination',
    prevPage: 'Previous',
    nextPage: 'Next',
    emptyTitle: 'No products match your criteria',
    emptyDesc: 'Try relaxing your filters or ask the AI Assistant in natural language from the bottom-right button.',
    clearAllFilters: 'Clear All Filters',
    clearAllShort: 'Clear all',
    ordersCount: (n) => `${n} orders`,
    matchPct: (pct) => `${pct}% match`,
    matchTooltip: (kw, vec) => `Keyword: ${kw}% · Semantic: ${vec}%`,
    palmFree: 'Palm Oil Free',
    palmHas: 'Contains Palm Oil',
    palmFreeShort: 'Palm oil free',
    palmHasShort: 'Contains palm oil',
    viewDetails: 'View Details',
    askAssistant: 'Ask Assistant',
    askAboutProductPrompt: (barcode) =>
      `What are the manufacturer, ingredients, and details for product barcode ${barcode}?`,
    askSimilarProductPrompt: (barcode, name) =>
      `Give me full details about "${name}" (barcode ${barcode}) and suggest similar alternatives if available.`,
    productDetailTitle: 'Product Details',
    originBadge: (o) => `Origin: ${o}`,
    gs1BarcodeLabel: '13-Digit GS1 Barcode',
    noDescription: 'No description available.',
    fullIngredients: 'Full Ingredients',
    statManufacturer: 'Manufacturer',
    statBrand: 'Brand',
    statOrigin: 'Origin / Country',
    statWeight: 'Weight',
    statWeightVal: (g) => `${g} g`,
    statOrders: 'Total Orders',
    statOrdersVal: (n) => `${n} orders`,
    statDateAdded: 'Date Added',
    closeBtn: 'Close',
    askAssistantAboutThis: 'Ask Assistant About This Product',
    chipSearch: (q) => `Search: "${q}"`,
    chipOrigin: (o) => `Origin: ${o}`,
    chipExclude: (i) => `Without: ${i}`,
    chipInclude: (i) => `Contains: ${i}`,
    chipPrice: (min, max) => `Price: ${min || '0'} – ${max || '∞'} TL`,
    chipOrders: (n) => `Orders ≥ ${n}`,
    chipWeight: (min, max) => `Weight: ${min || '0'} – ${max || '∞'} g`,
    chipDate: (d) => `Added ≥ ${d}`,
    chipBrand: (b) => `Brand: ${b}`,
    chipManufacturer: (m) => `Manufacturer: ${m}`,
    chipBarcode: (b) => `Barcode: ${b}`,
    removeChipAria: (label) => `Remove ${label}`,
    assistantTitle: 'AI Assistant',
    clearChatTitle: 'Clear chat',
    closeAssistantTitle: 'Close AI Assistant',
    openAssistantAria: 'Open AI Assistant',
    calloutLabel: 'AI Assistant · Ask Now',
    chatWelcome:
      'Hi! Ask me anything in natural language—I match your criteria against 500 verified products, ingredients, and prices in real time.',
    chatInputAria: 'Ask the AI Assistant',
    chatPlaceholder: 'e.g. Palm oil free breakfast under 200 TL or raw honey...',
    composerHint: 'Enter to send · Shift+Enter for new line',
    sendBtn: 'Send',
    quickPrompts: [
      {
        kicker: 'Breakfast · Palm Oil Free',
        text: 'Palm oil free breakfast spreads under 200 TL',
        prompt: 'Palm oil free breakfast spreads under 200 TL',
      },
      {
        kicker: 'Dietary · Gluten Free',
        text: 'Gluten-free snacks under 150 TL for celiac diets',
        prompt: 'Gluten-free snacks under 150 TL for celiac diets',
      },
      {
        kicker: 'Natural · Honey & Bee',
        text: 'Natural honey & bee products in the catalog',
        prompt: 'Natural honey and bee products',
      },
      {
        kicker: 'Barcode Verification',
        text: 'Verify manufacturer & ingredients for barcode 8690123456002',
        prompt: 'Verify manufacturer and ingredients for barcode 8690123456002',
      },
    ],
    ragLoadingTitle: 'AI Assistant is searching the catalog',
    ragSteps: [
      'Analyzing query & filter intent...',
      'Running PostgreSQL + pgvector hybrid search...',
      'Verifying catalog records & writing answer...',
    ],
    secondsUnit: (s) => `${s}s`,
    matchesLabel: (n) => `${n} ${n === 1 ? 'match' : 'matches'}`,
    readAiAnalysis: 'Read AI Analysis',
    applyFiltersBtn: 'Apply Filters to Catalog',
    queryAnalysisTitle: 'Query Analysis (SQL + pgvector)',
    tryAgainBtn: 'Try Again',
    errorOccurred: 'Error occurred',
    fetchProductsError: (m) => `Could not load products: ${m}`,
    dbConnectError: (m) => `Could not connect to server/database: ${m}`,
    missingVectorsNotice: (total, embedded) =>
      `${embedded} of ${total} products have ready vectors. Complete missing vectors for full semantic search.`,
    completeVectorsBtn: 'Complete Vectors',
    embeddingNotice: (m) => `Semantic search notice (showing keyword + SQL results): ${m}`,
    aiSettingsTitle: 'Model & Connection Settings',
    aiSettingsSub: 'Switch the search and AI Assistant engine at runtime without restarting the server.',
    closeDialog: 'Close dialog',
    openaiCompatible: 'OpenAI Compatible',
    ollamaLegend: 'Ollama (Local Server)',
    openaiLegend: 'OpenAI Compatible REST API',
    llmModelLabel: 'Language Model',
    geminiLlmLabel: 'Language Model (Interactions API)',
    embedModelLabel: 'Embedding Model (768-D)',
    apiKeyPlaceholder: 'Enter new API key (leave blank to keep existing)',
    openaiKeyPlaceholder: 'sk-... (leave blank to keep existing)',
    keySaved: (masked) => `(Saved: ${masked})`,
    keyNotSet: '(Not set)',
    geminiNote:
      'Note: gemini-embedding-001 outputs 768-D vectors with RETRIEVAL_DOCUMENT / RETRIEVAL_QUERY task types.',
    appearanceTheme: 'Appearance Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    testConnectionBtn: 'Test Connection',
    reindexBtn: 'Rebuild Vectors',
    cancelBtn: 'Cancel',
    saveSettingsBtn: 'Save Settings',
    settingsLoadError: (m) => `Could not load model settings: ${m}`,
    settingsSaved: (prov) =>
      `Engine updated to "${prov}". If you switched embedding providers, click "Rebuild Vectors" to align existing embeddings.`,
    testingConnection: 'Testing embedding and language model connection...',
    testSuccess: (r) =>
      `Connection verified! Provider: ${r.provider.toUpperCase()} | LLM: ${r.llmModel} | Embed: ${r.embedModel} (${r.embeddingDimension}-D) · ${r.latencyMs} ms`,
    testFailed: (m) => `Connection test failed: ${m}`,
    reindexingMsg: 'Rebuilding product vectors with the active provider, please wait...',
    reindexingBanner: 'Building product vectors...',
    reindexDone: (res) =>
      `Updated 768-D vectors for ${res.updated}/${res.totalProcessed} products (${res.provider.toUpperCase()} / ${res.embedModel}).`,
    reindexFailed: (m) => `Vector rebuild failed: ${m}`,
    addProductTitle: 'Add New Product',
    addProductSub: 'Saved to PostgreSQL with an automatic 768-D semantic search vector.',
    fieldName: 'Product Name *',
    fieldNamePh: 'e.g. Organic Roasted Almond Butter',
    fieldBrand: 'Brand *',
    fieldBrandPh: 'e.g. EgeDoğa',
    fieldManufacturer: 'Manufacturer *',
    fieldManufacturerPh: 'e.g. Aegean Organic Foods Co.',
    fieldOrigin: 'Origin / Country *',
    fieldOriginPh: 'Turkey',
    fieldBarcode: 'Barcode (13 Digits) *',
    generateBtn: 'Generate',
    generateBarcodeTitle: 'Generate random 13-digit barcode',
    fieldPrice: 'Price (TL) *',
    fieldWeight: 'Weight (Grams) *',
    fieldOrders: 'Initial Order Count',
    fieldImageUrl: 'Image URL (Optional)',
    fieldIngredients: 'Ingredients (Comma-separated) *',
    fieldIngredientsPh: 'roasted almonds, sunflower oil, sea salt',
    fieldDesc: 'Product Description *',
    fieldDescPh: 'Describe taste, serving ideas, and highlights...',
    saveProductBtn: 'Save & Vectorize Product',
    productAddedSuccess: (name) => `"${name}" was added and its 768-D search vector was saved.`,
    originDatalist: [
      'Turkey',
      'Greece',
      'Italy',
      'Germany',
      'Spain',
      'Belgium',
      'France',
      'Japan',
      'Netherlands',
      'United Kingdom',
    ],
    defaultNetworkError:
      'The AI service is temporarily unreachable or experiencing high traffic. Please wait a few seconds and try again.',
  },

  tr: {
    pageTitle: 'RAGora — Hibrit Arama & RAG Katalog',
    toggleFilters: 'Filtreleri Aç/Kapat',
    brandHome: 'RAGora Ana Sayfa',
    brandSubtitle: 'Hibrit Arama & RAG Katalog',
    searchPlaceholder: 'Aradığınız ürün, marka, içindekiler veya barkodu yazınız...',
    searchAria: 'Katalogda ara',
    clearSearch: 'Aramayı temizle',
    searchBtn: 'Ara',
    languageSwitcher: 'Dil Seçimi',
    modelSettingsTitle: 'Model ve Bağlantı Ayarları',
    modelSettingsBtn: 'Model Ayarları',
    addProductBtn: 'Ürün Ekle',
    switchTheme: 'Temayı Değiştir',
    switchToDark: 'Koyu temaya geç',
    switchToLight: 'Açık temaya geç',
    dismiss: 'Gizle',
    dismissHeroAria: 'Tanıtım şeridini gizle',
    heroEyebrow: 'HİBRİT ARAMA & RAG KATALOĞU',
    heroTitle: "İçeriğe Göre Akıllı Arama Yapın veya AI Asistan'a Sorun",
    heroDesc:
      '500 ürünlük gıda kataloğunda doğal dille arama yapın, palm yağı ve alerjenleri anında eleyin.',
    heroTryLabel: 'Hızlı dene:',
    heroChip0: 'Doğal arı ürünleri',
    heroChip0Query: 'Doğal arı ürünleri',
    heroChip1: 'Palm yağsız 200 TL altı kahvaltılık',
    heroChip1Query: 'İçinde palm yağı olmayan 200 TL altı ekmeğe sürmelik kahvaltılıklar',
    heroChip2: 'Çölyak dostu atıştırmalık',
    heroChip2Query: 'Çölyak hastaları için 150 TL altı glutensiz atıştırmalıklar',
    heroProductsCount: (n) => `${n} Ürün`,
    heroStat1Sub: '16 kategori · 10 ülke',
    heroStat2Sub: '768-D anlamsal arama',
    heroStat3Sub: 'Doğrulanmış yanıtlar',
    heroOpenAssistant: 'AI Asistanı Aç',
    filtersAria: 'Ürün Filtreleri',
    filtersTitle: 'Filtreler',
    resetBtn: 'Temizle',
    quickIngredientsTitle: 'Hızlı İçerik Filtreleri',
    presetPalmFree: 'Palm Yağı İçermesin',
    presetSugarFree: 'Şeker İçermesin',
    presetGlutenFree: 'Gluten İçermesin',
    originTitle: 'Menşei / Üretim Yeri',
    loading: 'Yükleniyor...',
    searching: 'Aranıyor...',
    showAll: 'Tümünü göster',
    showAllPlus: (n) => `Tümünü göster (+${n})`,
    showLess: 'Daha az göster',
    noOrigins: 'Henüz ülke verisi yok.',
    facetsLoadError: 'Filtreler yüklenemedi.',
    priceRangeTitle: 'Fiyat Aralığı (TL)',
    minPlaceholder: 'En Az',
    maxPlaceholder: 'En Çok',
    minPriceAria: 'Minimum fiyat',
    maxPriceAria: 'Maksimum fiyat',
    under150: '150 TL altı',
    under200: '200 TL altı',
    over200: '200 TL+',
    minOrdersTitle: 'Minimum Sipariş',
    minOrdersPlaceholder: 'Örn: 20',
    minOrdersAria: 'Minimum sipariş adedi',
    orders20Plus: '20+ sipariş',
    customIngredientsTitle: 'İçerik Ekle / Hariç Tut',
    excludeLabel: 'İçermesin (Negatif)',
    excludePlaceholder: 'Örn: soya, glikoz...',
    includeLabel: 'İçersin (Pozitif)',
    includePlaceholder: 'Örn: fındık, zeytinyağı...',
    addBtn: 'Ekle',
    weightTitle: 'Ağırlık (Gram)',
    minWeightPlaceholder: 'Min g',
    maxWeightPlaceholder: 'Max g',
    minWeightAria: 'Minimum ağırlık',
    maxWeightAria: 'Maksimum ağırlık',
    dateAddedTitle: 'Eklenme Tarihi',
    dateAfterAria: 'Başlangıç eklenme tarihi',
    last7Days: 'Son 7 Gün',
    last30Days: 'Son 1 Ay',
    last90Days: 'Son 3 Ay',
    brandBarcodeTitle: 'Marka, Üretici & Barkod',
    brandPlaceholder: 'Marka (örn: HellenicGrove)',
    brandAria: 'Marka',
    manufacturerPlaceholder: 'Üretici firma',
    manufacturerAria: 'Üretici firma',
    barcodePlaceholder: 'Barkod (örn: 869...)',
    barcodeAria: 'Barkod',
    catalogHeading: 'Ürün Kataloğu',
    searchResultsHeading: (q) => `"${q}" Arama Sonuçları`,
    showingRange: (total, start, end) => `${total} üründen ${start}–${end} arası gösteriliyor`,
    listingCount: (total) => `${total} ürün listeleniyor`,
    hybridBadge: 'Hibrit: pgvector + SQL',
    lexicalBadge: 'Kelime / SQL Modu',
    sortBy: 'Sırala',
    sortRelevance: 'Önerilen / Hibrit Skor',
    sortPopular: 'En Çok Sipariş Edilen',
    sortPriceAsc: 'En Düşük Fiyat',
    sortPriceDesc: 'En Yüksek Fiyat',
    sortNewest: 'En Yeni Eklenen',
    sortWeightDesc: 'Ağırlık (Yüksekten Düşüğe)',
    paginationAria: 'Sayfalama',
    prevPage: 'Önceki',
    nextPage: 'Sonraki',
    emptyTitle: 'Kriterlerinize uygun ürün bulunamadı',
    emptyDesc: 'Filtreleri esnetmeyi deneyebilir veya sağ alttaki AI Asistan üzerinden doğal dilde sorabilirsiniz.',
    clearAllFilters: 'Tüm Filtreleri Temizle',
    clearAllShort: 'Tümünü temizle',
    ordersCount: (n) => `${n} sipariş`,
    matchPct: (pct) => `%${pct} eşleşme`,
    matchTooltip: (kw, vec) => `Kelime: %${kw} · Anlamsal: %${vec}`,
    palmFree: 'Palm Yağı İçermez',
    palmHas: 'Palm Yağı İçerir',
    palmFreeShort: 'Palm yağsız',
    palmHasShort: 'Palm yağlı',
    viewDetails: 'İncele',
    askAssistant: 'Asistana Sor',
    askAboutProductPrompt: (barcode) =>
      `Barkodu ${barcode} olan ürünün üreticisi, içindekileri ve detayları nedir?`,
    askSimilarProductPrompt: (barcode, name) =>
      `Barkodu ${barcode} olan "${name}" ürünü hakkında bilgi ver ve benzer alternatifler varsa öner.`,
    productDetailTitle: 'Ürün Detayı',
    originBadge: (o) => `Menşei: ${o}`,
    gs1BarcodeLabel: '13 Haneli GS1 Barkod',
    noDescription: 'Açıklama bulunmuyor.',
    fullIngredients: 'Tüm İçindekiler',
    statManufacturer: 'Üretici Firma',
    statBrand: 'Marka',
    statOrigin: 'Menşei / Ülke',
    statWeight: 'Ağırlık',
    statWeightVal: (g) => `${g} gram`,
    statOrders: 'Toplam Sipariş',
    statOrdersVal: (n) => `${n} adet`,
    statDateAdded: 'Eklenme Tarihi',
    closeBtn: 'Kapat',
    askAssistantAboutThis: 'Bu Ürün Hakkında Asistana Sor',
    chipSearch: (q) => `Arama: "${q}"`,
    chipOrigin: (o) => `Menşei: ${o}`,
    chipExclude: (i) => `İçermeyen: ${i}`,
    chipInclude: (i) => `İçeren: ${i}`,
    chipPrice: (min, max) => `Fiyat: ${min || '0'} – ${max || '∞'} TL`,
    chipOrders: (n) => `Sipariş ≥ ${n}`,
    chipWeight: (min, max) => `Ağırlık: ${min || '0'} – ${max || '∞'} g`,
    chipDate: (d) => `Tarih ≥ ${d}`,
    chipBrand: (b) => `Marka: ${b}`,
    chipManufacturer: (m) => `Üretici: ${m}`,
    chipBarcode: (b) => `Barkod: ${b}`,
    removeChipAria: (label) => `${label} kaldır`,
    assistantTitle: 'AI Asistan',
    clearChatTitle: 'Sohbeti Temizle',
    closeAssistantTitle: 'AI Asistanı Kapat',
    openAssistantAria: 'AI Asistanı Aç',
    calloutLabel: 'AI Asistan · Soru Sor',
    chatWelcome:
      'Merhaba! Doğal dilde sorduğunuz soruları katalogdaki 500 gerçek ürün, içerik ve fiyat verisiyle anında eşleştiriyorum.',
    chatInputAria: 'AI Asistana soru sor',
    chatPlaceholder: 'Örn: Palm yağsız 200 TL altı kahvaltılık veya doğal bal öner...',
    composerHint: 'Enter ile gönder · Shift+Enter yeni satır',
    sendBtn: 'Gönder',
    quickPrompts: [
      {
        kicker: 'Kahvaltılık · Palm Yağsız',
        text: '200 TL altı ekmeğe sürmelik palm yağsız ürünler',
        prompt: 'İçinde palm yağı olmayan 200 TL altı ekmeğe sürmelik kahvaltılıklar',
      },
      {
        kicker: 'Özel Beslenme · Glutensiz',
        text: 'Çölyak dostu 150 TL altı glutensiz atıştırmalıklar',
        prompt: 'Çölyak hastaları için 150 TL altı glutensiz atıştırmalıklar',
      },
      {
        kicker: 'Menşei & Popülerlik',
        text: "20'den fazla sipariş edilmiş Yunan malı ürünler",
        prompt: "20'den fazla sipariş edilmiş Yunan malı ürünler",
      },
      {
        kicker: 'Barkod Doğrulama',
        text: '8690123456002 barkodlu ürünün üreticisi ve içeriği',
        prompt: 'Barkodu 8690123456002 olan ürünün üreticisi ve içeriği nedir?',
      },
    ],
    ragLoadingTitle: 'AI Asistan katalogda arıyor',
    ragSteps: [
      'Sorgu ve filtre niyeti çözümleniyor...',
      'PostgreSQL ve pgvector hibrit araması çalışıyor...',
      'Katalog kayıtları doğrulanıp yanıt hazırlanıyor...',
    ],
    secondsUnit: (s) => `${s} sn`,
    matchesLabel: (n) => `${n} eşleşme`,
    readAiAnalysis: 'AI Detaylı Metin Yanıtını Oku',
    applyFiltersBtn: 'Bu Filtreleri Kataloğa Uygula',
    queryAnalysisTitle: 'Sorgu Analizi (SQL + pgvector)',
    tryAgainBtn: 'Tekrar Dene',
    errorOccurred: 'Hata oluştu',
    fetchProductsError: (m) => `Ürünler alınamadı: ${m}`,
    dbConnectError: (m) => `Sunucu/Veritabanı bağlantısı kurulamadı: ${m}`,
    missingVectorsNotice: (total, embedded) =>
      `${total} üründen ${embedded} tanesinin vektörü hazır. Anlamsal arama için eksik vektörleri tamamlayabilirsiniz.`,
    completeVectorsBtn: 'Vektörleri Tamamla',
    embeddingNotice: (m) => `Anlamsal arama uyarısı (kelime + SQL sonuçları gösteriliyor): ${m}`,
    aiSettingsTitle: 'Model & Bağlantı Ayarları',
    aiSettingsSub: 'Arama ve AI Asistan motorunu sunucuyu yeniden başlatmadan değiştirebilirsiniz.',
    closeDialog: 'Pencereyi Kapat',
    openaiCompatible: 'OpenAI Uyumlu',
    ollamaLegend: 'Ollama (Yerel Sunucu)',
    openaiLegend: 'OpenAI Uyumlu REST API',
    llmModelLabel: 'Dil Modeli',
    geminiLlmLabel: 'Dil Modeli (Interactions API)',
    embedModelLabel: 'Embedding Modeli (768 boyut)',
    apiKeyPlaceholder: 'Yeni API anahtarı girin (boş bırakılırsa mevcut korunur)',
    openaiKeyPlaceholder: 'sk-... (boş bırakılırsa mevcut korunur)',
    keySaved: (masked) => `(Kayıtlı: ${masked})`,
    keyNotSet: '(Tanımlı değil)',
    geminiNote:
      'Bilgi: 768 boyutlu çıktı veren güncel gemini-embedding-001 modeli RETRIEVAL_DOCUMENT / RETRIEVAL_QUERY görev türleriyle kullanılır.',
    appearanceTheme: 'Görünüm Teması',
    themeSystem: 'Sistem',
    themeLight: 'Açık',
    themeDark: 'Koyu',
    testConnectionBtn: 'Bağlantıyı Test Et',
    reindexBtn: 'Vektörleri Yeniden Oluştur',
    cancelBtn: 'Vazgeç',
    saveSettingsBtn: 'Ayarları Kaydet',
    settingsLoadError: (m) => `Model ayarları alınamadı: ${m}`,
    settingsSaved: (prov) =>
      `Motor "${prov}" olarak güncellendi. Farklı bir embedding sağlayıcısına geçtiyseniz "Vektörleri Yeniden Oluştur" butonuna basmanız önerilir.`,
    testingConnection: 'Embedding ve dil modeli bağlantısı test ediliyor...',
    testSuccess: (r) =>
      `Bağlantı başarılı! Sağlayıcı: ${r.provider.toUpperCase()} | Model: ${r.llmModel} | Embedding: ${r.embedModel} (${r.embeddingDimension} boyut) · ${r.latencyMs} ms`,
    testFailed: (m) => `Bağlantı testi başarısız: ${m}`,
    reindexingMsg: 'Ürün vektörleri aktif sağlayıcıyla yeniden oluşturuluyor, lütfen bekleyin...',
    reindexingBanner: 'Ürün vektörleri oluşturuluyor...',
    reindexDone: (res) =>
      `${res.updated}/${res.totalProcessed} ürünün 768 boyutlu vektörü güncellendi (${res.provider.toUpperCase()} / ${res.embedModel}).`,
    reindexFailed: (m) => `Vektör güncelleme hatası: ${m}`,
    addProductTitle: 'Yeni Ürün Ekle',
    addProductSub: "Ürün PostgreSQL'e kaydedilir ve 768 boyutlu arama vektörü otomatik oluşturulur.",
    fieldName: 'Ürün Adı *',
    fieldNamePh: 'Örn: Organik Kavrulmuş Badem Ezmesi',
    fieldBrand: 'Marka *',
    fieldBrandPh: 'Örn: EgeDoğa',
    fieldManufacturer: 'Üretici Firma *',
    fieldManufacturerPh: 'Örn: İzmir Doğal Gıda A.Ş.',
    fieldOrigin: 'Menşei / Ülke *',
    fieldOriginPh: 'Türkiye',
    fieldBarcode: 'Barkod (13 Hane) *',
    generateBtn: 'Üret',
    generateBarcodeTitle: 'Rastgele 13 haneli barkod üret',
    fieldPrice: 'Fiyat (TL) *',
    fieldWeight: 'Ağırlık (Gram) *',
    fieldOrders: 'Başlangıç Sipariş Adedi',
    fieldImageUrl: 'Görsel URL (İsteğe bağlı)',
    fieldIngredients: 'İçindekiler (Virgülle ayırın) *',
    fieldIngredientsPh: 'kavrulmuş badem, ayçiçek yağı, deniz tuzu',
    fieldDesc: 'Ürün Açıklaması *',
    fieldDescPh: 'Ürünün tadı, kullanım alanı ve öne çıkan özelliklerini yazın...',
    saveProductBtn: 'Ürünü Kaydet ve Vektörle',
    productAddedSuccess: (name) => `"${name}" eklendi ve 768 boyutlu arama vektörü kaydedildi.`,
    originDatalist: [
      'Türkiye',
      'Yunanistan',
      'İtalya',
      'Almanya',
      'İspanya',
      'Belçika',
      'Fransa',
      'Japonya',
      'Hollanda',
      'İngiltere',
    ],
    defaultNetworkError:
      'Yapay zeka servisi şu an yoğunluk yaşıyor veya geçici olarak ulaşılamıyor. Lütfen birkaç saniye bekleyip tekrar deneyin.',
  },
};

function getStoredLang() {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'tr' ? 'tr' : 'en';
  } catch {
    return 'en';
  }
}

const state = {
  lang: getStoredLang(),
  q: '',
  origins: new Set(),
  allOrigins: [],
  showAllOrigins: false,
  excludeIngredients: [],
  includeIngredients: [],
  minPrice: '',
  maxPrice: '',
  minOrders: '',
  minWeight: '',
  maxWeight: '',
  dateAfter: '',
  brand: '',
  manufacturer: '',
  barcode: '',
  sort: 'relevance',
  page: 1,
  limit: 24,
  totalPages: 1,
  products: [],
  total: 0,
  catalogTotalCount: 500,
  searchMode: 'sql_filter',
  aiConfig: null,
  dbHealth: null,
  chatHistory: [],
  chatBusy: false,
  assistantOpen: false,
};

const els = {
  langSwitch: document.getElementById('langSwitch'),
  heroStrip: document.getElementById('heroStrip'),
  dismissHeroBtn: document.getElementById('dismissHeroBtn'),
  heroDemoChips: document.getElementById('heroDemoChips'),
  heroProductCount: document.getElementById('heroProductCount'),
  heroOpenAssistantBtn: document.getElementById('heroOpenAssistantBtn'),

  workspace: document.getElementById('workspace'),
  catalogMain: document.getElementById('catalogMain'),
  filtersSidebar: document.getElementById('filtersSidebar'),
  mobileFilterToggle: document.getElementById('mobileFilterToggle'),
  mobileFilterBackdrop: document.getElementById('mobileFilterBackdrop'),
  searchForm: document.getElementById('searchForm'),
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),

  openAiSettingsBtn: document.getElementById('openAiSettingsBtn'),
  aiStatusDot: document.getElementById('aiStatusDot'),
  aiStatusLabel: document.getElementById('aiStatusLabel'),
  openAddProductBtn: document.getElementById('openAddProductBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),

  activeFilterCount: document.getElementById('activeFilterCount'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  originFacets: document.getElementById('originFacets'),
  toggleAllOriginsBtn: document.getElementById('toggleAllOriginsBtn'),
  excludePresetPills: document.getElementById('excludePresetPills'),
  excludeIngredientInput: document.getElementById('excludeIngredientInput'),
  addExcludeBtn: document.getElementById('addExcludeBtn'),
  activeExcludeTags: document.getElementById('activeExcludeTags'),
  includeIngredientInput: document.getElementById('includeIngredientInput'),
  addIncludeBtn: document.getElementById('addIncludeBtn'),
  activeIncludeTags: document.getElementById('activeIncludeTags'),
  minPriceInput: document.getElementById('minPriceInput'),
  maxPriceInput: document.getElementById('maxPriceInput'),
  minOrdersInput: document.getElementById('minOrdersInput'),
  minWeightInput: document.getElementById('minWeightInput'),
  maxWeightInput: document.getElementById('maxWeightInput'),
  dateAfterInput: document.getElementById('dateAfterInput'),
  brandInput: document.getElementById('brandInput'),
  manufacturerInput: document.getElementById('manufacturerInput'),
  barcodeInput: document.getElementById('barcodeInput'),

  ingredientsAccordion: document.getElementById('ingredientsAccordion'),
  weightAccordion: document.getElementById('weightAccordion'),
  dateAccordion: document.getElementById('dateAccordion'),
  brandAccordion: document.getElementById('brandAccordion'),

  systemBanner: document.getElementById('systemBanner'),
  catalogHeading: document.getElementById('catalogHeading'),
  resultMeta: document.getElementById('resultMeta'),
  searchModeBadge: document.getElementById('searchModeBadge'),
  sortSelect: document.getElementById('sortSelect'),
  activeFilterChips: document.getElementById('activeFilterChips'),
  productGrid: document.getElementById('productGrid'),
  paginationBar: document.getElementById('paginationBar'),

  assistantLauncher: document.getElementById('assistantLauncher'),
  assistantCallout: document.getElementById('assistantCallout'),
  calloutTriggerBtn: document.getElementById('calloutTriggerBtn'),
  toggleAssistantBtn: document.getElementById('toggleAssistantBtn'),
  assistantBackdrop: document.getElementById('assistantBackdrop'),
  assistantPanel: document.getElementById('assistantPanel'),
  assistantEngineMeta: document.getElementById('assistantEngineMeta'),
  clearChatBtn: document.getElementById('clearChatBtn'),
  closeAssistantBtn: document.getElementById('closeAssistantBtn'),
  chatMessages: document.getElementById('chatMessages'),
  chatWelcomeText: document.getElementById('chatWelcomeText'),
  promptSuggestions: document.getElementById('promptSuggestions'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  chatSendBtn: document.getElementById('chatSendBtn'),

  aiSettingsDialog: document.getElementById('aiSettingsDialog'),
  aiSettingsForm: document.getElementById('aiSettingsForm'),
  ollamaBaseUrl: document.getElementById('ollamaBaseUrl'),
  ollamaLlmModel: document.getElementById('ollamaLlmModel'),
  ollamaEmbedModel: document.getElementById('ollamaEmbedModel'),
  geminiApiKey: document.getElementById('geminiApiKey'),
  geminiKeyStatus: document.getElementById('geminiKeyStatus'),
  geminiLlmModel: document.getElementById('geminiLlmModel'),
  geminiEmbedModel: document.getElementById('geminiEmbedModel'),
  openaiApiKey: document.getElementById('openaiApiKey'),
  openaiKeyStatus: document.getElementById('openaiKeyStatus'),
  openaiBaseUrl: document.getElementById('openaiBaseUrl'),
  openaiLlmModel: document.getElementById('openaiLlmModel'),
  openaiEmbedModel: document.getElementById('openaiEmbedModel'),
  testAiBtn: document.getElementById('testAiBtn'),
  reindexEmbeddingsBtn: document.getElementById('reindexEmbeddingsBtn'),
  aiSettingsFeedback: document.getElementById('aiSettingsFeedback'),

  addProductDialog: document.getElementById('addProductDialog'),
  addProductForm: document.getElementById('addProductForm'),
  originDatalist: document.getElementById('originDatalist'),
  newBarcodeInput: document.getElementById('newBarcodeInput'),
  generateBarcodeBtn: document.getElementById('generateBarcodeBtn'),
  saveProductBtn: document.getElementById('saveProductBtn'),
  addProductFeedback: document.getElementById('addProductFeedback'),

  productDetailDialog: document.getElementById('productDetailDialog'),
  detailBrandOrigin: document.getElementById('detailBrandOrigin'),
  detailProductTitle: document.getElementById('detailProductTitle'),
  productDetailBody: document.getElementById('productDetailBody'),
};

let activeRagLoader = null;
let calloutHideTimer = null;
let supportsDisplayTransition;

// ==========================================================================
// i18n & Yardımcı Fonksiyonlar
// ==========================================================================

function t(key, ...args) {
  const dict = I18N[state.lang] || I18N.en;
  const val = dict[key] ?? I18N.en[key];
  if (typeof val === 'function') return val(...args);
  return val ?? key;
}

const priceFmtEn = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const priceFmtTr = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dateFmtEn = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const dateFmtTr = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

function formatPrice(val) {
  const fmt = state.lang === 'tr' ? priceFmtTr : priceFmtEn;
  return `${fmt.format(Number(val || 0))} TL`;
}

function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return (state.lang === 'tr' ? dateFmtTr : dateFmtEn).format(d);
}

function formatProviderName(provider) {
  const p = String(provider || '').toLowerCase();
  if (p === 'gemini') return 'Gemini';
  if (p === 'openai') return 'OpenAI';
  if (p === 'ollama') return 'Ollama';
  return provider ? String(provider).toUpperCase() : 'AI';
}

function daysAgoIso(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function foldTr(text) {
  return String(text || '')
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

function hasPalmOil(ingredients) {
  if (!Array.isArray(ingredients)) return false;
  return ingredients.some((item) => {
    const f = foldTr(item);
    return f.includes('palm') || f.includes('palmiye');
  });
}

function isSamePresetIngredient(a, b) {
  const fa = foldTr(a);
  const fb = foldTr(b);
  if (fa === fb) return true;
  const groups = [
    ['palm', 'palm oil', 'palm yagi', 'palmiye yagi'],
    ['sugar', 'seker'],
    ['gluten'],
  ];
  return groups.some((g) => g.includes(fa) && g.includes(fb));
}

function displayIngredientLabel(term) {
  const f = foldTr(term);
  if (state.lang === 'tr') {
    if (f === 'palm oil' || f === 'palm') return 'palm yağı';
    if (f === 'sugar') return 'şeker';
    return term;
  }
  if (f === 'palm yagi' || f === 'palmiye yagi' || f === 'palm') return 'palm oil';
  if (f === 'seker') return 'sugar';
  return term;
}

function getOriginDisplayLabel(canonicalOrigin) {
  const found = state.allOrigins.find((o) => (o.value || o.origin) === canonicalOrigin);
  if (found && found.label) return found.label;
  if (state.lang === 'tr') return canonicalOrigin;
  const fallbackMap = {
    'Türkiye': 'Turkey',
    'İtalya': 'Italy',
    'Yunanistan': 'Greece',
    'Almanya': 'Germany',
    'Belçika': 'Belgium',
    'İspanya': 'Spain',
    'Japonya': 'Japan',
    'Fransa': 'France',
    'Hollanda': 'Netherlands',
    'İngiltere': 'United Kingdom',
    'İsviçre': 'Switzerland',
  };
  return fallbackMap[canonicalOrigin] || canonicalOrigin;
}

function stripLeadingBrand(name, brand) {
  const rawName = String(name || '').trim();
  const rawBrand = String(brand || '').trim();
  if (!rawName || !rawBrand) return rawName;

  const foldedName = foldTr(rawName);
  const foldedBrand = foldTr(rawBrand);
  if (!foldedBrand || !foldedName.startsWith(foldedBrand)) {
    return rawName;
  }

  const nextChar = rawName.slice(rawBrand.length, rawBrand.length + 1);
  if (nextChar && !/^[\s\-–—:|,/()]+$/.test(nextChar)) {
    return rawName;
  }

  return rawName.slice(rawBrand.length).replace(/^[\s\-–—:|,/]+/, '').trim();
}

function isImeComposing(event) {
  return Boolean(event.isComposing || event.keyCode === 229);
}

function debounce(fn, delay = 280) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

async function apiJson(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch {
    const netErr = new Error(t('defaultNetworkError'));
    netErr.retryable = true;
    netErr.code = 'AI_TIMEOUT';
    throw netErr;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || t('defaultNetworkError'));
    err.status = res.status;
    err.code = data.code || 'API_ERROR';
    err.retryable = data.retryable !== false;
    throw err;
  }
  return data;
}

// ==========================================================================
// Dil Değiştirici (EN Varsayılan | TR Anlık Geçiş)
// ==========================================================================

function renderPromptSuggestions() {
  if (!els.promptSuggestions) return;
  els.promptSuggestions.textContent = '';
  const items = t('quickPrompts');
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggestion-chip';
    btn.dataset.prompt = item.prompt;

    const kicker = document.createElement('span');
    kicker.className = 'suggestion-kicker';
    kicker.textContent = item.kicker;

    const text = document.createElement('span');
    text.className = 'suggestion-text';
    text.textContent = item.text;

    btn.append(kicker, text);
    els.promptSuggestions.appendChild(btn);
  }
}

function renderOriginDatalist() {
  if (!els.originDatalist) return;
  els.originDatalist.textContent = '';
  for (const country of t('originDatalist')) {
    const opt = document.createElement('option');
    opt.value = country;
    els.originDatalist.appendChild(opt);
  }
}

function applyLanguageToDom() {
  document.documentElement.lang = state.lang;
  document.title = t('pageTitle');

  if (els.langSwitch) {
    els.langSwitch.querySelectorAll('[data-lang]').forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const translated = t(key);
    if (typeof translated === 'string') {
      el.textContent = translated;
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const translated = t(el.dataset.i18nPlaceholder);
    if (typeof translated === 'string') el.placeholder = translated;
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const translated = t(el.dataset.i18nAria);
    if (typeof translated === 'string') el.setAttribute('aria-label', translated);
  });

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const translated = t(el.dataset.i18nTitle);
    if (typeof translated === 'string') el.title = translated;
  });

  // Hero demo chip queries
  if (els.heroDemoChips) {
    els.heroDemoChips.querySelectorAll('[data-hero-idx]').forEach((btn) => {
      const idx = btn.dataset.heroIdx;
      const queryKey = `heroChip${idx}Query`;
      btn.dataset.heroQuery = t(queryKey);
    });
  }

  if (els.heroProductCount) {
    els.heroProductCount.textContent = t('heroProductsCount', state.catalogTotalCount);
  }

  renderPromptSuggestions();
  renderOriginDatalist();

  if (state.aiConfig) {
    renderAiStatus(state.aiConfig, state.dbHealth);
  }
}

async function setLanguage(nextLang) {
  const normalized = nextLang === 'tr' ? 'tr' : 'en';
  if (normalized === state.lang) return;

  state.lang = normalized;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, normalized);
  } catch { }

  applyLanguageToDom();
  renderFilterTagsAndChips();
  await Promise.all([loadFacets(), loadProducts({ resetPage: false })]);
}

// ==========================================================================
// Dialog Light-Dismiss Yedeği & Açık/Koyu Tema Yönetimi
// ==========================================================================

function setupDialogs() {
  const dialogs = document.querySelectorAll('dialog.app-dialog');

  dialogs.forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) {
          dialog.close();
        }
      });
    }
  });
}

const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

function getSystemScheme() {
  return darkMediaQuery.matches ? 'dark' : 'light';
}

function getStoredScheme() {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' || val === 'system' ? val : null;
  } catch {
    return null;
  }
}

function getRenderedScheme() {
  const stored = getStoredScheme() || 'light';
  return stored === 'system' ? getSystemScheme() : stored;
}

function applyScheme(value) {
  const normalized = value === 'dark' || value === 'system' ? value : 'light';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    if (normalized === 'dark') meta.content = 'dark';
    else if (normalized === 'system') meta.content = 'light dark';
    else meta.content = 'light';
  }
  document.documentElement.dataset.theme =
    normalized === 'system' ? getSystemScheme() : normalized;
  syncThemeRadios();
}

function setThemePreference(mode) {
  const normalized = mode === 'dark' || mode === 'system' ? mode : 'light';
  try {
    localStorage.setItem('color-scheme', normalized);
  } catch { }
  applyScheme(normalized);
}

function syncThemeRadios() {
  const stored = getStoredScheme() || 'light';
  document.querySelectorAll('input[name="themeScheme"]').forEach((input) => {
    input.checked = input.value === stored;
  });
}

function setupThemeToggle() {
  applyScheme(getStoredScheme() || 'light');

  els.themeToggleBtn.addEventListener('click', () => {
    const target = getRenderedScheme() === 'dark' ? 'light' : 'dark';
    setThemePreference(target);
  });

  document.querySelectorAll('input[name="themeScheme"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        setThemePreference(e.target.value);
      }
    });
  });

  darkMediaQuery.addEventListener('change', () => {
    if (getStoredScheme() === 'system') {
      applyScheme('system');
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
      applyScheme(getStoredScheme() || 'light');
    } else if (event.key === LANG_STORAGE_KEY) {
      setLanguage(getStoredLang());
    }
  });
}

// ==========================================================================
// Yerel Kategori SVG Yedeği & GS1 Barkod Çizici
// ==========================================================================

function getProductVisualTheme(product) {
  const hay = foldTr(`${product.name} ${product.name_tr || ''} ${product.description}`);
  let iconType = 'snack';

  if (
    hay.includes('zeytinyagi') ||
    hay.includes('olive oil') ||
    hay.includes('zeytin') ||
    hay.includes('olive') ||
    hay.includes('sirke') ||
    hay.includes('vinegar') ||
    hay.includes('sos') ||
    hay.includes('sauce')
  ) {
    iconType = 'bottle';
  } else if (
    hay.includes('cikolata') ||
    hay.includes('chocolate') ||
    hay.includes('kakao') ||
    hay.includes('cocoa') ||
    hay.includes('gofret') ||
    hay.includes('wafer') ||
    hay.includes('biskuvi') ||
    hay.includes('biscuit')
  ) {
    iconType = 'chocolate';
  } else if (
    hay.includes('kahve') ||
    hay.includes('coffee') ||
    hay.includes('espresso') ||
    hay.includes('matcha') ||
    hay.includes('cay') ||
    hay.includes('tea') ||
    hay.includes('sut') ||
    hay.includes('milk')
  ) {
    iconType = 'cup';
  } else if (hay.includes('peynir') || hay.includes('feta') || hay.includes('cheese')) {
    iconType = 'cheese';
  } else if (
    hay.includes('bal') ||
    hay.includes('honey') ||
    hay.includes('recel') ||
    hay.includes('jam') ||
    hay.includes('ezme') ||
    hay.includes('butter') ||
    hay.includes('spread') ||
    hay.includes('krema') ||
    hay.includes('pesto') ||
    hay.includes('tapenade')
  ) {
    iconType = 'jar';
  } else if (
    hay.includes('makarna') ||
    hay.includes('pasta') ||
    hay.includes('eriste') ||
    hay.includes('noodle') ||
    hay.includes('musli') ||
    hay.includes('muesli') ||
    hay.includes('granola') ||
    hay.includes('kraker') ||
    hay.includes('cracker') ||
    hay.includes('flour')
  ) {
    iconType = 'grain';
  }

  return { iconType };
}

function createCategorySvg(iconType, strokeColor = 'currentColor') {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', strokeColor);
  svg.setAttribute('stroke-width', '2.1');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('media-artwork');

  const addPath = (d) => {
    const p = document.createElementNS(svgNS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  };

  if (iconType === 'bottle') {
    addPath('M27 8h10v6l6 8v30a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V22l6-8V8z');
    addPath('M21 30h22');
    addPath('M27 38c3-4 7-4 10 0');
  } else if (iconType === 'jar') {
    addPath('M20 14h24v6H20z');
    addPath('M18 20h28a4 4 0 0 1 4 4v26a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V24a4 4 0 0 1 4-4z');
    addPath('M22 32h20v12H22z');
  } else if (iconType === 'chocolate') {
    addPath('M16 12h32v40H16z');
    addPath('M16 25h32M16 38h32M32 12v40');
  } else if (iconType === 'cup') {
    addPath('M16 24h26v18a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10V24z');
    addPath('M42 28h5a5 5 0 0 1 0 10h-5');
    addPath('M24 14c0 3 2 3 2 6M32 12c0 3 2 3 2 6');
  } else if (iconType === 'cheese') {
    addPath('M10 42L36 16l18 10v20H10z');
    addPath('M10 42h44');
    addPath('M26 36a3 3 0 1 0 0.01 0M39 34a2.5 2.5 0 1 0 0.01 0');
  } else if (iconType === 'grain') {
    addPath('M32 52V14');
    addPath('M32 22c-8-2-10-8-10-8s8-2 10 6');
    addPath('M32 22c8-2 10-8 10-8s-8-2-10 6');
    addPath('M32 34c-9-2-11-9-11-9s9-2 11 7');
    addPath('M32 34c9-2 11-9 11-9s-9-2-11 7');
  } else {
    addPath('M16 18h32l4 32H12l4-32z');
    addPath('M24 18a8 8 0 0 1 16 0');
    addPath('M26 32h12M28 40h8');
  }

  return svg;
}

function createBarcodeSvg(code) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '128');
  svg.setAttribute('height', '32');
  svg.setAttribute('viewBox', '0 0 132 34');
  svg.setAttribute('aria-hidden', 'true');

  const digits = String(code || '8690000000000');
  let x = 2;
  for (let i = 0; i < digits.length; i += 1) {
    const val = (digits.charCodeAt(i) % 4) + 1;
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', '2');
    rect.setAttribute('width', String(val === 4 ? 3 : val === 1 ? 1.5 : 2));
    rect.setAttribute('height', '30');
    rect.setAttribute('fill', 'currentColor');
    svg.appendChild(rect);
    x += val + 2.2;

    const thin = document.createElementNS(svgNS, 'rect');
    thin.setAttribute('x', String(x));
    thin.setAttribute('y', '2');
    thin.setAttribute('width', '1.2');
    thin.setAttribute('height', '30');
    thin.setAttribute('fill', 'currentColor');
    svg.appendChild(thin);
    x += 3.2;
  }
  return svg;
}

function createNoticeIconSvg() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('chat-notice-icon');

  const circle = document.createElementNS(svgNS, 'circle');
  circle.setAttribute('cx', '12');
  circle.setAttribute('cy', '12');
  circle.setAttribute('r', '10');

  const line1 = document.createElementNS(svgNS, 'line');
  line1.setAttribute('x1', '12');
  line1.setAttribute('y1', '8');
  line1.setAttribute('x2', '12');
  line1.setAttribute('y2', '12');

  const line2 = document.createElementNS(svgNS, 'line');
  line2.setAttribute('x1', '12');
  line2.setAttribute('y1', '16');
  line2.setAttribute('x2', '12.01');
  line2.setAttribute('y2', '16');

  svg.append(circle, line1, line2);
  return svg;
}

// ==========================================================================
// Veri Çekme, Durum Rozetleri ve Fasetler
// ==========================================================================

function buildQueryParams() {
  const params = new URLSearchParams();
  params.set('lang', state.lang);
  if (state.q.trim()) params.set('q', state.q.trim());
  if (state.origins.size > 0) params.set('origin', [...state.origins].join(','));
  if (state.excludeIngredients.length > 0) params.set('exclude_ingredients', state.excludeIngredients.join(','));
  if (state.includeIngredients.length > 0) params.set('include_ingredients', state.includeIngredients.join(','));
  if (state.minPrice !== '') params.set('min_price', state.minPrice);
  if (state.maxPrice !== '') params.set('max_price', state.maxPrice);
  if (state.minOrders !== '') params.set('min_orders', state.minOrders);
  if (state.minWeight !== '') params.set('min_weight', state.minWeight);
  if (state.maxWeight !== '') params.set('max_weight', state.maxWeight);
  if (state.dateAfter) params.set('date_after', state.dateAfter);
  if (state.brand.trim()) params.set('brand', state.brand.trim());
  if (state.manufacturer.trim()) params.set('manufacturer', state.manufacturer.trim());
  if (state.barcode.trim()) params.set('barcode', state.barcode.trim());
  if (state.sort) params.set('sort', state.sort);
  params.set('page', String(state.page || 1));
  params.set('limit', String(state.limit || 24));
  return params;
}

async function loadHealthAndAi() {
  try {
    const health = await apiJson('/api/health');
    state.aiConfig = health.ai;
    state.dbHealth = health.db;
    renderAiStatus(health.ai, health.db);

    if (health.db && health.db.totalProducts > 0) {
      state.catalogTotalCount = health.db.totalProducts;
      if (els.heroProductCount) {
        els.heroProductCount.textContent = t('heroProductsCount', state.catalogTotalCount);
      }
    }

    if (health.db && health.db.totalProducts > 0 && health.db.embeddedProducts < health.db.totalProducts) {
      showSystemBanner(
        t('missingVectorsNotice', health.db.totalProducts, health.db.embeddedProducts),
        false,
        { label: t('completeVectorsBtn'), action: () => triggerReindex(true) }
      );
    } else {
      hideSystemBanner();
    }
  } catch (err) {
    showSystemBanner(t('dbConnectError', err.message), true);
  }
}

function renderAiStatus(aiConfig, dbHealth) {
  if (!aiConfig) return;
  const labels = {
    ollama: `Local · ${aiConfig.ollama.llmModel}`,
    gemini: `Gemini · ${aiConfig.gemini.llmModel}`,
    openai: `OpenAI · ${aiConfig.openai.llmModel}`,
  };
  const embedModels = {
    ollama: aiConfig.ollama.embedModel,
    gemini: aiConfig.gemini.embedModel,
    openai: aiConfig.openai.embedModel,
  };

  const fullLabel = labels[aiConfig.provider] || t('modelSettingsBtn');
  const modelOnly = fullLabel.includes('· ') ? fullLabel.split('· ')[1] : fullLabel;

  els.aiStatusLabel.textContent = fullLabel;
  els.openAiSettingsBtn.title = `${t('modelSettingsTitle')} (${fullLabel})`;
  els.assistantEngineMeta.textContent = `${aiConfig.provider.toUpperCase()} · ${modelOnly} · ${embedModels[aiConfig.provider]}`;
  els.assistantEngineMeta.title = els.assistantEngineMeta.textContent;

  const needsKey =
    (aiConfig.provider === 'gemini' && !aiConfig.gemini.hasApiKey) ||
    (aiConfig.provider === 'openai' && !aiConfig.openai.hasApiKey);
  const missingVectors = dbHealth && dbHealth.totalProducts > 0 && dbHealth.embeddedProducts === 0;

  els.aiStatusDot.classList.toggle('warn', Boolean(needsKey || missingVectors));
}

function showSystemBanner(message, isError = false, actionBtn = null) {
  const text = String(message || '').trim();
  if (!text) {
    hideSystemBanner();
    return;
  }
  els.systemBanner.textContent = '';
  els.systemBanner.classList.toggle('error', isError);
  const span = document.createElement('span');
  span.textContent = text;
  els.systemBanner.appendChild(span);

  if (actionBtn) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-primary';
    btn.textContent = actionBtn.label;
    btn.addEventListener('click', actionBtn.action);
    els.systemBanner.appendChild(btn);
  }
  els.systemBanner.hidden = false;
}

function hideSystemBanner() {
  els.systemBanner.hidden = true;
  els.systemBanner.textContent = '';
}

async function loadFacets() {
  try {
    const facets = await apiJson(`/api/products/facets?lang=${state.lang}`);
    renderOriginFacets(facets.origins || [], true);
  } catch {
    els.originFacets.textContent = '';
    const p = document.createElement('p');
    p.className = 'muted-small';
    p.textContent = t('facetsLoadError');
    els.originFacets.appendChild(p);
    els.toggleAllOriginsBtn.hidden = true;
  }
}

let lastOriginFacetsSignature = '';

function renderOriginFacets(origins, forceRender = false) {
  state.allOrigins = Array.isArray(origins) ? origins : [];
  const sig = JSON.stringify([
    state.lang,
    state.showAllOrigins,
    [...state.origins].sort(),
    state.allOrigins.map((o) => [o.value || o.origin, o.label || o.origin, o.count]),
  ]);

  if (!forceRender && sig === lastOriginFacetsSignature && els.originFacets.querySelector('input[type="checkbox"]')) {
    syncOriginCheckboxes();
    return;
  }
  lastOriginFacetsSignature = sig;

  els.originFacets.textContent = '';
  if (state.allOrigins.length === 0) {
    const p = document.createElement('p');
    p.className = 'muted-small';
    p.textContent = t('noOrigins');
    els.originFacets.appendChild(p);
    els.toggleAllOriginsBtn.hidden = true;
    return;
  }

  let visibleOrigins = state.allOrigins;
  let hiddenCount = 0;

  if (!state.showAllOrigins && state.allOrigins.length > ORIGIN_PREVIEW_LIMIT) {
    const firstSlice = state.allOrigins.slice(0, ORIGIN_PREVIEW_LIMIT);
    const firstKeys = new Set(firstSlice.map((o) => o.value || o.origin));
    const checkedExtras = state.allOrigins.filter(
      (o) => !firstKeys.has(o.value || o.origin) && state.origins.has(o.value || o.origin)
    );
    visibleOrigins = [...firstSlice, ...checkedExtras];
    hiddenCount = state.allOrigins.length - visibleOrigins.length;
  }

  for (const item of visibleOrigins) {
    const value = item.value || item.origin;
    const displayLabel = item.label || item.origin;

    const label = document.createElement('label');
    label.className = 'filter-check';

    const left = document.createElement('span');
    left.className = 'filter-check-main';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = value;
    input.checked = state.origins.has(value);
    input.addEventListener('change', () => {
      if (input.checked) state.origins.add(value);
      else state.origins.delete(value);
      loadProducts();
    });

    const text = document.createElement('span');
    text.textContent = displayLabel;

    left.append(input, text);

    const count = document.createElement('span');
    count.className = 'facet-count';
    count.textContent = String(item.count);

    label.append(left, count);
    els.originFacets.appendChild(label);
  }

  if (state.allOrigins.length > ORIGIN_PREVIEW_LIMIT) {
    els.toggleAllOriginsBtn.hidden = false;
    els.toggleAllOriginsBtn.textContent = state.showAllOrigins
      ? t('showLess')
      : t('showAllPlus', hiddenCount);
  } else {
    els.toggleAllOriginsBtn.hidden = true;
  }
}

// ==========================================================================
// Katalog Yükleme, Ürün Kartları ve Sayfalama
// ==========================================================================

async function loadProducts({ resetPage = true } = {}) {
  if (resetPage) {
    state.page = 1;
  }
  renderFilterTagsAndChips();
  els.resultMeta.textContent = t('searching');

  try {
    const params = buildQueryParams();
    const data = await apiJson(`/api/products?${params.toString()}`);

    state.products = data.products || [];
    state.total = data.total || 0;
    state.page = data.page || 1;
    state.limit = data.limit || 24;
    state.totalPages = data.totalPages || 1;
    state.searchMode = data.searchMode || 'sql_filter';

    if (data.facets && Array.isArray(data.facets.origins)) {
      renderOriginFacets(data.facets.origins);
    }

    els.catalogHeading.textContent = state.q.trim()
      ? t('searchResultsHeading', state.q.trim())
      : t('catalogHeading');

    const startIdx = state.total > 0 ? (state.page - 1) * state.limit + 1 : 0;
    const endIdx = Math.min(state.page * state.limit, state.total);
    els.resultMeta.textContent =
      state.total > state.limit
        ? t('showingRange', state.total, startIdx, endIdx)
        : t('listingCount', state.total);

    if (state.q.trim()) {
      els.searchModeBadge.hidden = false;
      if (state.searchMode === 'hybrid') {
        els.searchModeBadge.textContent = t('hybridBadge');
        els.searchModeBadge.classList.remove('warn');
      } else {
        els.searchModeBadge.textContent = t('lexicalBadge');
        els.searchModeBadge.classList.add('warn');
      }
    } else {
      els.searchModeBadge.hidden = true;
    }

    if (data.embeddingWarning) {
      showSystemBanner(t('embeddingNotice', data.embeddingWarning), false);
    }

    renderFilterTagsAndChips();
    renderProductGrid(state.products);
    renderPagination();
  } catch (err) {
    els.resultMeta.textContent = t('errorOccurred');
    showSystemBanner(t('fetchProductsError', err.message), true);
  }
}

function goToPage(targetPage) {
  const clamped = Math.min(Math.max(Number(targetPage) || 1, 1), state.totalPages);
  if (clamped === state.page) return;
  state.page = clamped;
  loadProducts({ resetPage: false });
  if (els.catalogMain) {
    els.catalogMain.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderPagination() {
  if (!els.paginationBar) return;
  els.paginationBar.textContent = '';

  if (state.total <= state.limit || state.totalPages <= 1) {
    els.paginationBar.hidden = true;
    return;
  }

  els.paginationBar.hidden = false;

  const controls = document.createElement('div');
  controls.className = 'pagination-controls';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'page-btn';
  prevBtn.textContent = t('prevPage');
  prevBtn.disabled = state.page <= 1;
  prevBtn.addEventListener('click', () => goToPage(state.page - 1));
  controls.appendChild(prevBtn);

  const pagesToShow = new Set([1, state.totalPages]);
  for (let p = state.page - 2; p <= state.page + 2; p += 1) {
    if (p >= 1 && p <= state.totalPages) pagesToShow.add(p);
  }
  const sortedPages = [...pagesToShow].sort((a, b) => a - b);

  let prevNum = 0;
  for (const num of sortedPages) {
    if (prevNum && num - prevNum > 1) {
      const dots = document.createElement('span');
      dots.className = 'page-ellipsis';
      dots.setAttribute('aria-hidden', 'true');
      dots.textContent = '…';
      controls.appendChild(dots);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `page-btn${num === state.page ? ' active' : ''}`;
    btn.textContent = String(num);
    if (num === state.page) btn.setAttribute('aria-current', 'page');
    btn.addEventListener('click', () => goToPage(num));
    controls.appendChild(btn);
    prevNum = num;
  }

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'page-btn';
  nextBtn.textContent = t('nextPage');
  nextBtn.disabled = state.page >= state.totalPages;
  nextBtn.addEventListener('click', () => goToPage(state.page + 1));
  controls.appendChild(nextBtn);

  const startIdx = (state.page - 1) * state.limit + 1;
  const endIdx = Math.min(state.page * state.limit, state.total);
  const info = document.createElement('span');
  info.className = 'pagination-info';
  info.textContent = t('showingRange', state.total, startIdx, endIdx);

  els.paginationBar.append(controls, info);
}

function renderProductGrid(products) {
  els.productGrid.textContent = '';

  if (!products || products.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';

    const h3 = document.createElement('h3');
    h3.textContent = t('emptyTitle');

    const p = document.createElement('p');
    p.textContent = t('emptyDesc');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-primary';
    btn.textContent = t('clearAllFilters');
    btn.addEventListener('click', resetAllFilters);

    empty.append(h3, p, btn);
    els.productGrid.appendChild(empty);
    return;
  }

  for (const product of products) {
    els.productGrid.appendChild(createProductCard(product));
  }
}

function createProductCard(product) {
  const article = document.createElement('article');
  article.className = 'product-card';

  const visual = getProductVisualTheme(product);
  const palmPresent = hasPalmOil(product.ingredients);

  // 1. Top 4:3 Image Area
  const media = document.createElement('div');
  media.className = 'card-media';
  media.addEventListener('click', () => openProductDetail(product));

  const appendFallbackIcon = () => {
    const mediaIcon = document.createElement('span');
    mediaIcon.className = 'card-media-icon';
    mediaIcon.appendChild(createCategorySvg(visual.iconType, 'currentColor'));
    media.prepend(mediaIcon);
  };

  if (product.image_url) {
    const img = document.createElement('img');
    img.className = 'card-media-img';
    img.src = product.image_url;
    img.alt = product.name;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener(
      'error',
      () => {
        img.remove();
        appendFallbackIcon();
      },
      { once: true }
    );
    media.appendChild(img);
  } else {
    appendFallbackIcon();
  }

  const mediaOrigin = document.createElement('span');
  mediaOrigin.className = 'card-media-origin';
  mediaOrigin.textContent = product.origin;
  media.appendChild(mediaOrigin);

  if (state.q.trim() && Number(product.hybrid_score) > 0) {
    const scoreBadge = document.createElement('span');
    scoreBadge.className = 'card-media-score';
    scoreBadge.title = t(
      'matchTooltip',
      Math.round((product.keyword_score || 0) * 100),
      Math.round((product.vector_score || 0) * 100)
    );
    scoreBadge.textContent = t('matchPct', Math.round(product.hybrid_score * 100));
    media.appendChild(scoreBadge);
  }

  // 2. Card Body
  const body = document.createElement('div');
  body.className = 'card-body';

  const h3 = document.createElement('h3');
  h3.className = 'card-title';
  const titleBtn = document.createElement('button');
  titleBtn.type = 'button';
  titleBtn.className = 'card-trigger';
  const cleanName = stripLeadingBrand(product.name, product.brand);
  titleBtn.title = cleanName ? `${product.brand} ${cleanName}` : product.brand;

  const brandStrong = document.createElement('strong');
  brandStrong.className = 'card-brand-inline';
  brandStrong.textContent = product.brand;
  titleBtn.append(brandStrong);
  if (cleanName) {
    titleBtn.append(document.createTextNode(cleanName));
  }
  titleBtn.addEventListener('click', () => openProductDetail(product));
  h3.appendChild(titleBtn);

  const priceBlock = document.createElement('div');
  priceBlock.className = 'card-price-block';

  const priceEl = document.createElement('span');
  priceEl.className = 'card-price';
  priceEl.textContent = formatPrice(product.price);

  const statsSpan = document.createElement('span');
  statsSpan.className = 'card-stats';
  statsSpan.textContent = `${product.weight_grams} g · ${t('ordersCount', product.order_count)}`;

  priceBlock.append(priceEl, statsSpan);

  const infoFooter = document.createElement('div');
  infoFooter.className = 'card-info-footer';

  const palmBadge = document.createElement('span');
  palmBadge.className = `status-badge ${palmPresent ? 'palm-has' : 'palm-free'}`;
  palmBadge.textContent = palmPresent ? t('palmHas') : t('palmFree');
  infoFooter.appendChild(palmBadge);

  const ingredients = Array.isArray(product.ingredients) ? product.ingredients : [];
  if (ingredients.length > 0) {
    const ingLine = document.createElement('p');
    ingLine.className = 'card-ingredients-line';
    const joined = ingredients.join(', ');
    ingLine.title = joined;
    ingLine.textContent = joined;
    infoFooter.appendChild(ingLine);
  }

  const footer = document.createElement('div');
  footer.className = 'card-actions';

  const detailBtn = document.createElement('button');
  detailBtn.type = 'button';
  detailBtn.className = 'btn btn-outline';
  detailBtn.textContent = t('viewDetails');
  detailBtn.addEventListener('click', () => openProductDetail(product));

  const askBtn = document.createElement('button');
  askBtn.type = 'button';
  askBtn.className = 'btn btn-brand-soft';
  askBtn.textContent = t('askAssistant');
  askBtn.addEventListener('click', () => {
    openAssistant();
    sendAssistantPrompt(t('askAboutProductPrompt', product.barcode));
  });

  footer.append(detailBtn, askBtn);

  body.append(h3, priceBlock, infoFooter, footer);
  article.append(media, body);
  return article;
}

// ==========================================================================
// 2-Column Editorial Product Detail Modal
// ==========================================================================

function openProductDetail(product) {
  const palmPresent = hasPalmOil(product.ingredients);
  const visual = getProductVisualTheme(product);
  const cleanTitle = stripLeadingBrand(product.name, product.brand) || product.name;

  els.detailBrandOrigin.textContent = product.brand;
  els.detailProductTitle.textContent = cleanTitle;
  els.productDetailBody.textContent = '';

  const layout = document.createElement('div');
  layout.className = 'detail-layout';

  const mediaCol = document.createElement('div');
  mediaCol.className = 'detail-media-col';

  const heroWrap = document.createElement('div');
  heroWrap.className = 'detail-hero-wrap';

  const appendHeroFallback = () => {
    const fallback = document.createElement('span');
    fallback.className = 'card-media-icon';
    fallback.appendChild(createCategorySvg(visual.iconType, 'currentColor'));
    heroWrap.appendChild(fallback);
  };

  if (product.image_url) {
    const heroImg = document.createElement('img');
    heroImg.className = 'detail-hero-img';
    heroImg.src = product.image_url;
    heroImg.alt = product.name;
    heroImg.addEventListener(
      'error',
      () => {
        heroImg.remove();
        appendHeroFallback();
      },
      { once: true }
    );
    heroWrap.appendChild(heroImg);
  } else {
    appendHeroFallback();
  }

  const mediaBadges = document.createElement('div');
  mediaBadges.className = 'detail-media-badges';

  const originBadge = document.createElement('span');
  originBadge.className = 'detail-origin-badge';
  originBadge.textContent = t('originBadge', product.origin);

  const palmBadge = document.createElement('span');
  palmBadge.className = `status-badge ${palmPresent ? 'palm-has' : 'palm-free'}`;
  palmBadge.textContent = palmPresent ? t('palmHas') : t('palmFree');

  mediaBadges.append(originBadge, palmBadge);

  const barcodeBox = document.createElement('div');
  barcodeBox.className = 'barcode-visual';
  const barcodeLeft = document.createElement('div');
  const bLabel = document.createElement('small');
  bLabel.className = 'muted-small';
  bLabel.textContent = t('gs1BarcodeLabel');
  const codeEl = document.createElement('code');
  codeEl.textContent = product.barcode;
  barcodeLeft.append(bLabel, codeEl);
  barcodeBox.append(barcodeLeft, createBarcodeSvg(product.barcode));

  mediaCol.append(heroWrap, mediaBadges, barcodeBox);

  const infoCol = document.createElement('div');
  infoCol.className = 'detail-info-col';

  const priceHeader = document.createElement('div');
  priceHeader.className = 'detail-price-header';
  const priceVal = document.createElement('span');
  priceVal.className = 'detail-price-value';
  priceVal.textContent = formatPrice(product.price);
  const priceSub = document.createElement('span');
  priceSub.className = 'detail-price-sub tabular-nums';
  priceSub.textContent = `${product.weight_grams} g · ${t('ordersCount', product.order_count)}`;
  priceHeader.append(priceVal, priceSub);

  const desc = document.createElement('p');
  desc.className = 'detail-description';
  desc.textContent = product.description || t('noDescription');

  const ingSection = document.createElement('div');
  const ingTitle = document.createElement('h3');
  ingTitle.className = 'detail-ingredients-title';
  ingTitle.textContent = t('fullIngredients');

  const ingList = document.createElement('div');
  ingList.className = 'ingredient-chips';
  (product.ingredients || []).forEach((ing) => {
    const chip = document.createElement('span');
    const isPalm = foldTr(ing).includes('palm') || foldTr(ing).includes('palmiye');
    chip.className = `ingredient-chip${isPalm ? ' palm-highlight' : ''}`;
    chip.textContent = ing;
    ingList.appendChild(chip);
  });
  ingSection.append(ingTitle, ingList);

  const statsGrid = document.createElement('div');
  statsGrid.className = 'detail-grid';

  const stats = [
    [t('statManufacturer'), product.manufacturer],
    [t('statBrand'), product.brand],
    [t('statOrigin'), product.origin],
    [t('statWeight'), t('statWeightVal', product.weight_grams)],
    [t('statOrders'), t('statOrdersVal', product.order_count)],
    [t('statDateAdded'), formatDate(product.created_at)],
  ];

  for (const [label, value] of stats) {
    const box = document.createElement('div');
    box.className = 'detail-stat';
    const sm = document.createElement('small');
    sm.textContent = label;
    const st = document.createElement('strong');
    st.textContent = value;
    box.append(sm, st);
    statsGrid.appendChild(box);
  }

  infoCol.append(priceHeader, desc, ingSection, statsGrid);
  layout.append(mediaCol, infoCol);

  const footer = document.createElement('div');
  footer.className = 'dialog-footer';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn-subtle';
  closeBtn.textContent = t('closeBtn');
  closeBtn.addEventListener('click', () => els.productDetailDialog.close());

  const askBtn = document.createElement('button');
  askBtn.type = 'button';
  askBtn.className = 'btn btn-primary';
  askBtn.textContent = t('askAssistantAboutThis');
  askBtn.addEventListener('click', () => {
    els.productDetailDialog.close();
    openAssistant();
    sendAssistantPrompt(t('askSimilarProductPrompt', product.barcode, product.name));
  });

  footer.append(closeBtn, askBtn);
  els.productDetailBody.append(layout, footer);
  els.productDetailDialog.showModal();
}

// ==========================================================================
// Filtre Yönetimi, Aktif Etiketler ve Katalog Senkronizasyonu
// ==========================================================================

function renderFilterTagsAndChips() {
  els.activeExcludeTags.textContent = '';
  state.excludeIngredients.forEach((term) => {
    const shown = displayIngredientLabel(term);
    const tag = document.createElement('span');
    tag.className = 'filter-tag negative';
    tag.textContent = `✕ ${shown}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', t('removeChipAria', shown));
    btn.textContent = '×';
    btn.addEventListener('click', () => {
      state.excludeIngredients = state.excludeIngredients.filter((x) => x !== term);
      loadProducts();
    });
    tag.appendChild(btn);
    els.activeExcludeTags.appendChild(tag);
  });

  els.excludePresetPills.querySelectorAll('[data-exclude]').forEach((btn) => {
    const val = btn.dataset.exclude;
    const isActive = state.excludeIngredients.some((item) => isSamePresetIngredient(item, val));
    btn.classList.toggle('active', isActive);
  });

  els.activeIncludeTags.textContent = '';
  state.includeIngredients.forEach((term) => {
    const shown = displayIngredientLabel(term);
    const tag = document.createElement('span');
    tag.className = 'filter-tag';
    tag.textContent = `+ ${shown}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', t('removeChipAria', shown));
    btn.textContent = '×';
    btn.addEventListener('click', () => {
      state.includeIngredients = state.includeIngredients.filter((x) => x !== term);
      loadProducts();
    });
    tag.appendChild(btn);
    els.activeIncludeTags.appendChild(tag);
  });

  const chips = [];
  if (state.q.trim()) {
    chips.push({
      label: t('chipSearch', state.q.trim()),
      remove: () => {
        state.q = '';
        els.searchInput.value = '';
        els.clearSearchBtn.hidden = true;
      },
    });
  }
  state.origins.forEach((origin) => {
    chips.push({
      label: t('chipOrigin', getOriginDisplayLabel(origin)),
      remove: () => {
        state.origins.delete(origin);
        syncOriginCheckboxes();
      },
    });
  });
  state.excludeIngredients.forEach((ing) => {
    chips.push({
      label: t('chipExclude', displayIngredientLabel(ing)),
      remove: () => {
        state.excludeIngredients = state.excludeIngredients.filter((x) => x !== ing);
      },
    });
  });
  state.includeIngredients.forEach((ing) => {
    chips.push({
      label: t('chipInclude', displayIngredientLabel(ing)),
      remove: () => {
        state.includeIngredients = state.includeIngredients.filter((x) => x !== ing);
      },
    });
  });
  if (state.minPrice !== '' || state.maxPrice !== '') {
    chips.push({
      label: t('chipPrice', state.minPrice, state.maxPrice),
      remove: () => {
        state.minPrice = '';
        state.maxPrice = '';
        els.minPriceInput.value = '';
        els.maxPriceInput.value = '';
      },
    });
  }
  if (state.minOrders !== '') {
    chips.push({
      label: t('chipOrders', state.minOrders),
      remove: () => {
        state.minOrders = '';
        els.minOrdersInput.value = '';
      },
    });
  }
  if (state.minWeight !== '' || state.maxWeight !== '') {
    chips.push({
      label: t('chipWeight', state.minWeight, state.maxWeight),
      remove: () => {
        state.minWeight = '';
        state.maxWeight = '';
        els.minWeightInput.value = '';
        els.maxWeightInput.value = '';
      },
    });
  }
  if (state.dateAfter) {
    chips.push({
      label: t('chipDate', state.dateAfter),
      remove: () => {
        state.dateAfter = '';
        els.dateAfterInput.value = '';
      },
    });
  }
  if (state.brand.trim()) {
    chips.push({
      label: t('chipBrand', state.brand.trim()),
      remove: () => {
        state.brand = '';
        els.brandInput.value = '';
      },
    });
  }
  if (state.manufacturer.trim()) {
    chips.push({
      label: t('chipManufacturer', state.manufacturer.trim()),
      remove: () => {
        state.manufacturer = '';
        els.manufacturerInput.value = '';
      },
    });
  }
  if (state.barcode.trim()) {
    chips.push({
      label: t('chipBarcode', state.barcode.trim()),
      remove: () => {
        state.barcode = '';
        els.barcodeInput.value = '';
      },
    });
  }

  els.activeFilterCount.textContent = String(chips.length);
  els.activeFilterCount.hidden = chips.length === 0;

  els.activeFilterChips.textContent = '';
  els.activeFilterChips.hidden = chips.length === 0;

  chips.forEach((chip) => {
    const el = document.createElement('span');
    el.className = 'active-chip';
    el.textContent = chip.label;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '×';
    btn.setAttribute('aria-label', t('removeChipAria', chip.label));
    btn.addEventListener('click', () => {
      chip.remove();
      loadProducts();
    });
    el.appendChild(btn);
    els.activeFilterChips.appendChild(el);
  });

  if (chips.length > 0) {
    const clearAllBtn = document.createElement('button');
    clearAllBtn.type = 'button';
    clearAllBtn.className = 'clear-all-chips-btn';
    clearAllBtn.textContent = t('clearAllShort');
    clearAllBtn.addEventListener('click', resetAllFilters);
    els.activeFilterChips.appendChild(clearAllBtn);
  }
}

function syncOriginCheckboxes() {
  els.originFacets.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.checked = state.origins.has(cb.value);
  });
}

function resetAllFiltersQuietly() {
  state.q = '';
  state.origins.clear();
  state.excludeIngredients = [];
  state.includeIngredients = [];
  state.minPrice = '';
  state.maxPrice = '';
  state.minOrders = '';
  state.minWeight = '';
  state.maxWeight = '';
  state.dateAfter = '';
  state.brand = '';
  state.manufacturer = '';
  state.barcode = '';
  state.sort = 'relevance';

  els.searchInput.value = '';
  els.clearSearchBtn.hidden = true;
  els.minPriceInput.value = '';
  els.maxPriceInput.value = '';
  els.minOrdersInput.value = '';
  els.minWeightInput.value = '';
  els.maxWeightInput.value = '';
  els.dateAfterInput.value = '';
  els.brandInput.value = '';
  els.manufacturerInput.value = '';
  els.barcodeInput.value = '';
  els.sortSelect.value = 'relevance';
}

function resetAllFilters() {
  resetAllFiltersQuietly();
  syncOriginCheckboxes();
  loadProducts();
}

function applyExtractedFiltersToCatalog(extracted) {
  resetAllFiltersQuietly();
  if (extracted.origin) state.origins.add(extracted.origin);
  if (extracted.min_price !== null && extracted.min_price !== undefined) {
    state.minPrice = String(extracted.min_price);
    els.minPriceInput.value = state.minPrice;
  }
  if (extracted.max_price !== null && extracted.max_price !== undefined) {
    state.maxPrice = String(extracted.max_price);
    els.maxPriceInput.value = state.maxPrice;
  }
  if (extracted.min_orders !== null && extracted.min_orders !== undefined) {
    state.minOrders = String(extracted.min_orders);
    els.minOrdersInput.value = state.minOrders;
  }
  if (extracted.min_weight !== null && extracted.min_weight !== undefined) {
    state.minWeight = String(extracted.min_weight);
    els.minWeightInput.value = state.minWeight;
    if (els.weightAccordion) els.weightAccordion.open = true;
  }
  if (extracted.max_weight !== null && extracted.max_weight !== undefined) {
    state.maxWeight = String(extracted.max_weight);
    els.maxWeightInput.value = state.maxWeight;
    if (els.weightAccordion) els.weightAccordion.open = true;
  }
  if (Array.isArray(extracted.exclude_ingredients)) {
    state.excludeIngredients = [...extracted.exclude_ingredients];
    const hasCustomExclude = state.excludeIngredients.some(
      (item) =>
        !isSamePresetIngredient(item, 'palm oil') &&
        !isSamePresetIngredient(item, 'sugar') &&
        !isSamePresetIngredient(item, 'gluten')
    );
    if (hasCustomExclude && els.ingredientsAccordion) els.ingredientsAccordion.open = true;
  }
  if (Array.isArray(extracted.include_ingredients) && extracted.include_ingredients.length > 0) {
    state.includeIngredients = [...extracted.include_ingredients];
    if (els.ingredientsAccordion) els.ingredientsAccordion.open = true;
  }
  if (extracted.barcode) {
    state.barcode = extracted.barcode;
    els.barcodeInput.value = state.barcode;
    if (els.brandAccordion) els.brandAccordion.open = true;
  }
  if (extracted.brand) {
    state.brand = extracted.brand;
    els.brandInput.value = state.brand;
    if (els.brandAccordion) els.brandAccordion.open = true;
  }
  if (extracted.manufacturer) {
    state.manufacturer = extracted.manufacturer;
    els.manufacturerInput.value = state.manufacturer;
    if (els.brandAccordion) els.brandAccordion.open = true;
  }
  if (extracted.date_after) {
    state.dateAfter = extracted.date_after;
    els.dateAfterInput.value = state.dateAfter;
    if (els.dateAccordion) els.dateAccordion.open = true;
  }
  if (extracted.semantic_query) {
    state.q = extracted.semantic_query;
    els.searchInput.value = state.q;
    els.clearSearchBtn.hidden = false;
  }
  if (extracted.sort_by) {
    state.sort = extracted.sort_by;
    els.sortSelect.value = state.sort;
  }

  renderOriginFacets(state.allOrigins, true);
  loadProducts();

  if (els.catalogMain) {
    els.catalogMain.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (window.innerWidth <= 640) {
    closeAssistant();
  }
}

// ==========================================================================
// Mobil Filtre Çekmecesi & Sağ Alt Yüzen Popup AI Asistan
// ==========================================================================

function setMobileSidebarOpen(open) {
  els.filtersSidebar.classList.toggle('open', open);
  els.mobileFilterToggle.setAttribute('aria-expanded', String(open));
  if (els.mobileFilterBackdrop) {
    els.mobileFilterBackdrop.hidden = !open;
  }
}

function openAssistant() {
  state.assistantOpen = true;
  els.assistantPanel.removeAttribute('data-closing');
  els.assistantPanel.hidden = false;
  els.assistantPanel.setAttribute('aria-hidden', 'false');

  if (els.assistantLauncher) {
    els.assistantLauncher.classList.add('is-open');
    els.assistantLauncher.setAttribute('aria-hidden', 'true');
  }
  els.toggleAssistantBtn.classList.add('is-open');
  els.toggleAssistantBtn.setAttribute('aria-expanded', 'true');
  els.toggleAssistantBtn.tabIndex = -1;

  if (calloutHideTimer) {
    window.clearTimeout(calloutHideTimer);
    calloutHideTimer = null;
  }
  if (els.assistantCallout) {
    els.assistantCallout.classList.remove('is-visible');
  }
  if (els.assistantBackdrop) {
    els.assistantBackdrop.hidden = false;
  }
  setMobileSidebarOpen(false);
}

async function closeAssistant() {
  state.assistantOpen = false;
  if (els.assistantLauncher) {
    els.assistantLauncher.classList.remove('is-open');
    els.assistantLauncher.removeAttribute('aria-hidden');
  }
  els.toggleAssistantBtn.classList.remove('is-open');
  els.toggleAssistantBtn.setAttribute('aria-expanded', 'false');
  els.toggleAssistantBtn.tabIndex = 0;
  els.assistantPanel.setAttribute('aria-hidden', 'true');

  if (els.assistantBackdrop) {
    els.assistantBackdrop.hidden = true;
  }

  if (els.assistantPanel.hidden) return;

  if (canTransitionDisplay()) {
    els.assistantPanel.hidden = true;
    return;
  }

  els.assistantPanel.setAttribute('data-closing', '');
  const animations = els.assistantPanel.getAnimations();
  if (animations.length > 0) {
    await Promise.race([
      Promise.allSettled(animations.map((a) => a.finished)),
      new Promise((resolve) => setTimeout(resolve, 350)),
    ]);
  }
  if (els.assistantPanel.hasAttribute('data-closing')) {
    els.assistantPanel.removeAttribute('data-closing');
    els.assistantPanel.hidden = true;
  }
}

// ==========================================================================
// AI Asistan Sohbeti — Görsel Öncelikli Düzen, Katlanabilir Analiz & Akıllı Scroll
// ==========================================================================

function appendFormattedAnswer(container, text) {
  const lines = String(text || '').split(/\r?\n/);
  let currentUl = null;

  const appendInlineTokens = (parent, lineText) => {
    const parts = lineText.split(/(\*\*[^*]+\*\*)/g);
    parts.forEach((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = part.slice(2, -2);
        parent.appendChild(strong);
      } else if (part) {
        parent.appendChild(document.createTextNode(part));
      }
    });
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      currentUl = null;
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/) || line.match(/^\d+\.\s+(.*)$/);
    if (bulletMatch) {
      if (!currentUl) {
        currentUl = document.createElement('ul');
        container.appendChild(currentUl);
      }
      const li = document.createElement('li');
      appendInlineTokens(li, bulletMatch[1]);
      currentUl.appendChild(li);
    } else {
      currentUl = null;
      const p = document.createElement('p');
      appendInlineTokens(p, line);
      container.appendChild(p);
    }
  }
}

function scrollChatBottom() {
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

/**
 * Akıllı Scroll: Yeni asistan yanıtı geldiğinde en alta atmak yerine
 * yeni balonun üst başlangıcını sohbet penceresinin tepesine hizalar.
 */
function scrollMessageToTop(messageEl) {
  if (!messageEl) return;
  window.requestAnimationFrame(() => {
    const targetTop = Math.max(0, messageEl.offsetTop - 12);
    els.chatMessages.scrollTo({
      top: targetTop,
      behavior: 'smooth',
    });
  });
}

function appendUserMessage(text) {
  const wrap = document.createElement('div');
  wrap.className = 'chat-msg user';
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.textContent = text;
  wrap.appendChild(bubble);
  els.chatMessages.appendChild(wrap);
  scrollChatBottom();
}

function appendLoadingBubble() {
  const wrap = document.createElement('div');
  wrap.className = 'chat-msg assistant';

  const card = document.createElement('div');
  card.className = 'rag-loading-card';
  card.setAttribute('role', 'status');
  card.setAttribute('aria-live', 'polite');

  const progressBar = document.createElement('div');
  progressBar.className = 'rag-progress-bar';
  const progressFill = document.createElement('div');
  progressFill.className = 'rag-progress-fill';
  progressBar.appendChild(progressFill);

  const body = document.createElement('div');
  body.className = 'rag-loading-body';

  const topRow = document.createElement('div');
  topRow.className = 'rag-loading-top';

  const title = document.createElement('span');
  title.className = 'rag-loading-title';
  title.textContent = t('ragLoadingTitle');

  const timerEl = document.createElement('span');
  timerEl.className = 'rag-timer';
  timerEl.textContent = t('secondsUnit', '0.0');

  topRow.append(title, timerEl);

  const stepLabels = t('ragSteps');
  const stepsList = document.createElement('ol');
  stepsList.className = 'rag-steps';

  const stepItems = stepLabels.map((labelText, index) => {
    const li = document.createElement('li');
    li.className = `rag-step${index === 0 ? ' active' : ''}`;

    const dot = document.createElement('span');
    dot.className = 'rag-step-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = labelText;

    li.append(dot, text);
    stepsList.appendChild(li);
    return { li, dot };
  });

  body.append(topRow, stepsList);
  card.append(progressBar, body);
  wrap.appendChild(card);
  els.chatMessages.appendChild(wrap);
  scrollChatBottom();

  const startedAt = performance.now();
  const intervalId = window.setInterval(() => {
    const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
    timerEl.textContent = t('secondsUnit', elapsedSec);
  }, 100);

  const advanceToStep = (activeIndex) => {
    stepItems.forEach((item, idx) => {
      if (idx < activeIndex) {
        item.li.classList.remove('active');
        item.li.classList.add('done');
        item.dot.textContent = '✓';
      } else if (idx === activeIndex) {
        item.li.classList.add('active');
        item.li.classList.remove('done');
        item.dot.textContent = '';
      } else {
        item.li.classList.remove('active', 'done');
        item.dot.textContent = '';
      }
    });
  };

  const t1 = window.setTimeout(() => advanceToStep(1), 1300);
  const t2 = window.setTimeout(() => advanceToStep(2), 2900);

  return {
    remove() {
      window.clearInterval(intervalId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      wrap.remove();
    },
  };
}

function buildNoticeCard(message, retryPrompt, canRetry = true) {
  const card = document.createElement('div');
  card.className = 'chat-notice-card';
  card.setAttribute('role', 'status');

  const row = document.createElement('div');
  row.className = 'chat-notice-row';
  row.appendChild(createNoticeIconSvg());

  const textEl = document.createElement('span');
  textEl.textContent = message;
  row.appendChild(textEl);
  card.appendChild(row);

  if (canRetry && retryPrompt) {
    const actions = document.createElement('div');
    actions.className = 'chat-notice-actions';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'chat-retry-btn';
    retryBtn.textContent = t('tryAgainBtn');
    retryBtn.addEventListener('click', () => {
      sendAssistantPrompt(retryPrompt);
    });
    actions.appendChild(retryBtn);
    card.appendChild(actions);
  }

  return card;
}

function appendAssistantResponse(data, originalPrompt = '') {
  const wrap = document.createElement('div');
  wrap.className = 'chat-msg assistant';

  const products = Array.isArray(data.products) ? data.products : [];
  const hasProducts = products.length > 0;
  const answerText = String(data.answer || '').trim();

  // 1. Tek satırlık şık özet başlığı (ör. "22 matches · Gemini · 9.1s")
  if (data.meta) {
    const summaryBar = document.createElement('div');
    summaryBar.className = 'chat-summary-header';

    const mainSpan = document.createElement('span');
    mainSpan.className = 'chat-summary-main tabular-nums';

    const dot = document.createElement('span');
    dot.className = `chat-summary-dot${data.partialFallback ? ' fallback' : ''}`;
    dot.setAttribute('aria-hidden', 'true');

    const elapsedStr = ((data.meta.elapsedMs || 0) / 1000).toFixed(1);
    const matchesText = t('matchesLabel', data.meta.totalMatches ?? products.length);
    const providerText = formatProviderName(data.meta.provider);
    const timeText = t('secondsUnit', elapsedStr);

    mainSpan.append(dot, document.createTextNode(`${matchesText} · ${providerText} · ${timeText}`));
    summaryBar.appendChild(mainSpan);
    wrap.appendChild(summaryBar);
  }

  // 2. Akıllı Fallback Bilgi Bandı (ürünler bulundu ama Gemini özeti yoğunluktan üretilemediyse)
  if (data.partialFallback && data.aiNotice?.message) {
    wrap.appendChild(buildNoticeCard(data.aiNotice.message, originalPrompt, data.aiNotice.retryable !== false));
  }

  // 3. Görsel Öncelikli Ürün Kartları (hemen görünür)
  if (hasProducts) {
    const list = document.createElement('div');
    list.className = 'chat-products-list';

    products.slice(0, 6).forEach((product) => {
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'chat-product-card';
      cardBtn.addEventListener('click', () => openProductDetail(product));

      const thumbWrap = document.createElement('span');
      thumbWrap.className = 'chat-product-thumb-wrap';
      const visual = getProductVisualTheme(product);

      const appendThumbFallback = () => {
        thumbWrap.appendChild(createCategorySvg(visual.iconType, 'currentColor'));
      };

      if (product.image_url) {
        const img = document.createElement('img');
        img.className = 'chat-product-thumb';
        img.src = product.image_url;
        img.alt = product.name;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener(
          'error',
          () => {
            img.remove();
            appendThumbFallback();
          },
          { once: true }
        );
        thumbWrap.appendChild(img);
      } else {
        appendThumbFallback();
      }

      const info = document.createElement('div');
      info.className = 'chat-product-info';

      const title = document.createElement('div');
      title.className = 'chat-product-title';
      title.textContent = stripLeadingBrand(product.name, product.brand) || product.name;

      const sub = document.createElement('div');
      sub.className = 'chat-product-sub';
      const palmLabel = hasPalmOil(product.ingredients) ? t('palmHasShort') : t('palmFreeShort');
      sub.textContent = `${product.brand} · ${product.origin} · ${palmLabel}`;

      info.append(title, sub);

      const price = document.createElement('span');
      price.className = 'chat-product-price';
      price.textContent = formatPrice(product.price);

      cardBtn.append(thumbWrap, info, price);
      list.appendChild(cardBtn);
    });

    wrap.appendChild(list);

    // 4. Katlanabilir Metin Analizi (ürün kartları varsa varsayılan KAPALI)
    if (answerText) {
      const analysisDetails = document.createElement('details');
      analysisDetails.className = 'ai-analysis-accordion';

      const summary = document.createElement('summary');
      summary.textContent = t('readAiAnalysis');

      const body = document.createElement('div');
      body.className = 'ai-analysis-body';
      appendFormattedAnswer(body, answerText);

      analysisDetails.append(summary, body);
      wrap.appendChild(analysisDetails);
    }
  } else if (answerText) {
    // İstisna: Hiç görsel ürün kartı yoksa metin yanıtı varsayılan AÇIK gösterilir
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    appendFormattedAnswer(bubble, answerText);
    wrap.appendChild(bubble);
  }

  // 5. Kataloğa Uygula + Sorgu Analizi (SQL + pgvector)
  if (data.extractedFilters) {
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'assistant-filter-actions';

    const compactFilters = Object.fromEntries(
      Object.entries(data.extractedFilters).filter(([, v]) => {
        if (v === null || v === undefined) return false;
        if (Array.isArray(v) && v.length === 0) return false;
        return true;
      })
    );

    if (Object.keys(compactFilters).length > 0) {
      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn btn-sm btn-brand-soft apply-filters-btn';
      applyBtn.textContent = t('applyFiltersBtn');
      applyBtn.addEventListener('click', () => applyExtractedFiltersToCatalog(data.extractedFilters));
      actionsWrap.appendChild(applyBtn);
    }

    const details = document.createElement('details');
    details.className = 'extracted-filters-box';

    const summary = document.createElement('summary');
    summary.textContent = t('queryAnalysisTitle');

    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(compactFilters, null, 2);

    details.append(summary, pre);
    actionsWrap.appendChild(details);
    wrap.appendChild(actionsWrap);
  }

  els.chatMessages.appendChild(wrap);
  scrollMessageToTop(wrap);
}

function appendAssistantError(message, retryPrompt = '', retryable = true) {
  const wrap = document.createElement('div');
  wrap.className = 'chat-msg assistant';
  wrap.appendChild(buildNoticeCard(message || t('defaultNetworkError'), retryPrompt, retryable));
  els.chatMessages.appendChild(wrap);
  scrollMessageToTop(wrap);
}

async function sendAssistantPrompt(rawMessage) {
  const message = String(rawMessage || '').trim();
  if (!message || state.chatBusy) return;

  state.chatBusy = true;
  els.chatSendBtn.disabled = true;
  els.chatInput.value = '';

  appendUserMessage(message);
  if (activeRagLoader) {
    activeRagLoader.remove();
    activeRagLoader = null;
  }
  const loader = appendLoadingBubble();
  activeRagLoader = loader;

  try {
    const data = await apiJson('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        lang: state.lang,
        history: state.chatHistory.slice(-6),
      }),
    });

    loader.remove();
    if (activeRagLoader === loader) activeRagLoader = null;
    appendAssistantResponse(data, message);

    state.chatHistory.push({ role: 'user', content: message });
    if (data.answer) {
      state.chatHistory.push({ role: 'assistant', content: data.answer });
    }
  } catch (err) {
    loader.remove();
    if (activeRagLoader === loader) activeRagLoader = null;
    appendAssistantError(err.message, message, err.retryable !== false);
  } finally {
    state.chatBusy = false;
    els.chatSendBtn.disabled = false;
    els.chatInput.focus();
  }
}

// ==========================================================================
// Model & Bağlantı Ayarları Modalı
// ==========================================================================

function showFeedback(el, text, type = '') {
  el.textContent = text;
  el.className = `feedback-box${type ? ` ${type}` : ''}`;
  el.hidden = false;
}

function hideFeedback(el) {
  el.hidden = true;
  el.textContent = '';
}

function toggleProviderPanels(selected) {
  document.querySelectorAll('[data-provider-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.providerPanel !== selected;
  });
}

async function openAiSettingsModal() {
  hideFeedback(els.aiSettingsFeedback);
  try {
    const cfg = await apiJson('/api/ai/config');
    state.aiConfig = cfg;

    document.querySelectorAll('input[name="provider"]').forEach((r) => {
      r.checked = r.value === cfg.provider;
    });
    toggleProviderPanels(cfg.provider);

    els.ollamaBaseUrl.value = cfg.ollama.baseUrl || '';
    els.ollamaLlmModel.value = cfg.ollama.llmModel || '';
    els.ollamaEmbedModel.value = cfg.ollama.embedModel || '';

    els.geminiApiKey.value = '';
    els.geminiKeyStatus.textContent = cfg.gemini.hasApiKey
      ? t('keySaved', cfg.gemini.apiKeyMasked)
      : t('keyNotSet');
    els.geminiLlmModel.value = cfg.gemini.llmModel || '';
    els.geminiEmbedModel.value = cfg.gemini.embedModel || '';

    els.openaiApiKey.value = '';
    els.openaiKeyStatus.textContent = cfg.openai.hasApiKey
      ? t('keySaved', cfg.openai.apiKeyMasked)
      : t('keyNotSet');
    els.openaiBaseUrl.value = cfg.openai.baseUrl || '';
    els.openaiLlmModel.value = cfg.openai.llmModel || '';
    els.openaiEmbedModel.value = cfg.openai.embedModel || '';

    syncThemeRadios();
    els.aiSettingsDialog.showModal();
  } catch (err) {
    showSystemBanner(t('settingsLoadError', err.message), true);
  }
}

async function saveAiSettings(event) {
  if (event) event.preventDefault();
  const provider = els.aiSettingsForm.querySelector('input[name="provider"]:checked')?.value || 'ollama';

  const payload = {
    provider,
    ollama: {
      baseUrl: els.ollamaBaseUrl.value.trim(),
      llmModel: els.ollamaLlmModel.value.trim(),
      embedModel: els.ollamaEmbedModel.value.trim(),
    },
    gemini: {
      apiKey: els.geminiApiKey.value.trim() || undefined,
      llmModel: els.geminiLlmModel.value.trim(),
      embedModel: els.geminiEmbedModel.value.trim(),
    },
    openai: {
      apiKey: els.openaiApiKey.value.trim() || undefined,
      baseUrl: els.openaiBaseUrl.value.trim(),
      llmModel: els.openaiLlmModel.value.trim(),
      embedModel: els.openaiEmbedModel.value.trim(),
    },
  };

  try {
    const res = await apiJson('/api/ai/config', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    state.aiConfig = res.config;
    renderAiStatus(res.config, state.dbHealth);
    showFeedback(els.aiSettingsFeedback, t('settingsSaved', res.config.provider.toUpperCase()), 'success');
    return true;
  } catch (err) {
    showFeedback(els.aiSettingsFeedback, err.message, 'error');
    return false;
  }
}

async function testAiConnection() {
  const saved = await saveAiSettings();
  if (!saved) return;

  els.testAiBtn.disabled = true;
  showFeedback(els.aiSettingsFeedback, t('testingConnection'), '');
  try {
    const report = await apiJson(`/api/ai/test?lang=${state.lang}`, { method: 'POST' });
    showFeedback(els.aiSettingsFeedback, t('testSuccess', report), 'success');
  } catch (err) {
    showFeedback(els.aiSettingsFeedback, t('testFailed', err.message), 'error');
  } finally {
    els.testAiBtn.disabled = false;
  }
}

async function triggerReindex(missingOnly = false) {
  els.reindexEmbeddingsBtn.disabled = true;
  if (els.aiSettingsDialog.open) {
    await saveAiSettings();
    showFeedback(els.aiSettingsFeedback, t('reindexingMsg'), '');
  } else {
    showSystemBanner(t('reindexingBanner'), false);
  }

  try {
    const res = await apiJson(`/api/products/reindex?missingOnly=${missingOnly}&lang=${state.lang}`, {
      method: 'POST',
    });
    const msg = t('reindexDone', res);
    if (els.aiSettingsDialog.open) {
      showFeedback(els.aiSettingsFeedback, msg, 'success');
    } else {
      hideSystemBanner();
    }
    await loadHealthAndAi();
  } catch (err) {
    if (els.aiSettingsDialog.open) {
      showFeedback(els.aiSettingsFeedback, t('reindexFailed', err.message), 'error');
    } else {
      showSystemBanner(t('reindexFailed', err.message), true);
    }
  } finally {
    els.reindexEmbeddingsBtn.disabled = false;
  }
}

// ==========================================================================
// Yeni Ürün Ekleme Modalı
// ==========================================================================

function generateRandomBarcode() {
  const prefix = '869';
  let rest = '';
  for (let i = 0; i < 10; i += 1) {
    rest += String(Math.floor(Math.random() * 10));
  }
  return prefix + rest;
}

async function handleAddProductSubmit(event) {
  event.preventDefault();
  hideFeedback(els.addProductFeedback);
  els.saveProductBtn.disabled = true;

  const formData = new FormData(els.addProductForm);
  const payload = {
    lang: state.lang,
    name: formData.get('name'),
    brand: formData.get('brand'),
    manufacturer: formData.get('manufacturer'),
    origin: formData.get('origin'),
    barcode: formData.get('barcode'),
    price: Number(formData.get('price')),
    weight_grams: Number(formData.get('weight_grams')),
    order_count: Number(formData.get('order_count') || 0),
    ingredients: String(formData.get('ingredients') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    description: formData.get('description'),
    image_url: String(formData.get('image_url') || '').trim() || undefined,
  };

  try {
    const res = await apiJson(`/api/products?lang=${state.lang}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    els.addProductForm.reset();
    if (res.embeddingWarning) {
      showFeedback(els.addProductFeedback, res.embeddingWarning, '');
    } else {
      showFeedback(els.addProductFeedback, t('productAddedSuccess', res.product.name), 'success');
    }

    await Promise.all([loadFacets(), loadProducts(), loadHealthAndAi()]);
    if (!res.embeddingWarning) {
      setTimeout(() => els.addProductDialog.close(), 850);
    }
  } catch (err) {
    showFeedback(els.addProductFeedback, err.message, 'error');
  } finally {
    els.saveProductBtn.disabled = false;
  }
}

// ==========================================================================
// Olay Bağlantıları ve Başlatma
// ==========================================================================

function bindEvents() {
  const debouncedLoad = debounce(loadProducts, 280);

  // EN | TR Dil Değiştirici
  if (els.langSwitch) {
    els.langSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lang]');
      if (!btn) return;
      setLanguage(btn.dataset.lang);
    });
  }

  // Hero Tanıtım Şeridi
  if (els.dismissHeroBtn && els.heroStrip) {
    els.dismissHeroBtn.addEventListener('click', () => {
      els.heroStrip.hidden = true;
    });
  }

  if (els.heroOpenAssistantBtn) {
    els.heroOpenAssistantBtn.addEventListener('click', () => {
      openAssistant();
      els.chatInput.focus();
    });
  }

  if (els.heroDemoChips) {
    els.heroDemoChips.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-hero-action]');
      if (!chip) return;
      const action = chip.dataset.heroAction;
      const query = chip.dataset.heroQuery || '';

      if (action === 'search') {
        resetAllFiltersQuietly();
        state.q = query;
        els.searchInput.value = query;
        els.clearSearchBtn.hidden = !query.trim();
        syncOriginCheckboxes();
        loadProducts();
      } else if (action === 'assistant') {
        openAssistant();
        sendAssistantPrompt(query);
      }

      if (els.catalogMain) {
        els.catalogMain.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Hibrit Arama Çubuğu
  els.searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = els.searchInput.value;
    els.clearSearchBtn.hidden = !state.q.trim();
    loadProducts();
  });

  els.searchInput.addEventListener('input', () => {
    state.q = els.searchInput.value;
    els.clearSearchBtn.hidden = !state.q.trim();
    debouncedLoad();
  });

  els.clearSearchBtn.addEventListener('click', () => {
    state.q = '';
    els.searchInput.value = '';
    els.clearSearchBtn.hidden = true;
    loadProducts();
  });

  // Mobil filtre menüsü ve arka plan kapatma
  els.mobileFilterToggle.addEventListener('click', () => {
    const nextOpen = !els.filtersSidebar.classList.contains('open');
    setMobileSidebarOpen(nextOpen);
  });

  if (els.mobileFilterBackdrop) {
    els.mobileFilterBackdrop.addEventListener('click', () => setMobileSidebarOpen(false));
  }

  // Menşei tümünü göster / daralt
  els.toggleAllOriginsBtn.addEventListener('click', () => {
    state.showAllOrigins = !state.showAllOrigins;
    renderOriginFacets(state.allOrigins, true);
  });

  // Hızlı içerik filtreleri
  els.excludePresetPills.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-exclude]');
    if (!btn) return;
    const term = btn.dataset.exclude;
    const exists = state.excludeIngredients.some((item) => isSamePresetIngredient(item, term));
    if (exists) {
      state.excludeIngredients = state.excludeIngredients.filter((item) => !isSamePresetIngredient(item, term));
    } else {
      state.excludeIngredients.push(term);
    }
    loadProducts();
  });

  const addExcludeTerm = () => {
    const val = els.excludeIngredientInput.value.trim();
    if (!val) return;
    if (!state.excludeIngredients.some((item) => isSamePresetIngredient(item, val))) {
      state.excludeIngredients.push(val);
    }
    els.excludeIngredientInput.value = '';
    loadProducts();
  };

  els.addExcludeBtn.addEventListener('click', addExcludeTerm);
  els.excludeIngredientInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isImeComposing(e)) return;
      addExcludeTerm();
    }
  });

  const addIncludeTerm = () => {
    const val = els.includeIngredientInput.value.trim();
    if (!val) return;
    if (!state.includeIngredients.some((item) => foldTr(item) === foldTr(val))) {
      state.includeIngredients.push(val);
    }
    els.includeIngredientInput.value = '';
    loadProducts();
  };

  els.addIncludeBtn.addEventListener('click', addIncludeTerm);
  els.includeIngredientInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isImeComposing(e)) return;
      addIncludeTerm();
    }
  });

  // Sayısal ve metin filtre alanları
  els.minPriceInput.addEventListener('input', () => {
    state.minPrice = els.minPriceInput.value;
    debouncedLoad();
  });
  els.maxPriceInput.addEventListener('input', () => {
    state.maxPrice = els.maxPriceInput.value;
    debouncedLoad();
  });
  els.minOrdersInput.addEventListener('input', () => {
    state.minOrders = els.minOrdersInput.value;
    debouncedLoad();
  });
  els.minWeightInput.addEventListener('input', () => {
    state.minWeight = els.minWeightInput.value;
    debouncedLoad();
  });
  els.maxWeightInput.addEventListener('input', () => {
    state.maxWeight = els.maxWeightInput.value;
    debouncedLoad();
  });
  els.dateAfterInput.addEventListener('change', () => {
    state.dateAfter = els.dateAfterInput.value;
    loadProducts();
  });
  els.brandInput.addEventListener('input', () => {
    state.brand = els.brandInput.value;
    debouncedLoad();
  });
  els.manufacturerInput.addEventListener('input', () => {
    state.manufacturer = els.manufacturerInput.value;
    debouncedLoad();
  });
  els.barcodeInput.addEventListener('input', () => {
    state.barcode = els.barcodeInput.value;
    debouncedLoad();
  });

  // Hızlı ön ayar butonları
  els.filtersSidebar.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-preset');
    if (!btn) return;
    if (btn.dataset.maxPrice !== undefined) {
      state.minPrice = '';
      state.maxPrice = btn.dataset.maxPrice;
      els.minPriceInput.value = '';
      els.maxPriceInput.value = state.maxPrice;
    } else if (btn.dataset.minPrice !== undefined) {
      state.minPrice = btn.dataset.minPrice;
      state.maxPrice = '';
      els.minPriceInput.value = state.minPrice;
      els.maxPriceInput.value = '';
    } else if (btn.dataset.minOrders !== undefined) {
      state.minOrders = btn.dataset.minOrders;
      els.minOrdersInput.value = state.minOrders;
    } else if (btn.dataset.daysAgo !== undefined) {
      state.dateAfter = daysAgoIso(Number(btn.dataset.daysAgo));
      els.dateAfterInput.value = state.dateAfter;
    }
    loadProducts();
  });

  els.resetFiltersBtn.addEventListener('click', resetAllFilters);

  els.sortSelect.addEventListener('change', () => {
    state.sort = els.sortSelect.value;
    loadProducts();
  });

  // Sağ Alt Yüzen AI Asistan Popup & Bilgi Balonu
  els.toggleAssistantBtn.addEventListener('click', openAssistant);
  els.closeAssistantBtn.addEventListener('click', () => closeAssistant());

  if (els.calloutTriggerBtn) {
    els.calloutTriggerBtn.addEventListener('click', openAssistant);
  }
  if (els.assistantBackdrop) {
    els.assistantBackdrop.addEventListener('click', () => closeAssistant());
  }

  if (els.assistantCallout) {
    els.assistantCallout.classList.add('is-visible');
    calloutHideTimer = window.setTimeout(() => {
      els.assistantCallout.classList.remove('is-visible');
      calloutHideTimer = null;
    }, 4000);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('dialog.app-dialog[open]')) return;
    if (state.assistantOpen) {
      closeAssistant();
    } else if (els.filtersSidebar.classList.contains('open')) {
      setMobileSidebarOpen(false);
    }
  });

  els.clearChatBtn.addEventListener('click', () => {
    if (activeRagLoader) {
      activeRagLoader.remove();
      activeRagLoader = null;
    }
    state.chatHistory = [];
    const welcome = els.chatMessages.querySelector('.chat-welcome');
    els.chatMessages.textContent = '';
    if (welcome) els.chatMessages.appendChild(welcome);
  });

  els.promptSuggestions.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-prompt]');
    if (!chip) return;
    sendAssistantPrompt(chip.dataset.prompt);
  });

  els.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendAssistantPrompt(els.chatInput.value);
  });

  els.chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isImeComposing(e)) return;
      els.chatForm.requestSubmit();
    }
  });

  // Model Ayarları Modalı
  els.openAiSettingsBtn.addEventListener('click', openAiSettingsModal);
  els.aiSettingsForm.querySelectorAll('input[name="provider"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) toggleProviderPanels(e.target.value);
    });
  });
  els.aiSettingsForm.addEventListener('submit', saveAiSettings);
  els.testAiBtn.addEventListener('click', testAiConnection);
  els.reindexEmbeddingsBtn.addEventListener('click', () => triggerReindex(false));

  // Yeni Ürün Ekle Modalı
  els.openAddProductBtn.addEventListener('click', () => {
    hideFeedback(els.addProductFeedback);
    els.addProductDialog.showModal();
  });
  els.generateBarcodeBtn.addEventListener('click', () => {
    els.newBarcodeInput.value = generateRandomBarcode();
  });
  els.addProductForm.addEventListener('submit', handleAddProductSubmit);
}

async function init() {
  applyLanguageToDom();
  setupDialogs();
  setupThemeToggle();
  bindEvents();
  await Promise.all([loadHealthAndAi(), loadFacets(), loadProducts()]);
}

init();
