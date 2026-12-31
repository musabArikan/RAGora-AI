'use strict';

const {
  buildGeneratedProductEnglish,
  translateProductToEnglish,
} = require('./englishCatalog');

/**
 * TrendMaya AI — 500 Ürünlük Gerçekçi Gurme & Doğal Gıda Kataloğu (Seed Data)
 *
 * - İlk 24 özel test ürünü (FitAnadolu 8690123456002, HellenicGrove, ChiosMastiha vb.) birebir korunur.
 * - Kalan 476 ürün 16 alt kategoriye ve 10 farklı menşe ülkesine dengeli biçimde dağıtılır.
 * - Her ürün benzersiz 13 haneli GS1 barkoduna, gerçekçi Türkçe isim/açıklamaya,
 *   dengeli içindekiler profiline (palm yağlı/yağsız, glutensiz, şekersiz, vegan),
 *   son 6 aya yayılan eklenme tarihine ve doğrulanmış yerel `/images/products/...jpg` görseline sahiptir.
 */

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(10, 30, 0, 0);
  return date.toISOString();
}

const CATEGORY_IMAGES = {
  'olive-oil': [
    '/images/products/olive-oil-1.jpg',
    '/images/products/olive-oil-2.jpg',
    '/images/products/olive-oil-3.jpg',
  ],
  'nut-butter': [
    '/images/products/nut-butter-1.jpg',
    '/images/products/peanut-butter-2.jpg',
    '/images/products/nut-butter-2.jpg',
    '/images/products/nut-butter-3.jpg',
  ],
  'hazelnut-cream': [
    '/images/products/hazelnut-cream-1.jpg',
    '/images/products/hazelnut-cream-2.jpg',
    '/images/products/hazelnut-cream-3.jpg',
  ],
  chocolate: [
    '/images/products/chocolate-1.jpg',
    '/images/products/chocolate-2.jpg',
    '/images/products/chocolate-3.jpg',
  ],
  'wafer-biscuit': [
    '/images/products/wafer-biscuit-1.jpg',
    '/images/products/wafer-biscuit-2.jpg',
    '/images/products/wafer-biscuit-3.jpg',
    '/images/products/wafer-2.jpg',
    '/images/products/chocolate-cake.jpg',
  ],
  'glutenfree-cracker': [
    '/images/products/glutenfree-cracker-1.jpg',
    '/images/products/glutenfree-cracker-2.jpg',
    '/images/products/glutenfree-cracker-3.jpg',
  ],
  'energy-bar': [
    '/images/products/energy-bar-1.jpg',
    '/images/products/energy-bar-2.jpg',
    '/images/products/energy-bar-3.jpg',
    '/images/products/dried-fruit-2.jpg',
  ],
  'muesli-granola': [
    '/images/products/muesli-granola-1.jpg',
    '/images/products/muesli-granola-2.jpg',
    '/images/products/muesli-granola-3.jpg',
  ],
  pasta: [
    '/images/products/pasta-1.jpg',
    '/images/products/pasta-2.jpg',
    '/images/products/pasta-3.jpg',
    '/images/products/pasta-fusilli.jpg',
  ],
  coffee: [
    '/images/products/coffee-1.jpg',
    '/images/products/coffee-2.jpg',
    '/images/products/coffee-3.jpg',
    '/images/products/coffee-turkish.jpg',
  ],
  'tea-matcha': [
    '/images/products/tea-matcha-1.jpg',
    '/images/products/tea-matcha-2.jpg',
    '/images/products/tea-matcha-3.jpg',
    '/images/products/tea-black-1.jpg',
    '/images/products/tea-black-2.jpg',
    '/images/products/tea-herbal-1.jpg',
    '/images/products/tea-herbal-2.jpg',
  ],
  'jam-honey': [
    '/images/products/jam-honey-1.jpg',
    '/images/products/jam-honey-2.jpg',
    '/images/products/jam-honey-3.jpg',
    '/images/products/jam-berry-1.jpg',
    '/images/products/jam-berry-2.jpg',
  ],
  'olives-tapenade': [
    '/images/products/olives-tapenade-1.jpg',
    '/images/products/olives-tapenade-2.jpg',
    '/images/products/olives-tapenade-3.jpg',
    '/images/products/olives-green-1.jpg',
    '/images/products/greek-feta.jpg',
  ],
  'plant-milk': [
    '/images/products/plant-milk-1.jpg',
    '/images/products/plant-milk-2.jpg',
    '/images/products/plant-milk-3.jpg',
    '/images/products/plant-milk-cocoa.jpg',
  ],
  'sauce-vinegar': [
    '/images/products/sauce-vinegar-1.jpg',
    '/images/products/sauce-vinegar-2.jpg',
    '/images/products/sauce-vinegar-3.jpg',
    '/images/products/pomegranate-molasses.jpg',
    '/images/products/apple-vinegar.jpg',
    '/images/products/sauce-white-truffle.jpg',
    '/images/products/smoked-paprika.jpg',
  ],
  'organic-flour-legumes': [
    '/images/products/organic-flour-legumes-1.jpg',
    '/images/products/organic-flour-legumes-2.jpg',
    '/images/products/organic-flour-legumes-3.jpg',
    '/images/products/seeds-quinoa-chia.jpg',
  ],
};

function foldTrSeed(value) {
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
    .replace(/ó/g, 'o')
    .replace(/Ó/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .trim();
}

function stablePick(pool, seedKey) {
  if (!Array.isArray(pool) || pool.length === 0) return null;
  if (pool.length === 1) return pool[0];
  let hash = 2166136261;
  const str = String(seedKey || '');
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return pool[(hash >>> 0) % pool.length];
}

function stripBrandPrefix(rawName, rawBrand) {
  const n = foldTrSeed(rawName);
  const b = foldTrSeed(rawBrand);
  if (b && n.startsWith(b + ' ')) {
    return n.slice(b.length + 1).trim();
  }
  return n;
}

function inferCategoryKey(title) {
  const has = (re) => re.test(title);
  if (has(/pimenton|tutsulenmis.*biber/)) return 'sauce-vinegar';
  if (has(/feta/) || (has(/peynir/) && !has(/zeytin/))) return 'olives-tapenade';
  if (has(/sutu|icecegi|bitkisel sut/) && !has(/cikolata|granola|musli|\bbar/)) return 'plant-milk';
  if (has(/makarna|spagetti|fusilli|burgu|penne|eriste|tagliatelle|linguine|rigatoni|farfalle|paccheri|fettuccine|tagliolini/)) return 'pasta';
  if (has(/\bkek\b|gofret|biskuvi|kurabiye|galette|cantuccini|speculoos/)) return 'wafer-biscuit';
  if (has(/kraker|grissini|patlagi|\bcips/)) return 'glutenfree-cracker';
  if (has(/enerji bari|sporcu bari|meyve bari|protein bari|yulaf bari|ham bar|dogal bar|cikolatali bar|krokan|gun kurusu|kuru incir paketi|medjool/)) return 'energy-bar';
  if (has(/granola|musli|yulaf ezmesi/)) return 'muesli-granola';
  if (has(/cikolata/) && !has(/krema|soslu/)) return 'chocolate';
  if (has(/findik kremasi|kakaolu krema|kahvaltilik krema|gianduja/)) return 'hazelnut-cream';
  if (has(/tapenade|zeytin\b|zeytini|muhammara|patlican.*ezmesi|enginar.*ezme|zeytinyagli meze/)) return 'olives-tapenade';
  if (has(/\bbal\b|\bbali\b|recel|marmelat|karadut ozu|meyve ezmesi|propolis/)) return 'jam-honey';
  if (has(/fisti[gk].*ezmesi|badem ezmesi|findik ezmesi|kaju.*ezmesi|kabak.*ezmesi|tahin|helva/)) return 'nut-butter';
  if (has(/zeytinyagi/)) return 'olive-oil';
  if (has(/matcha|sencha|hojicha|genmaicha|earl grey|rooibos|oolong|masala chai|\bcay\b|\bcayi\b/)) return 'tea-matcha';
  if (has(/kahve|espresso|cold brew|pour-over|decaf|dibek|menengic/)) return 'coffee';
  if (has(/nar eksisi|sirke|balzamik|pesto|tamari|soya sosu|ponzu|sriracha|passata|arrabbiata|hardal|makarna sosu|\bsos\b|\bsosu\b/)) return 'sauce-vinegar';
  return 'organic-flour-legumes';
}

/**
 * Ürünün adına (marka öneki temizlenmiş), içindekilerine ve kategori anahtarına göre
 * görsel havuzundan deterministik ve birebir uyumlu yerel ürün fotoğrafını seçer.
 */
function resolveProductImage(product, categoryKey = '') {
  const title = stripBrandPrefix(product?.name || '', product?.brand || '');
  const key = product?.barcode || product?.name || '';
  const has = (re) => re.test(title);
  const cat = categoryKey || inferCategoryKey(title);

  switch (cat) {
    case 'olive-oil':
      if (has(/biberiye|kekikli|limon|sarimsak|truf|erken hasat/)) {
        return '/images/products/olive-oil-2.jpg';
      }
      return stablePick(
        ['/images/products/olive-oil-1.jpg', '/images/products/olive-oil-3.jpg'],
        key
      );

    case 'nut-butter':
      if (has(/tahin|helva/)) return '/images/products/nut-butter-3.jpg';
      if (has(/yer fisti[gk]/)) {
        return stablePick(
          ['/images/products/nut-butter-1.jpg', '/images/products/peanut-butter-2.jpg'],
          key
        );
      }
      return '/images/products/nut-butter-2.jpg';

    case 'hazelnut-cream':
      if (has(/bitter|hurma|keciboynuz|belcika/)) {
        return '/images/products/hazelnut-cream-1.jpg';
      }
      return stablePick(
        [
          '/images/products/hazelnut-cream-1.jpg',
          '/images/products/hazelnut-cream-2.jpg',
          '/images/products/hazelnut-cream-3.jpg',
        ],
        key
      );

    case 'chocolate':
      if (has(/bitter|%70|%72|%85|ham kakao|kuvertur/)) {
        if (has(/karamelli|bademli|ahududu|fistikli/) && !has(/kuvertur/)) {
          return stablePick(
            ['/images/products/chocolate-1.jpg', '/images/products/chocolate-2.jpg'],
            key
          );
        }
        return '/images/products/chocolate-1.jpg';
      }
      if (has(/dolgulu|biskuvili|ahududu/)) return '/images/products/chocolate-2.jpg';
      return '/images/products/chocolate-3.jpg';

    case 'wafer-biscuit':
      if (has(/\bkek\b|kakaolu kek/)) return '/images/products/chocolate-cake.jpg';
      if (has(/gofret/)) {
        if (has(/cikolata kapli|bitter.*gofret/)) return '/images/products/wafer-biscuit-3.jpg';
        return stablePick(
          ['/images/products/wafer-2.jpg', '/images/products/wafer-biscuit-3.jpg'],
          key
        );
      }
      if (has(/cantuccini|bademli|kurabiye|galette/)) {
        return stablePick(
          ['/images/products/wafer-biscuit-2.jpg', '/images/products/wafer-biscuit-1.jpg'],
          key
        );
      }
      return stablePick(
        ['/images/products/wafer-biscuit-1.jpg', '/images/products/wafer-biscuit-2.jpg'],
        key
      );

    case 'glutenfree-cracker':
      if (has(/keten|susam|kinoa|chia|karabugday|corek/)) {
        return stablePick(
          ['/images/products/glutenfree-cracker-3.jpg', '/images/products/glutenfree-cracker-2.jpg'],
          key
        );
      }
      return stablePick(
        [
          '/images/products/glutenfree-cracker-1.jpg',
          '/images/products/glutenfree-cracker-2.jpg',
          '/images/products/glutenfree-cracker-3.jpg',
        ],
        key
      );

    case 'energy-bar':
      if (!has(/\bbar|krokan/) && has(/kayisi|incir|hurma/)) {
        if (has(/kayisi/)) return '/images/products/dried-fruit-2.jpg';
        return '/images/products/energy-bar-2.jpg';
      }
      if (has(/meyve bari|yulaf bari|incirli|kayisili|elmali|yaban mersin/)) {
        return '/images/products/energy-bar-3.jpg';
      }
      if (has(/protein|sporcu bari|cikolata|kakaolu|karamel|yer fisti[gk]/)) {
        return '/images/products/energy-bar-1.jpg';
      }
      return '/images/products/energy-bar-3.jpg';

    case 'muesli-granola':
      if (has(/musli|yulaf ezmesi/)) {
        if (has(/meyveli|tropikal|elmali|dut/)) return '/images/products/muesli-granola-3.jpg';
        return '/images/products/muesli-granola-2.jpg';
      }
      if (has(/kirmizi meyve|incirli|elmali/)) return '/images/products/muesli-granola-3.jpg';
      return '/images/products/muesli-granola-1.jpg';

    case 'pasta':
      if (has(/fusilli|burgu/)) return '/images/products/pasta-fusilli.jpg';
      if (has(/farfalle/)) return '/images/products/pasta-1.jpg';
      if (has(/spagetti|tagliatelle|linguine|fettuccine|tagliolini|eriste/)) {
        return '/images/products/pasta-3.jpg';
      }
      return '/images/products/pasta-2.jpg';

    case 'coffee':
      if (has(/turk kahvesi|yunan kahvesi|dibek|menengic/)) {
        return '/images/products/coffee-turkish.jpg';
      }
      if (has(/cekirdek|cekirdegi/) && !has(/espresso/)) return '/images/products/coffee-3.jpg';
      if (has(/espresso|kremali|napoli/)) return '/images/products/coffee-2.jpg';
      return '/images/products/coffee-1.jpg';

    case 'tea-matcha':
      if (has(/matcha/)) {
        return stablePick(
          ['/images/products/tea-matcha-1.jpg', '/images/products/tea-matcha-2.jpg'],
          key
        );
      }
      if (has(/siyah|rize|earl grey|masala chai/)) {
        if (has(/rize/)) return '/images/products/tea-black-1.jpg';
        return stablePick(
          ['/images/products/tea-black-2.jpg', '/images/products/tea-black-1.jpg'],
          key
        );
      }
      if (has(/rooibos|hibiskus|kusburnu|kizil cay/)) return '/images/products/tea-herbal-2.jpg';
      if (has(/papatya|melisa|zencefil|zerdecal|detoks|nane|rezene|bitki cayi/)) {
        return '/images/products/tea-herbal-1.jpg';
      }
      return '/images/products/tea-matcha-3.jpg';

    case 'jam-honey':
      if (has(/\bbal\b|\bbali\b|propolis|ari sutu/) && !has(/recel|marmelat/)) {
        if (has(/cam bali|kekik|propolis|ari sutu|kestane/)) {
          return '/images/products/jam-honey-3.jpg';
        }
        return '/images/products/jam-honey-1.jpg';
      }
      if (has(/karadut|yaban mersin/)) return '/images/products/jam-berry-1.jpg';
      if (has(/cilek|visne|ahududu|gul receli/)) {
        return stablePick(
          ['/images/products/jam-berry-2.jpg', '/images/products/jam-berry-1.jpg'],
          key
        );
      }
      return '/images/products/jam-honey-2.jpg';

    case 'olives-tapenade':
      if (has(/feta/) || (has(/peynir/) && !has(/zeytin/))) {
        return '/images/products/greek-feta.jpg';
      }
      if (has(/tapenade|zeytin.*ezmesi/)) return '/images/products/olives-tapenade-1.jpg';
      if (has(/patlican|muhammara|enginar|meze|provence ezmesi/)) {
        return '/images/products/olives-tapenade-3.jpg';
      }
      if (has(/siyah|kalamata|gemlik|sele/)) return '/images/products/olives-tapenade-2.jpg';
      return '/images/products/olives-green-1.jpg';

    case 'plant-milk':
      if (has(/kakaolu/)) return '/images/products/plant-milk-cocoa.jpg';
      if (has(/badem|findik|kaju|antep/)) return '/images/products/plant-milk-2.jpg';
      return stablePick(
        ['/images/products/plant-milk-1.jpg', '/images/products/plant-milk-3.jpg'],
        key
      );

    case 'sauce-vinegar':
      if (has(/pimenton|tutsulenmis.*biber/)) return '/images/products/smoked-paprika.jpg';
      if (has(/nar eksisi|hicaz nari/)) return '/images/products/pomegranate-molasses.jpg';
      if (has(/elma sirkesi|alic|uzum sirkesi/)) return '/images/products/apple-vinegar.jpg';
      if (has(/balzamik|tamari|soya sosu|ponzu/)) return '/images/products/sauce-vinegar-2.jpg';
      if (has(/pesto/) && !has(/rosso|domates/)) return '/images/products/sauce-vinegar-1.jpg';
      if (has(/truf|kremali|enginar|beyaz|hardal|dijon/)) {
        return '/images/products/sauce-white-truffle.jpg';
      }
      return '/images/products/sauce-vinegar-3.jpg';

    case 'organic-flour-legumes':
    default:
      if (has(/\bunu\b|\bun\b/)) return '/images/products/organic-flour-legumes-1.jpg';
      if (has(/kinoa|chia|keten/)) return '/images/products/seeds-quinoa-chia.jpg';
      if (has(/nohut|kocbasi|mas/)) return '/images/products/organic-flour-legumes-3.jpg';
      return '/images/products/organic-flour-legumes-2.jpg';
  }
}

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const ORIGIN_META = {
  Türkiye: {
    prefix: '869',
    producers: [
      { brand: 'EgeDoğa', manufacturer: 'İzmir Doğal Tarım Ürünleri A.Ş.' },
      { brand: 'AnadoluHasat', manufacturer: 'Konya Organik Gıda San. ve Tic. A.Ş.' },
      { brand: 'KaradenizÖzü', manufacturer: 'Ordu Fındık ve Gıda İşleme A.Ş.' },
      { brand: 'TorosGurme', manufacturer: 'Antalya Akdeniz Lezzetleri Ltd. Şti.' },
      { brand: 'TrakyaBahçe', manufacturer: 'Tekirdağ Yerel Gıda Üretim A.Ş.' },
      { brand: 'FitAnadolu', manufacturer: 'Anadolu Doğal Besinler Ltd. Şti.' },
      { brand: 'AyvalıkZeytin', manufacturer: 'Balıkesir Zeytincilik Kooperatifi' },
      { brand: 'GaziAtölye', manufacturer: 'Gaziantep Çikolata ve Şekerleme A.Ş.' },
      { brand: 'TatBisküvi', manufacturer: 'İstanbul Şekerleme ve Bisküvi San. A.Ş.' },
      { brand: 'YaylaKiler', manufacturer: 'Bursa Geleneksel Gıda San. A.Ş.' },
    ],
  },
  İtalya: {
    prefix: '800',
    producers: [
      { brand: 'PastificioRoma', manufacturer: 'Molino e Pastificio Emilia S.r.l.' },
      { brand: 'CucinaLiguria', manufacturer: 'Liguria Gourmet Foods S.p.A.' },
      { brand: 'ToscanaVerde', manufacturer: 'Fattoria Toscana Alimentari S.r.l.' },
      { brand: 'TorinoCacao', manufacturer: 'Piemonte Cioccolato Artigianale S.r.l.' },
      { brand: 'NapoliEspresso', manufacturer: 'Torrefazione Vesuvio S.p.A.' },
    ],
  },
  Yunanistan: {
    prefix: '520',
    producers: [
      { brand: 'HellenicGrove', manufacturer: 'Peloponnese Olive Mills S.A.' },
      { brand: 'ChiosMastiha', manufacturer: 'Chios Mastic Growers Association' },
      { brand: 'CreteDairy', manufacturer: 'Epirus Artisan Creamery S.A.' },
      { brand: 'OlympusNectar', manufacturer: 'Thessaly Apiary Cooperative' },
      { brand: 'AegeanRoast', manufacturer: 'Attica Coffee Roasters S.A.' },
    ],
  },
  Almanya: {
    prefix: '400',
    producers: [
      { brand: 'AlpenHafer', manufacturer: 'Bavaria Plant Drinks GmbH' },
      { brand: 'MorgenKorn', manufacturer: 'Schwarzwald Cereals GmbH' },
      { brand: 'BioMühle', manufacturer: 'Rheinland Naturkost GmbH' },
      { brand: 'Kakaowerk', manufacturer: 'Hamburg Confectionery GmbH' },
    ],
  },
  Belçika: {
    prefix: '541',
    producers: [
      { brand: 'BrugesCacao', manufacturer: 'Antwerp Fine Chocolates N.V.' },
      { brand: 'FlandersBake', manufacturer: 'Ghent Artisan Biscuits S.A.' },
      { brand: 'ChocoRoyale', manufacturer: 'Brussels Praline House N.V.' },
    ],
  },
  İspanya: {
    prefix: '841',
    producers: [
      { brand: 'SolDeEspana', manufacturer: 'La Vera Spices & Oils S.L.' },
      { brand: 'AndaluzOro', manufacturer: 'Jaén Olive Cooperative S.A.' },
      { brand: 'ValenciaNuts', manufacturer: 'Levante Natural Foods S.L.' },
    ],
  },
  Japonya: {
    prefix: '490',
    producers: [
      { brand: 'KyotoLeaf', manufacturer: 'Uji Tea Co. Ltd.' },
      { brand: 'NihonGrain', manufacturer: 'Osaka Natural Pantry Ltd.' },
      { brand: 'ShizuokaPure', manufacturer: 'Shizuoka Botanical Foods K.K.' },
    ],
  },
  Fransa: {
    prefix: '301',
    producers: [
      { brand: 'ProvenceTable', manufacturer: 'Maison de Provence Gastronomie SAS' },
      { brand: 'BretagneBeurre', manufacturer: 'Biscuiterie de Bretagne SAS' },
      { brand: 'LyonChocolat', manufacturer: 'Ateliers Cacao de Lyon SAS' },
    ],
  },
  Hollanda: {
    prefix: '871',
    producers: [
      { brand: 'WindmillOats', manufacturer: 'Utrecht Organic Mills B.V.' },
      { brand: 'LowlandsCocoa', manufacturer: 'Amsterdam Fine Cocoa B.V.' },
      { brand: 'DeltaPlant', manufacturer: 'Rotterdam Plant Foods B.V.' },
    ],
  },
  İngiltere: {
    prefix: '501',
    producers: [
      { brand: 'CotswoldTea', manufacturer: 'Oxfordshire Tea & Pantry Ltd.' },
      { brand: 'KentOrchard', manufacturer: 'Canterbury Preserves Ltd.' },
      { brand: 'YorkshireOat', manufacturer: 'Leeds Wholegrain Bakery Ltd.' },
    ],
  },
};

const SUBCATEGORIES = [
  {
    key: 'olive-oil',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'Yunanistan', 'İtalya', 'İspanya'],
    weights: [250, 500, 750, 1000, 2000],
    priceRange: [210, 920],
    variants: [
      'Erken Hasat Soğuk Sıkım Natürel Sızma Zeytinyağı',
      'Taş Baskı Filtresiz Natürel Sızma Zeytinyağı',
      'Organik Ayvalık Tipi Natürel Sızma Zeytinyağı',
      'Memecik Cinsi Yüksek Polifenollü Zeytinyağı',
      'Koroneiki Cinsi Düşük Asitli Sızma Zeytinyağı',
      'Picual Cinsi Meyvemsi Natürel Sızma Zeytinyağı',
      'Limon Aromalı Soğuk Sıkım Zeytinyağı',
      'Biberiye ve Kekikli Gurme Zeytinyağı',
      'Sarımsak ve Acı Biberli Çeşnili Zeytinyağı',
      'Trüf Mantarı Aromalı Sızma Zeytinyağı',
      'Bebek ve Çocuklara Özel Düşük Asitli Zeytinyağı',
      'Olgun Hasat Yumuşak İçimli Sızma Zeytinyağı',
      'Tek Bahçe Hasadı Koyu Cam Şişe Zeytinyağı',
      'Kuzey Ege Taş Değirmen Sızma Zeytinyağı',
      'Girit Usulü Soğuk Sıkım Natürel Zeytinyağı',
    ],
    modifiers: ['Cam Şişe', 'Özel Seri', 'Teneke Ambalaj', 'Coğrafi İşaretli', 'İlk Hasat', 'Gurme Seçki'],
    buildIngredients: (variant) => {
      const base = ['%100 natürel sızma zeytinyağı'];
      if (variant.includes('Limon')) base.push('doğal limon kabuğu özütü');
      if (variant.includes('Biberiye')) base.push('kurutulmuş biberiye', 'dağ kekiği');
      if (variant.includes('Sarımsak')) base.push('doğal sarımsak aroması', 'kırmızı pul biber');
      if (variant.includes('Trüf')) base.push('siyah trüf mantarı özütü');
      return base;
    },
    buildDesc: (variant, origin) =>
      `${origin} menşeli seçkin zeytinlerden soğuk sıkım yöntemiyle elde edilen, salata ve kahvaltılar için yüksek polifenollü, palm yağsız ve katkısız ${variant.toLowerCase()}.`,
  },
  {
    key: 'nut-butter',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'Türkiye', 'Almanya', 'İspanya', 'Hollanda'],
    weights: [200, 300, 350, 500],
    priceRange: [115, 340],
    variants: [
      'Şekersiz Parçacıklı Yer Fıstığı Ezmesi',
      'Kremamsı %100 Saf Yer Fıstığı Ezmesi',
      'Kavrulmuş Kabuklu Badem Ezmesi',
      'Şekersiz %100 Giresun Fındık Ezmesi',
      'Ballı Antep Fıstığı Ezmesi',
      'Şekersiz Kaju Fıstığı Ezmesi',
      'Kakaolu ve Hurmalı Yer Fıstığı Ezmesi',
      'Tarçınlı Kavrulmuş Badem Ezmesi',
      'Chia Tohumlu Yüksek Proteinli Fıstık Ezmesi',
      'Çifte Kavrulmuş Susam Tahini',
      'Organik Kabuklu Tam Susam Tahini',
      'Deniz Tuzlu Kıtır Yer Fıstığı Ezmesi',
      'Hindistan Cevizli Badem Ezmesi',
      'Ham Çiğ Kabak Çekirdeği Ezmesi',
      'Üzüm Pekmezli Doğal Fındık Ezmesi',
    ],
    modifiers: ['Şekersiz', 'Sporcu Serisi', 'Taş Değirmen', 'Vegan', 'Katkısız', 'Doğal'],
    buildIngredients: (variant) => {
      const ing = [];
      if (variant.includes('Badem')) ing.push('kavrulmuş badem');
      else if (variant.includes('Antep')) ing.push('boz Antep fıstığı');
      else if (variant.includes('Fındık')) ing.push('kavrulmuş Giresun fındığı');
      else if (variant.includes('Kaju')) ing.push('kavrulmuş kaju fıstığı');
      else if (variant.includes('Tahin')) ing.push('yerli susam');
      else if (variant.includes('Kabak')) ing.push('çiğ kabak çekirdeği');
      else ing.push('kavrulmuş yer fıstığı');
      if (variant.includes('Ballı')) ing.push('çiçek balı');
      if (variant.includes('Hurmalı')) ing.push('hurma özü', 'kakao tozu');
      if (variant.includes('Tarçın')) ing.push('Seylan tarçını');
      if (variant.includes('Chia')) ing.push('chia tohumu');
      if (variant.includes('Deniz Tuzlu')) ing.push('deniz tuzu');
      if (variant.includes('Hindistan')) ing.push('hindistan cevizi rendesi');
      if (variant.includes('Pekmezli')) ing.push('üzüm pekmezi');
      return ing;
    },
    buildDesc: (variant) =>
      `Palm yağı ve koruyucu içermeyen, yüksek protein ve sağlıklı yağ kaynağı sunan, kahvaltı ve smoothie tarifleri için ideal ${variant.toLowerCase()}.`,
  },
  {
    key: 'hazelnut-cream',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'İtalya', 'Belçika', 'Almanya', 'Fransa'],
    weights: [200, 320, 400, 650],
    priceRange: [105, 295],
    variants: [
      '%40 Fındıklı Palm Yağsız Kakaolu Krema',
      'Sütlü Fındık Kreması',
      'Bitter Kakaolu Yoğun Fındık Kreması',
      'Hurma Özlü Şekersiz Kakaolu Fındık Kreması',
      'Vegan Yulaflı Kakaolu Fındık Kreması',
      'Piemonte Usulü Gianduja Fındık Kreması',
      'Klasik Sürülebilir Kakaolu Fındık Kreması',
      'Çift Renkli Sütlü ve Kakaolu Fındık Kreması',
      'Kavrulmuş Fındık Parçacıklı Kakaolu Krema',
      'Keçiboynuzlu Doğal Fındık Kreması',
      'Organik Pancar Şekerli Kakaolu Fındık Kreması',
      'Portakal Kabuklu Bitter Fındık Kreması',
      'Ekonomik Boy Kakaolu Fındık Kreması',
      'Belçika Kakaolu İpeksi Fındık Kreması',
      'Ballı ve Fındıklı Kahvaltılık Krema',
    ],
    modifiers: ['Cam Kavanoz', 'Aile Boyu', 'Kahvaltılık', 'Gurme', 'Özel Tarif', 'Kremamsı'],
    buildIngredients: (variant, idx) => {
      const cleanVariant =
        variant.includes('Palm Yağsız') ||
        variant.includes('Şekersiz') ||
        variant.includes('Vegan') ||
        variant.includes('Keçiboynuz') ||
        variant.includes('Organik');
      const hasPalm =
        !cleanVariant &&
        (variant.includes('Klasik') ||
          variant.includes('Ekonomik') ||
          variant.includes('Çift Renkli') ||
          idx % 2 === 1);
      const ing = ['kavrulmuş fındık', 'kakao tozu'];
      if (variant.includes('Hurma')) ing.push('hurma özü');
      else if (variant.includes('Keçiboynuz')) ing.push('keçiboynuzu unu', 'hurma pekmezi');
      else if (variant.includes('Ballı')) ing.push('çiçek balı');
      else ing.push('pancar şekeri');
      if (!variant.includes('Vegan') && !variant.includes('Bitter')) ing.push('yağsız süt tozu');
      if (variant.includes('Yulaflı')) ing.push('yulaf tozu');
      if (variant.includes('Portakal')) ing.push('doğal portakal yağı');
      ing.push(hasPalm ? 'palm yağı' : 'soğuk sıkım ayçiçek yağı');
      ing.push(hasPalm ? 'soya lesitini' : 'ayçiçek lesitini');
      return ing;
    },
    buildDesc: (variant, _origin, ingredients) =>
      `${ingredients.includes('palm yağı') ? 'Kolay sürülebilir klasik kıvamlı' : 'Palm yağı içermeyen temiz içerikli'} kahvaltılık ${variant.toLowerCase()}.`,
  },
  {
    key: 'chocolate',
    count: 30,
    origins: ['Belçika', 'Türkiye', 'Almanya', 'İtalya', 'Fransa', 'Hollanda'],
    weights: [70, 85, 100, 125, 150],
    priceRange: [72, 245],
    variants: [
      '%70 Kakao Tek Kökenli Bitter Çikolata',
      '%85 Yoğun Kakao Bitter Tablet Çikolata',
      'Bütün Fındıklı Sütlü Çikolata',
      'Antep Fıstıklı Sütlü Tablet Çikolata',
      'Deniz Tuzlu ve Karamelli Bitter Çikolata',
      'Portakal Kabuklu %72 Bitter Çikolata',
      'Şekersiz Stevialı Sütlü Çikolata',
      'Vegan Yulaf Sütlü Çikolata',
      'Bademli ve Turna Yemişli Bitter Çikolata',
      'Kahve Çekirdekli Çıtır Bitter Çikolata',
      'Fıstık Ezmeli Dolgulu Sütlü Çikolata',
      'Ahududu Parçacıklı Beyaz Çikolata',
      'Naneli Ferahlatıcı Bitter Çikolata',
      'Karamelize Bisküvili Sütlü Çikolata',
      'Hurma ile Tatlandırılmış Ham Kakao Çikolata',
    ],
    modifiers: ['El Yapımı', 'Saf Kakao Yağlı', 'Kuvertür', 'Gurme Tablet', 'Artisan', 'Özel Seri'],
    buildIngredients: (variant, idx) => {
      const hasPalm =
        (variant.includes('Dolgulu') || variant.includes('Bisküvili') || variant.includes('Beyaz')) &&
        idx % 2 === 0;
      const ing = ['kakao kitlesi', 'kakao yağı'];
      if (variant.includes('Şekersiz')) ing.push('stevia özütü', 'eritritol');
      else if (variant.includes('Hurma')) ing.push('hurma tozu');
      else ing.push('pancar şekeri');
      if (variant.includes('Sütlü') || variant.includes('Beyaz')) ing.push('tam yağlı süt tozu');
      if (variant.includes('Yulaf')) ing.push('yulaf tozu');
      if (variant.includes('Fındıklı')) ing.push('bütün kavrulmuş fındık');
      if (variant.includes('Antep')) ing.push('Antep fıstığı');
      if (variant.includes('Bademli')) ing.push('kavrulmuş badem', 'kurutulmuş turna yemişi');
      if (variant.includes('Portakal')) ing.push('kurutulmuş portakal kabuğu');
      if (variant.includes('Deniz Tuzlu')) ing.push('deniz tuzu', 'karamel parçacıkları');
      if (variant.includes('Kahve')) ing.push('kavrulmuş Arabica kahve parçacıkları');
      if (variant.includes('Ahududu')) ing.push('dondurularak kurutulmuş ahududu');
      if (variant.includes('Naneli')) ing.push('doğal nane yağı');
      if (hasPalm) ing.push('palm yağı');
      ing.push('doğal vanilya özütü');
      return ing;
    },
    buildDesc: (variant, origin, ingredients) =>
      `${origin} çikolata ustalığıyla hazırlanan, kahve yanında keyifle tüketilen${ingredients.includes('palm yağı') ? '' : ', palm yağsız saf kakao yağlı'} ${variant.toLowerCase()}.`,
  },
  {
    key: 'wafer-biscuit',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'Belçika', 'Fransa', 'İtalya', 'İngiltere', 'Almanya'],
    weights: [120, 160, 200, 240, 300],
    priceRange: [48, 165],
    variants: [
      'Fındık Kremalı Çıtır Gofret',
      'Bitter Çikolata Kaplı Kakaolu Gofret',
      'Sütlü Çikolatalı Tereyağlı Bisküvi',
      'Yulaflı ve Tarçınlı Tam Buğday Bisküvisi',
      'Antep Fıstıklı Kremalı Gofret',
      'Vanilya Kremalı Sandviç Bisküvi',
      'Tereyağlı Fransız Galette Kurabiyesi',
      'Karamelize Tarçınlı Speculoos Bisküvi',
      'Bademli İtalyan Cantuccini Kurabiyesi',
      'Zencefilli Çıtır İngiliz Bisküvisi',
      'Hindistan Cevizli Kremalı Gofret',
      'Keçiboynuzlu Şekersiz Yulaf Bisküvisi',
      'Kakaolu Parçacıklı Tam Tahıllı Kurabiye',
      'Limon Kremalı İnce Gofret',
      'Fıstık Ezmeli Dolgulu Yulaflı Bisküvi',
    ],
    modifiers: ['4lü Paket', 'Çay Saati', 'Aile Paketi', 'Fırın Taze', 'Klasik', 'Gurme'],
    buildIngredients: (variant, idx) => {
      const hasPalm =
        !variant.includes('Tereyağlı') &&
        !variant.includes('Şekersiz') &&
        (variant.includes('Gofret') || variant.includes('Sandviç') || idx % 2 === 0);
      const ing = [variant.includes('Yulaflı') || variant.includes('Yulaf') ? 'tam yulaf unu' : 'buğday unu'];
      if (variant.includes('Şekersiz')) ing.push('hurma özü', 'keçiboynuzu unu');
      else ing.push('şeker');
      if (variant.includes('Tereyağlı')) ing.push('tereyağı');
      else ing.push(hasPalm ? 'palm yağı' : 'hindistan cevizi yağı');
      if (variant.includes('Fındık')) ing.push('fındık püresi');
      if (variant.includes('Kakaolu') || variant.includes('Çikolata')) ing.push('kakao tozu');
      if (variant.includes('Bademli')) ing.push('badem', 'yumurta');
      if (variant.includes('Tarçın')) ing.push('tarçın');
      if (variant.includes('Zencefil')) ing.push('toz zencefil');
      if (variant.includes('Limon')) ing.push('doğal limon yağı');
      ing.push('kabartıcı', 'deniz tuzu');
      return ing;
    },
    buildDesc: (variant, _origin, ingredients) =>
      `Çay ve kahve saatlerine eşlik eden çıtır dokulu, ${ingredients.includes('palm yağı') ? 'klasik tarifli' : 'palm yağı içermeyen'} ${variant.toLowerCase()}.`,
  },
  {
    key: 'glutenfree-cracker',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'Almanya', 'Hollanda', 'İtalya', 'İngiltere'],
    weights: [90, 110, 130, 150, 180],
    priceRange: [54, 145],
    variants: [
      'Zeytinyağlı Karabuğday Krakeri',
      'Keten Tohumlu ve Susamlı Glutensiz Kraker',
      'Biberiyeli Nohut Unlu Fırın Kraker',
      'Kinoalı ve Chia Tohumlu Çıtır Kraker',
      'Zerdeçallı ve Karabiberli Glutensiz Kraker',
      'Deniz Tuzlu Esmer Pirinç Patlağı',
      'Kırmızı Mercimekli Yüksek Proteinli Cips',
      'Domates ve Kekikli Glutensiz Grissini',
      'Kabak Çekirdekli Tam Mısır Krakeri',
      'Siyah Zeytinli Glutensiz Fırın Kraker',
      'Sarımsak ve Maydanozlu Karabuğday Cipsi',
      'Çörek Otlu Glutensiz Tahıllı Kraker',
      'Pancarlı ve Susamlı Glutensiz Atıştırmalık',
      'Badem Unlu Düşük Karbonhidratlı Kraker',
      'Füme Biberli Fırınlanmış Nohut Krakeri',
    ],
    modifiers: ['Glutensiz', 'Fırınlanmış', 'Vegan', 'Katkısız', 'Yüksek Lifli', 'Çıtır'],
    buildIngredients: (variant) => {
      const ing = [];
      if (variant.includes('Karabuğday')) ing.push('karabuğday unu');
      else if (variant.includes('Nohut')) ing.push('nohut unu');
      else if (variant.includes('Mercimek')) ing.push('kırmızı mercimek unu');
      else if (variant.includes('Pirinç')) ing.push('esmer pirinç');
      else if (variant.includes('Badem')) ing.push('badem unu');
      else if (variant.includes('Mısır')) ing.push('mısır unu');
      else ing.push('pirinç unu', 'karabuğday unu');
      ing.push('natürel sızma zeytinyağı', 'deniz tuzu');
      if (variant.includes('Keten')) ing.push('keten tohumu', 'susam');
      if (variant.includes('Kinoa')) ing.push('kinoa', 'chia tohumu');
      if (variant.includes('Biberiye')) ing.push('biberiye');
      if (variant.includes('Zerdeçal')) ing.push('zerdeçal', 'karabiber');
      if (variant.includes('Domates')) ing.push('kurutulmuş domates', 'kekik');
      if (variant.includes('Zeytin')) ing.push('siyah zeytin');
      if (variant.includes('Çörek')) ing.push('çörek otu');
      return ing;
    },
    buildDesc: (variant) =>
      `Çölyak ve glutensiz beslenmeye uygun, kızartılmadan fırınlanmış, palm yağı ve koruyucu içermeyen ${variant.toLowerCase()}.`,
  },
  {
    key: 'energy-bar',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'Almanya', 'İngiltere', 'Hollanda', 'İspanya'],
    weights: [40, 45, 120, 160, 200],
    priceRange: [42, 185],
    variants: [
      'Hurmalı ve Ham Kakaolu Enerji Barı',
      'Yer Fıstıklı Yüksek Proteinli Sporcu Barı',
      'Kuru İncirli ve Cevizli Meyve Barı',
      'Kuru Kayısılı ve Bademli Doğal Bar',
      'Yaban Mersinli ve Yulaflı Enerji Barı',
      'Antep Fıstıklı ve Hurmalı Ham Bar',
      'Hindistan Cevizli ve Bitter Çikolatalı Bar',
      'Vişneli ve Kakao Parçacıklı Meyve Barı',
      'Espresso Kahveli Bademli Enerji Barı',
      'Kabak Çekirdekli ve Turna Yemişli Bar',
      'Güneşte Kurutulmuş Gün Kurusu Malatya Kayısısı',
      'Organik Aydın Kuru İncir Paketi',
      'Medjool Doğal Hurma ve Ceviz Atıştırmalık',
      'Tuzlu Karamelli Bezelye Protein Barı',
      'Elmalı ve Tarçınlı Yulaf Barı',
    ],
    modifiers: ['Şekersiz', 'Sporcu Dostu', '3lü Paket', 'Vegan', 'Ham Gıda', 'Ara Öğün'],
    buildIngredients: (variant, idx) => {
      const ing = [];
      if (variant.includes('Kayısı')) ing.push('kuru kayısı');
      else if (variant.includes('İncir')) ing.push('organik kuru incir');
      else ing.push('hurma');
      if (variant.includes('Kakao') || variant.includes('Çikolata')) ing.push('ham kakao tozu');
      if (variant.includes('Yer Fıstık')) ing.push('kavrulmuş yer fıstığı');
      if (variant.includes('Ceviz')) ing.push('ceviz içi');
      if (variant.includes('Badem')) ing.push('badem');
      if (variant.includes('Antep')) ing.push('Antep fıstığı');
      if (variant.includes('Yaban Mersini')) ing.push('kurutulmuş yaban mersini');
      if (variant.includes('Vişne')) ing.push('kurutulmuş vişne');
      if (variant.includes('Yulaf')) ing.push('glutensiz yulaf ezmesi');
      if (variant.includes('Protein')) ing.push('bezelye proteini');
      if (variant.includes('Hindistan')) ing.push('hindistan cevizi');
      if (variant.includes('Tarçın')) ing.push('tarçın');
      if (variant.includes('Protein') && idx % 3 === 2) ing.push('palm yağı');
      return ing;
    },
    buildDesc: (variant, _origin, ingredients) =>
      `Antrenman öncesi ve ara öğünlerde pratik enerji sağlayan${ingredients.includes('palm yağı') ? ', yüksek proteinli' : ', rafine şekersiz ve palm yağsız'} ${variant.toLowerCase()}.`,
  },
  {
    key: 'muesli-granola',
    count: 30,
    origins: ['Almanya', 'Türkiye', 'İngiltere', 'Hollanda', 'Fransa'],
    weights: [300, 350, 450, 500, 750],
    priceRange: [89, 255],
    variants: [
      'Kakaolu ve Fındıklı Fırınlanmış Granola',
      'Kırmızı Meyveli Çıtır Yulaf Granolası',
      'Ballı ve Kavrulmuş Bademli Granola',
      'Şekersiz Hurmalı ve Tarçınlı Granola',
      'Glutensiz Karabuğdaylı ve Chia Tohumlu Granola',
      'Yüksek Proteinli Yer Fıstıklı Granola',
      'Tropikal Meyveli ve Hindistan Cevizli Müsli',
      'İsviçre Usulü Kuru Meyveli Klasik Müsli',
      'Elmalı ve Cevizli Organik Yulaf Müslisi',
      'Bitter Çikolata Parçacıklı Granola',
      'Antep Fıstıklı ve İncirli Gurme Granola',
      'Keten Tohumlu ve Kabak Çekirdekli Müsli',
      'Sade Kavrulmuş Tam Yulaf Ezmesi',
      'Kahveli ve Bademli Çıtır Granola',
      'Dut Kurulu ve Keçiboynuzlu Doğal Müsli',
    ],
    modifiers: ['Organik', 'Yüksek Lifli', 'Kahvaltılık', 'Fırınlanmış', 'Palm Yağsız', 'Doğal'],
    buildIngredients: (variant, idx) => {
      const ing = [variant.includes('Glutensiz') ? 'glutensiz yulaf ezmesi' : 'tam yulaf ezmesi'];
      if (variant.includes('Karabuğday')) ing.push('karabuğday patlağı', 'chia tohumu');
      if (variant.includes('Fındık')) ing.push('kavrulmuş fındık');
      if (variant.includes('Badem')) ing.push('kavrulmuş badem');
      if (variant.includes('Ceviz')) ing.push('ceviz içi');
      if (variant.includes('Kakao') || variant.includes('Çikolata')) ing.push('kakao tozu');
      if (variant.includes('Ballı')) ing.push('çiçek balı');
      else if (variant.includes('Hurmalı')) ing.push('hurma özü');
      else if (variant.includes('Elma')) ing.push('elma suyu konsantresi', 'kurutulmuş elma');
      if (variant.includes('Kırmızı Meyve')) ing.push('kurutulmuş çilek', 'ahududu');
      if (variant.includes('Hindistan')) ing.push('hindistan cevizi cipsi', 'kurutulmuş mango');
      if (variant.includes('Kabak')) ing.push('kabak çekirdeği', 'keten tohumu');
      const usePalm = variant.includes('Çıtır') && idx % 5 === 4;
      ing.push(usePalm ? 'palm yağı' : 'soğuk sıkım hindistan cevizi yağı');
      return ing;
    },
    buildDesc: (variant, _origin, ingredients) =>
      `Süt veya yoğurtla saniyeler içinde hazırlanan, ${ingredients.includes('palm yağı') ? 'çıtır fırınlanmış' : 'palm yağsız ve yüksek lifli sağlıklı'} kahvaltılık ${variant.toLowerCase()}.`,
  },
  {
    key: 'pasta',
    count: 30,
    origins: ['İtalya', 'İtalya', 'Türkiye', 'Almanya', 'Yunanistan'],
    weights: [250, 400, 500],
    priceRange: [64, 215],
    variants: [
      'Bronz Kalıp Tam Buğday Spagetti Makarna',
      'Organik Durum Buğdayı Fusilli Burgu Makarna',
      'Glutensiz Kırmızı Mercimek Penne Makarna',
      'Glutensiz Nohut Unlu Yüksek Proteinli Makarna',
      'Siyez Buğdaylı Geleneksel Ev Eriştesi',
      'Ispanaklı ve Yumurtalı Tagliatelle Makarna',
      'Mürekkep Balıklı Siyah Linguine Makarna',
      'Karabuğdaylı Glutensiz Rigatoni Makarna',
      'Organik Yulaf ve Kepekli Farfalle Makarna',
      'Domatesli ve Fesleğenli Köy Eriştesi',
      'Yavaş Kurutulmuş İtalyan Paccheri Makarna',
      'Tam Çavdar Unlu Organik Fettuccine',
      'Mısır ve Pirinç Unlu Glutensiz Spagetti',
      'Bebeklere Özel Sebzeli İrmik Makarnası',
      'Trüf Mantarlı Gurme Tagliolini Makarna',
    ],
    modifiers: ['Bronz Kalıp', 'Organik', 'Taş Değirmen', 'Artisan', 'Yavaş Kurutulmuş', 'Gurme'],
    buildIngredients: (variant) => {
      if (variant.includes('Mercimek')) return ['%100 kırmızı mercimek unu', 'su'];
      if (variant.includes('Nohut')) return ['%100 nohut unu', 'su'];
      if (variant.includes('Karabuğday')) return ['karabuğday unu', 'pirinç unu', 'su'];
      if (variant.includes('Mısır')) return ['mısır unu', 'esmer pirinç unu', 'su'];
      const ing = [variant.includes('Siyez') ? 'organik siyez buğday unu' : 'organik durum buğdayı irmiği', 'kaynak suyu'];
      if (variant.includes('Yumurtalı') || variant.includes('Erişte')) ing.push('gezen tavuk yumurtası');
      if (variant.includes('Ispanaklı')) ing.push('kurutulmuş ıspanak tozu');
      if (variant.includes('Domatesli')) ing.push('kurutulmuş domates', 'fesleğen');
      if (variant.includes('Trüf')) ing.push('yaz trüf mantarı');
      return ing;
    },
    buildDesc: (variant, origin) =>
      `${origin} mutfağının geleneksel teknikleriyle düşük sıcaklıkta kurutulan, sosu mükemmel tutan katkısız ${variant.toLowerCase()}.`,
  },
  {
    key: 'coffee',
    count: 30,
    origins: ['İtalya', 'Türkiye', 'Yunanistan', 'Almanya', 'Hollanda', 'Fransa'],
    weights: [200, 250, 500, 1000],
    priceRange: [135, 590],
    variants: [
      'Etiyopya Yirgacheffe Tek Kökenli Filtre Kahve',
      'Kolombiya Supremo Orta Kavrulmuş Çekirdek Kahve',
      'İtalyan Koyu Kavrum Kremalı Espresso Çekirdeği',
      'Geleneksel Taş Değirmen Türk Kahvesi',
      'Damla Sakızlı Orta Kavrulmuş Türk Kahvesi',
      'Brezilya Santos Fındıksı Notalı Filtre Kahve',
      'Kafeinsiz İsviçre Su Yöntemi Decaf Kahve',
      'Guatemala Antigua Çikolata Notalı Çekirdek Kahve',
      'Kenya AA Meyvemsi Asiditeli Pour-Over Kahve',
      'Cold Brew İçin İri Öğütülmüş Yazlık Kahve',
      'Kakuleli Geleneksel Dibek Kahvesi',
      'Menengiçli Kafeinsiz Anadolu Kahvesi',
      'Organik Peru Arabica Espresso Harman',
      'Kosta Rika Tarrazu Dengeli Filtre Kahve',
      'Napoli Usulü Yoğun Gövdeli Espresso Harman',
    ],
    modifiers: ['Taze Kavrum', '%100 Arabica', 'Çekirdek', 'Öğütülmüş', 'Özel Harman', 'Mikro Lot'],
    buildIngredients: (variant) => {
      if (variant.includes('Menengiç')) return ['%100 kavrulmuş yabani menengiç meyvesi'];
      const ing = ['%100 kavrulmuş Arabica kahve çekirdeği'];
      if (variant.includes('Sakızlı')) ing.push('doğal Sakız Adası damla sakızı');
      if (variant.includes('Kakuleli')) ing.push('öğütülmüş yeşil kakule');
      return ing;
    },
    buildDesc: (variant) =>
      `Küçük partiler halinde taze kavrulan, zengin aromatik profile sahip katkısız ${variant.toLowerCase()}.`,
  },
  {
    key: 'tea-matcha',
    count: 30,
    origins: ['Japonya', 'Japonya', 'İngiltere', 'Türkiye', 'Almanya', 'Fransa'],
    weights: [50, 80, 100, 150, 250],
    priceRange: [95, 495],
    variants: [
      'Uji Organik Seremoniyal Matcha Yeşil Çay',
      'Shizuoka İlk Hasat Sencha Yaprak Yeşil Çay',
      'Kavrulmuş Hojicha Düşük Kafeinli Japon Çayı',
      'Genmaicha Patlamış Pirinçli Yeşil Çay',
      'Bergamotlu Klasik İngiliz Earl Grey Siyah Çay',
      'Rize Mayıs Sürgünü Organik Siyah Yaprak Çay',
      'Yasemin Çiçekli Aromatik Yeşil Çay',
      'Organik Papatya ve Melisa Rahatlatıcı Bitki Çayı',
      'Zencefil, Zerdeçal ve Limonlu Detoks Çayı',
      'Beyaz Çay ve Şeftali Çiçekli Özel Harman',
      'Kuşburnu ve Hibiskuslu C Vitamini Çayı',
      'Nane ve Rezene Sindirim Dostu Bitki Çayı',
      'Rooibos ve Vanilyalı Kafeinsiz Kızıl Çay',
      'Oolong Yarım Fermente Gurme Yaprak Çay',
      'Tarçınlı ve Karanfilli Masala Chai Harman',
    ],
    modifiers: ['Organik', 'Dökme Yaprak', 'İlk Hasat', 'Metal Kutu', 'Antioksidan', 'Gurme Harman'],
    buildIngredients: (variant) => {
      if (variant.includes('Matcha')) return ['%100 gölgede yetişmiş organik Japon yeşil çay tozu'];
      if (variant.includes('Earl Grey')) return ['siyah çay yaprakları', 'doğal bergamot yağı'];
      if (variant.includes('Papatya')) return ['organik papatya çiçeği', 'melisa yaprağı', 'ıhlamur'];
      if (variant.includes('Zencefil')) return ['kurutulmuş zencefil', 'zerdeçal kökü', 'limon kabuğu', 'limon otu'];
      if (variant.includes('Kuşburnu')) return ['kuşburnu', 'hibiskus çiçeği', 'kurutulmuş elma'];
      if (variant.includes('Nane')) return ['kurutulmuş nane yaprağı', 'rezene tohumu'];
      if (variant.includes('Rooibos')) return ['Güney Afrika rooibos yaprağı', 'doğal vanilya çubuğu'];
      if (variant.includes('Masala')) return ['siyah çay', 'tarçın', 'kakule', 'karanfil', 'zencefil'];
      if (variant.includes('Genmaicha')) return ['yeşil çay yaprakları', 'kavrulmuş esmer pirinç'];
      if (variant.includes('Yasemin')) return ['yeşil çay yaprakları', 'yasemin çiçeği'];
      return ['%100 doğal bütün çay yaprakları'];
    },
    buildDesc: (variant, origin) =>
      `${origin} çay geleneğiyle özenle hasat edilen, katkı ve yapay aroma içermeyen doğal ${variant.toLowerCase()}.`,
  },
  {
    key: 'jam-honey',
    count: 30,
    origins: ['Türkiye', 'Türkiye', 'Yunanistan', 'Fransa', 'İngiltere', 'Almanya'],
    weights: [250, 320, 450, 850],
    priceRange: [98, 460],
    variants: [
      'Yayla Ham Süzme Çiçek Balı',
      'Karadeniz Kestane Ham Balı',
      'Muğla Doğal Çam Balı',
      'Girit Yabani Kekik Dağ Balı',
      'Şekersiz Elma Suyuyla Tatlandırılmış Çilek Reçeli',
      'Bütün Vişne Taneli Geleneksel Reçel',
      'Bergamotlu Turunç Kabuğu Reçeli',
      'Organik Karadut Özü ve Reçeli',
      'Fransız Usulü Kayısı ve Lavanta Reçeli',
      'İngiliz Acı Portakal Marmelatı',
      'Aydın Cevizli Kuru İncir Reçeli',
      'Şekersiz Ahududu ve Chia Tohumlu Reçel',
      'Gül Yapraklı Isparta Gül Reçeli',
      'Yaban Mersinli Şekersiz Meyve Ezmesi',
      'Propolis ve Arı Sütlü Ham Bal Karışımı',
    ],
    modifiers: ['Ham', 'Şeker İlavesiz', 'Cam Kavanoz', 'Ev Yapımı', 'Organik', 'Yüksek Rakım'],
    buildIngredients: (variant) => {
      if (variant.includes('Bal')) {
        const ing = ['%100 ham doğal bal'];
        if (variant.includes('Propolis')) ing.push('ham propolis', 'arı sütü', 'polen');
        return ing;
      }
      const ing = [];
      if (variant.includes('Çilek')) ing.push('çilek (%70)');
      else if (variant.includes('Vişne')) ing.push('vişne (%68)');
      else if (variant.includes('Turunç')) ing.push('turunç kabuğu', 'bergamot');
      else if (variant.includes('Karadut')) ing.push('karadut (%75)');
      else if (variant.includes('Kayısı')) ing.push('kayısı (%70)', 'lavanta çiçeği');
      else if (variant.includes('Portakal')) ing.push('Sevilla portakalı');
      else if (variant.includes('İncir')) ing.push('incir', 'ceviz içi');
      else if (variant.includes('Ahududu')) ing.push('ahududu (%72)', 'chia tohumu');
      else if (variant.includes('Gül')) ing.push('Isparta gül yaprakları');
      else ing.push('yaban mersini (%75)');
      ing.push(variant.includes('Şekersiz') ? 'elma suyu konsantresi' : 'pancar şekeri');
      ing.push('limon suyu');
      return ing;
    },
    buildDesc: (variant) =>
      `Glikoz şurubu ve koruyucu kullanılmadan geleneksel yöntemlerle hazırlanan, kahvaltı sofralarına doğal lezzet katan ${variant.toLowerCase()}.`,
  },
  {
    key: 'olives-tapenade',
    count: 29,
    origins: ['Yunanistan', 'Türkiye', 'İtalya', 'İspanya', 'Fransa'],
    weights: [180, 250, 400, 500],
    priceRange: [85, 290],
    variants: [
      'Gemlik Doğal Salamura Siyah Zeytin',
      'Kalamata Çizik İri Siyah Zeytin',
      'Badem Dolgulu Yeşil Zeytin',
      'Kekikli ve Limonlu Kırma Yeşil Zeytin',
      'Kurutulmuş Domatesli Zeytinyağlı Meze',
      'Köz Patlıcan ve Tahinli Akdeniz Ezmesi',
      'Siyah Zeytin ve Biberiyeli Tapenade',
      'Yeşil Zeytin ve Kaparili Provence Ezmesi',
      'Acı Biberli ve Sarımsaklı Izgara Yeşil Zeytin',
      'Enginar Kalpli Zeytinyağlı Gurme Ezme',
      'Tuzsuz Diyet Doğal Sele Siyah Zeytin',
      'Kırmızı Kapya Biberli Muhammara Meze',
      'Koyun Sütlü Keçi Peynirli Marine Zeytin',
      'Füme Biberli İspanyol Manzanilla Zeytin',
      'Edremit Çizik Erken Hasat Yeşil Zeytin',
    ],
    modifiers: ['Doğal Fermente', 'Zeytinyağlı', 'Cam Kavanoz', 'Gurme Meze', 'Katkısız', 'Az Tuzlu'],
    buildIngredients: (variant) => {
      const ing = ['natürel sızma zeytinyağı', 'deniz tuzu'];
      if (variant.includes('Siyah') || variant.includes('Kalamata') || variant.includes('Gemlik')) ing.unshift('doğal fermente siyah zeytin');
      else if (variant.includes('Patlıcan')) ing.unshift('közlenmiş patlıcan', 'tahin', 'sarımsak');
      else if (variant.includes('Muhammara')) ing.unshift('köz kırmızı biber', 'ceviz içi', 'nar ekşisi');
      else if (variant.includes('Enginar')) ing.unshift('enginar kalbi', 'limon suyu');
      else if (variant.includes('Domatesli')) ing.unshift('güneşte kurutulmuş domates', 'kekik');
      else ing.unshift('yeşil zeytin');
      if (variant.includes('Badem')) ing.push('bütün badem');
      if (variant.includes('Kapari')) ing.push('kapari');
      if (variant.includes('Kekik')) ing.push('dağ kekiği', 'limon dilimi');
      return ing;
    },
    buildDesc: (variant, origin) =>
      `${origin} Akdeniz mutfağından doğal fermantasyonla hazırlanmış, koruyucu ve palm yağı içermeyen ${variant.toLowerCase()}.`,
  },
  {
    key: 'plant-milk',
    count: 29,
    origins: ['Almanya', 'Hollanda', 'İtalya', 'İngiltere', 'Türkiye'],
    weights: [500, 1000],
    priceRange: [75, 175],
    variants: [
      'Şekersiz Organik Yulaf Sütü',
      'Kavrulmuş Bademli Şekersiz Bitkisel İçecek',
      'Barista Köpüren Yulaf İçeceği',
      'Organik Hindistan Cevizi ve Pirinç Sütü',
      'Kalsiyumlu Şekersiz Soya İçeceği',
      'Kavrulmuş Fındıklı Bitkisel Süt',
      'Kakaolu Çocuklara Özel Yulaf İçeceği',
      'Vanilyalı Şekersiz Badem Sütü',
      'Yüksek Proteinli Bezelye Bazlı Barista Süt',
      'Glutensiz Esmer Pirinç İçeceği',
      'Kaju ve Yulaf Karışımlı Kremsi İçecek',
      'Matcha Latte İçin Özel Barista Badem Sütü',
      'Antep Fıstıklı Gurme Bitkisel İçecek',
      'Organik Kenevir Tohumlu Bitkisel Süt',
      'Kafeinsiz Altın Süt Zerdeçallı Yulaf İçeceği',
    ],
    modifiers: ['Vegan', 'Laktozsuz', 'Şeker İlavesiz', 'Barista', 'Organik', '1 Litre'],
    buildIngredients: (variant) => {
      const ing = ['su'];
      if (variant.includes('Badem')) ing.push('kavrulmuş badem');
      else if (variant.includes('Soya')) ing.push('GDOsuz organik soya fasulyesi');
      else if (variant.includes('Fındık')) ing.push('kavrulmuş fındık');
      else if (variant.includes('Hindistan')) ing.push('hindistan cevizi sütü', 'pirinç');
      else if (variant.includes('Bezelye')) ing.push('bezelye proteini');
      else if (variant.includes('Pirinç')) ing.push('organik esmer pirinç');
      else if (variant.includes('Kaju')) ing.push('kaju fıstığı', 'yulaf');
      else if (variant.includes('Antep')) ing.push('Antep fıstığı');
      else if (variant.includes('Kenevir')) ing.push('organik kenevir tohumu');
      else ing.push('organik yulaf');
      if (variant.includes('Kakaolu')) ing.push('kakao tozu', 'hurma özü');
      if (variant.includes('Vanilyalı')) ing.push('doğal vanilya özütü');
      if (variant.includes('Zerdeçallı')) ing.push('zerdeçal', 'tarçın', 'zencefil');
      if (variant.includes('Barista')) ing.push('soğuk sıkım kolza yağı');
      ing.push('deniz tuzu');
      return ing;
    },
    buildDesc: (variant) =>
      `Laktozsuz, %100 bitkisel ve vegan, kahve, granola ve tariflerde pürüzsüz kıvam sunan ${variant.toLowerCase()}.`,
  },
  {
    key: 'sauce-vinegar',
    count: 29,
    origins: ['İtalya', 'Türkiye', 'İspanya', 'Fransa', 'Japonya', 'Yunanistan'],
    weights: [190, 250, 350, 500],
    priceRange: [78, 295],
    variants: [
      'Modena IGP Dinlendirilmiş Balzamik Sirke',
      'Doğal Fermantasyon Organik Elma Sirkesi',
      'Hicaz Narı %100 Saf Nar Ekşisi',
      'Fesleğenli ve Çam Fıstıklı Pesto Genovese',
      'Kurutulmuş Domatesli Kırmızı Pesto Rosso',
      'Fesleğenli İtalyan Arrabbiata Makarna Sosu',
      'Glutensiz Doğal Fermente Tamari Soya Sosu',
      'Organik Üzüm Sirkesi (Meşe Fıçı)',
      'Trüf Mantarlı Kremalı Makarna Sosu',
      'Acı Biberli ve Sarımsaklı Sriracha Sos',
      'Alıç Meyveli Doğal Fermente Sirke',
      'Enginar ve Limonlu Beyaz Makarna Sosu',
      'Dijon Usulü Taneli Hardal Sosu',
      'Zeytinyağlı Fesleğenli Domates Passata',
      'Yuzu Meyveli Japon Ponzu Sosu',
    ],
    modifiers: ['Doğal Fermente', 'Cam Şişe', 'Katkısız', 'Gurme', 'IGP', 'Ev Tipi'],
    buildIngredients: (variant) => {
      if (variant.includes('Balzamik')) return ['pişmiş üzüm şırası', 'doğal üzüm sirkesi'];
      if (variant.includes('Elma Sirkesi')) return ['%100 organik elma sirkesi (pastörize edilmemiş)'];
      if (variant.includes('Nar Ekşisi')) return ['%100 Hicaz narı suyu (şeker ilavesiz)'];
      if (variant.includes('Alıç')) return ['%100 doğal fermente alıç sirkesi'];
      if (variant.includes('Üzüm Sirkesi')) return ['%100 organik üzüm sirkesi'];
      if (variant.includes('Tamari')) return ['su', 'fermente soya fasulyesi', 'deniz tuzu'];
      if (variant.includes('Ponzu')) return ['soya sosu', 'yuzu narenciye suyu', 'pirinç sirkesi'];
      if (variant.includes('Hardal')) return ['hardal tohumu', 'beyaz şarap sirkesi', 'deniz tuzu'];
      if (variant.includes('Pesto Rosso')) return ['kurutulmuş domates', 'natürel sızma zeytinyağı', 'fesleğen', 'kaju', 'sarımsak'];
      if (variant.includes('Pesto')) return ['taze fesleğen', 'natürel sızma zeytinyağı', 'çam fıstığı', 'Parmigiano peyniri', 'sarımsak'];
      return ['olgun domates', 'natürel sızma zeytinyağı', 'taze fesleğen', 'sarımsak', 'deniz tuzu'];
    },
    buildDesc: (variant, origin) =>
      `${origin} tarifleriyle glikoz şurubu ve koruyucu eklenmeden cam ambalajda üretilen aromatik ${variant.toLowerCase()}.`,
  },
  {
    key: 'organic-flour-legumes',
    count: 29,
    origins: ['Türkiye', 'Türkiye', 'Türkiye', 'Almanya', 'İtalya', 'Fransa'],
    weights: [400, 500, 750, 1000],
    priceRange: [58, 225],
    variants: [
      'Kastamonu Taş Değirmen Organik Siyez Unu',
      'Glutensiz Organik Karabuğday Unu',
      'Kavrulmuş Yüksek Proteinli Nohut Unu',
      'İnce Öğütülmüş Doğal Badem Unu',
      'Organik Kırmızı Mercimek',
      'Yerli Koçbaşı Organik Nohut',
      'Siyah Beluga Mercimeği',
      'Beyaz ve Kırmızı Üç Renkli Organik Kinoa',
      'Organik Kavuzlu Tam Çavdar Unu',
      'Glutensiz Organik Yulaf Unu',
      'Hindistan Cevizi Unu (Düşük Karbonhidrat)',
      'Siyah Chia Tohumu Paketi',
      'Altın Keten Tohumu (Öğütülmemiş)',
      'Organik Yeşil Maş Fasulyesi',
      'Karakılçık Tam Buğday Taş Değirmen Unu',
    ],
    modifiers: ['Organik', 'Taş Değirmen', 'Yerli Tohum', 'Glutensiz', 'Yüksek Protein', 'Yeni Hasat'],
    buildIngredients: (variant) => {
      if (variant.includes('Siyez')) return ['%100 organik tam siyez buğdayı unu'];
      if (variant.includes('Karabuğday')) return ['%100 glutensiz organik karabuğday unu'];
      if (variant.includes('Nohut Unu')) return ['%100 kavrulmuş nohut unu'];
      if (variant.includes('Badem Unu')) return ['%100 kabuksuz çiğ badem unu'];
      if (variant.includes('Kırmızı Mercimek')) return ['%100 organik kırmızı mercimek'];
      if (variant.includes('Koçbaşı')) return ['%100 organik yerli nohut'];
      if (variant.includes('Beluga')) return ['%100 siyah Beluga mercimeği'];
      if (variant.includes('Kinoa')) return ['beyaz kinoa', 'kırmızı kinoa', 'siyah kinoa'];
      if (variant.includes('Çavdar')) return ['%100 organik tam çavdar unu'];
      if (variant.includes('Yulaf Unu')) return ['%100 glutensiz yulaf unu'];
      if (variant.includes('Hindistan')) return ['%100 organik hindistan cevizi unu'];
      if (variant.includes('Chia')) return ['%100 organik siyah chia tohumu'];
      if (variant.includes('Keten')) return ['%100 altın keten tohumu'];
      if (variant.includes('Maş')) return ['%100 organik yeşil maş fasulyesi'];
      return ['%100 organik karakılçık tam buğday unu'];
    },
    buildDesc: (variant) =>
      `Katkısız, GDOsuz ve temiz tarım sertifikalı, sağlıklı ekmek, hamur işi ve besleyici yemekler için ideal ${variant.toLowerCase()}.`,
  },
];

function getBaseTestProducts() {
  return [
    // 1. TÜRK MALI — PALM YAĞI İÇERMEYEN GIDA / ATIŞTIRMALIKLAR (6 Ürün)
    {
      name: 'Karadeniz %45 Fındıklı Kakaolu Krema (Palm Yağsız)',
      brand: 'FındıkBahçe',
      manufacturer: 'Ordu Doğa Gıda San. ve Tic. A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456001',
      price: 189.90,
      weight_grams: 350,
      order_count: 148,
      ingredients: ['kavrulmuş Giresun fındığı', 'pancar şekeri', 'yağsız süt tozu', 'kakao', 'soğuk sıkım ayçiçek yağı', 'ayçiçek lesitini'],
      description: 'Yüzde 45 Giresun kalite fındık ile hazırlanan, palm yağı ve koruyucu içermeyen kahvaltılık kakaolu fındık kreması.',
      image_url: CATEGORY_IMAGES['hazelnut-cream'][0],
      created_at: daysAgo(6),
    },
    {
      name: '%100 Şekersiz Parçacıklı Yer Fıstığı Ezmesi',
      brand: 'FitAnadolu',
      manufacturer: 'Anadolu Doğal Besinler Ltd. Şti.',
      origin: 'Türkiye',
      barcode: '8690123456002',
      price: 149.50,
      weight_grams: 320,
      order_count: 215,
      ingredients: ['kavrulmuş Osmaniye yer fıstığı'],
      description: 'İlave şeker, palm yağı, tuz ve katkı maddesi içermeyen yüksek proteinli sporcu dostu yer fıstığı ezmesi.',
      image_url: CATEGORY_IMAGES['nut-butter'][0],
      created_at: daysAgo(12),
    },
    {
      name: 'Antep Fıstıklı %70 Bitter El Yapımı Çikolata',
      brand: 'GaziAtölye',
      manufacturer: 'Gaziantep Çikolata ve Şekerleme A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456003',
      price: 118.00,
      weight_grams: 100,
      order_count: 89,
      ingredients: ['kakao kitlesi', 'kakao yağı', 'boz Antep fıstığı', 'pancar şekeri', 'doğal vanilya özütü'],
      description: 'Sadece saf kakao yağı ve taze Gaziantep fıstığı ile üretilen, palm yağı ve yapay aroma barındırmayan gurme bitter çikolata.',
      image_url: CATEGORY_IMAGES.chocolate[0],
      created_at: daysAgo(18),
    },
    {
      name: 'Organik Kuru İncir ve Cevizli Enerji Barı (4lü Paket)',
      brand: 'EgeRota',
      manufacturer: 'Aydın Organik Tarım Ürünleri A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456004',
      price: 134.90,
      weight_grams: 160,
      order_count: 74,
      ingredients: ['organik Aydın kuru inciri', 'ceviz içi', 'yulaf ezmesi', 'tarçın', 'hindistan cevizi yağı'],
      description: 'Rafine şekersiz ve palm yağsız, ara öğünler için doğal meyve şekeriyle tatlandırılmış yüksek lifli sağlıklı atıştırmalık bar.',
      image_url: CATEGORY_IMAGES['energy-bar'][0],
      created_at: daysAgo(9),
    },
    {
      name: 'Çifte Kavrulmuş Susamlı Tahinli Krokan',
      brand: 'TorosLezzet',
      manufacturer: 'Mersin Susam ve Helva Gıda A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456005',
      price: 94.50,
      weight_grams: 200,
      order_count: 56,
      ingredients: ['yerli susam', 'tahin', 'üzüm pekmezi', 'limon suyu'],
      description: 'Üzüm pekmezi ve taş değirmen tahini ile fırınlanan, palm yağı ve glikoz şurubu içermeyen çıtır geleneksel atıştırmalık.',
      image_url: CATEGORY_IMAGES['energy-bar'][2],
      created_at: daysAgo(52),
    },
    {
      name: 'Biberiyeli Glutensiz Karabuğday Krakeri',
      brand: 'AnadoluTahıl',
      manufacturer: 'Konya Sağlıklı Tahıllar San. A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456006',
      price: 79.90,
      weight_grams: 120,
      order_count: 112,
      ingredients: ['karabuğday unu', 'natürel sızma zeytinyağı', 'deniz tuzu', 'keten tohumu', 'biberiye'],
      description: 'Fırınlanmış, zeytinyağlı, glutensiz ve palm yağı içermeyen çıtır karabuğday krakeri.',
      image_url: CATEGORY_IMAGES['glutenfree-cracker'][0],
      created_at: daysAgo(22),
    },

    // 2. TÜRK MALI — PALM YAĞI İÇEREN GIDA / ATIŞTIRMALIKLAR (4 Ürün)
    {
      name: 'Klasik Fındık Kremalı Çıtır Gofret (6lı Ekonomik Paket)',
      brand: 'TatBisküvi',
      manufacturer: 'İstanbul Şekerleme ve Bisküvi San. A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456007',
      price: 84.90,
      weight_grams: 240,
      order_count: 320,
      ingredients: ['buğday unu', 'şeker', 'palm yağı', 'fındık püresi', 'kakao tozu', 'peynir altı suyu tozu', 'soya lesitini'],
      description: 'İnce gofret yaprakları arasında bol fındık kreması dolgulu klasik çay saati atıştırmalığı.',
      image_url: CATEGORY_IMAGES['wafer-biscuit'][2],
      created_at: daysAgo(15),
    },
    {
      name: 'Sütlü Çikolata Kaplamalı Kakaolu Kremalı Bisküvi',
      brand: 'TatBisküvi',
      manufacturer: 'İstanbul Şekerleme ve Bisküvi San. A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456008',
      price: 68.50,
      weight_grams: 180,
      order_count: 194,
      ingredients: ['buğday unu', 'şeker', 'palm yağı', 'tam yağlı süt tozu', 'kakao kitlesi', 'glikoz şurubu', 'kabartıcı'],
      description: 'Sütlü çikolata kaplaması ve yoğun kakaolu kremasıyla sevilen atıştırmalık sandviç bisküvi.',
      image_url: CATEGORY_IMAGES['wafer-biscuit'][0],
      created_at: daysAgo(88),
    },
    {
      name: 'Büyük Boy Kakaolu Fındık Kreması (Aile Boyu)',
      brand: 'KahvaltıKeyfi',
      manufacturer: 'Sakarya Gıda Üretim A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456009',
      price: 164.00,
      weight_grams: 700,
      order_count: 275,
      ingredients: ['şeker', 'palm yağı', 'fındık', 'yağsız süt tozu', 'yağı azaltılmış kakao', 'soya lesitini', 'vanilin'],
      description: 'Ekonomik aile boyu kavanozda kolay sürülebilir kıvamlı kakaolu fındık kreması.',
      image_url: CATEGORY_IMAGES['hazelnut-cream'][1],
      created_at: daysAgo(140),
    },
    {
      name: 'Çikolata Soslu Dolgulu Kakaolu Kek (8li Paket)',
      brand: 'FırınKeyfi',
      manufacturer: 'Bursa Unlu Mamuller Gıda A.Ş.',
      origin: 'Türkiye',
      barcode: '8690123456010',
      price: 112.00,
      weight_grams: 360,
      order_count: 162,
      ingredients: ['buğday unu', 'yumurta', 'şeker', 'palm yağı', 'kakao tozu', 'nem verici gliserol', 'süt tozu'],
      description: 'Yumuşacık kakaolu kek içinde akışkan çikolata sosu bulunan tekli paketlenmiş 8 adet kek.',
      image_url: CATEGORY_IMAGES['wafer-biscuit'][1],
      created_at: daysAgo(19),
    },

    // 3. YUNAN MALI — 20'DEN FAZLA SİPARİŞ EDİLMİŞ ÜRÜNLER (4 Ürün)
    {
      name: 'Kalamata PDO Erken Hasat Natürel Sızma Zeytinyağı',
      brand: 'HellenicGrove',
      manufacturer: 'Peloponnese Olive Mills S.A.',
      origin: 'Yunanistan',
      barcode: '5201020304001',
      price: 485.00,
      weight_grams: 750,
      order_count: 64,
      ingredients: ['%100 Koroneiki cinsi natürel sızma zeytinyağı'],
      description: 'Mora Yarımadası Kalamata bölgesinden soğuk sıkım, düşük asitli (%0.3), meyvemsi aromalı coğrafi işaretli Yunan zeytinyağı.',
      image_url: CATEGORY_IMAGES['olive-oil'][0],
      created_at: daysAgo(40),
    },
    {
      name: 'Geleneksel Fıçı Dinlendirilmiş Yunan Feta Peyniri (PDO)',
      brand: 'CreteDairy',
      manufacturer: 'Epirus Artisan Creamery S.A.',
      origin: 'Yunanistan',
      barcode: '5201020304002',
      price: 269.00,
      weight_grams: 400,
      order_count: 42,
      ingredients: ['pastörize koyun sütü', 'keçi sütü', 'deniz tuzu', 'peynir mayası'],
      description: 'Kayın ağacı fıçılarında salamura edilerek olgunlaştırılmış, %70 koyun ve %30 keçi sütünden gerçek Yunan Feta peyniri.',
      image_url: CATEGORY_IMAGES['olives-tapenade'][1],
      created_at: daysAgo(27),
    },
    {
      name: 'Sakız Adası Doğal Damla Sakızlı Kaşık Reçeli (Submarine)',
      brand: 'ChiosMastiha',
      manufacturer: 'Chios Mastic Growers Association',
      origin: 'Yunanistan',
      barcode: '5201020304003',
      price: 195.00,
      weight_grams: 300,
      order_count: 35,
      ingredients: ['şeker', 'su', 'glikoz', 'Sakız Adası doğal damla sakızı yağı'],
      description: 'Kahve yanında soğuk suya daldırılarak tüketilen, Sakız Adası orijinal damla sakızı aromalı geleneksel Yunan tatlısı.',
      image_url: CATEGORY_IMAGES['jam-honey'][1],
      created_at: daysAgo(14),
    },
    {
      name: 'Atina Kavrumu Geleneksel Yunan Kahvesi (Orta Kavrulmuş)',
      brand: 'AegeanRoast',
      manufacturer: 'Attica Coffee Roasters S.A.',
      origin: 'Yunanistan',
      barcode: '5201020304004',
      price: 178.00,
      weight_grams: 200,
      order_count: 29,
      ingredients: ['%100 Arabica ince çekilmiş kahve çekirdeği'],
      description: 'Bakır cezvede bol köpüklü pişen, yumuşak içimli ve fındıksı notalara sahip geleneksel Yunan kahvesi.',
      image_url: CATEGORY_IMAGES.coffee[0],
      created_at: daysAgo(65),
    },

    // 4. YUNAN MALI — 20'DEN AZ SİPARİŞ EDİLMİŞ ÜRÜNLER (3 Ürün)
    {
      name: 'Olimpos Dağı Ham Yabani Kekik Balı',
      brand: 'OlympusNectar',
      manufacturer: 'Thessaly Apiary Cooperative',
      origin: 'Yunanistan',
      barcode: '5201020304005',
      price: 390.00,
      weight_grams: 450,
      order_count: 14,
      ingredients: ['%100 ham yabani kekik çiçek balı'],
      description: 'Pastörize edilmemiş, yoğun kekik aromalı yüksek rakım Yunan dağ balı.',
      image_url: CATEGORY_IMAGES['jam-honey'][0],
      created_at: daysAgo(95),
    },
    {
      name: 'Kalamata Siyah Zeytin ve Kapari Ezmesi (Tapenade)',
      brand: 'HellenicGrove',
      manufacturer: 'Peloponnese Olive Mills S.A.',
      origin: 'Yunanistan',
      barcode: '5201020304006',
      price: 158.00,
      weight_grams: 190,
      order_count: 9,
      ingredients: ['Kalamata siyah zeytin', 'natürel sızma zeytinyağı', 'kapari', 'kekik', 'sarımsak', 'üzüm sirkesi'],
      description: 'Kahvaltılık ekmek üstü ve meze tabakları için kapari ile zenginleştirilmiş Akdeniz zeytin ezmesi.',
      image_url: CATEGORY_IMAGES['olives-tapenade'][0],
      created_at: daysAgo(11),
    },
    {
      name: 'Selanik Usulü Bademli Sade Tahin Helvası',
      brand: 'ThessalonikiSweet',
      manufacturer: 'Macedonia Halva Craft S.A.',
      origin: 'Yunanistan',
      barcode: '5201020304007',
      price: 215.00,
      weight_grams: 400,
      order_count: 17,
      ingredients: ['tahin', 'şeker', 'bütün kavrulmuş badem', 'çöven kökü özütü', 'palm yağı'],
      description: 'El işçiliğiyle katmanlı dokuda hazırlanan bademli Selanik usulü tahin helvası.',
      image_url: CATEGORY_IMAGES['nut-butter'][2],
      created_at: daysAgo(110),
    },

    // 5. DİĞER ÜLKELER (İTALYA, ALMANYA, İSPANYA, BELÇİKA, FRANSA, JAPONYA - 7 Ürün)
    {
      name: 'Bronz Kalıp Organik Tam Buğday Penne Makarna',
      brand: 'PastificioRoma',
      manufacturer: 'Molino e Pastificio Emilia S.r.l.',
      origin: 'İtalya',
      barcode: '8005544332001',
      price: 129.00,
      weight_grams: 500,
      order_count: 93,
      ingredients: ['organik tam durum buğdayı irmiği', 'kaynak suyu'],
      description: 'Bronz kalıptan geçirildiği için sosu mükemmel tutan, düşük sıcaklıkta yavaş kurutulmuş İtalyan makarnası.',
      image_url: CATEGORY_IMAGES.pasta[1],
      created_at: daysAgo(21),
    },
    {
      name: 'Cenova Usulü Taze Fesleğenli Pesto Sosu',
      brand: 'CucinaLiguria',
      manufacturer: 'Liguria Gourmet Foods S.p.A.',
      origin: 'İtalya',
      barcode: '8005544332002',
      price: 185.00,
      weight_grams: 190,
      order_count: 78,
      ingredients: ['Cenova fesleğeni', 'natürel sızma zeytinyağı', 'Parmigiano Reggiano peyniri', 'çam fıstığı', 'kaju', 'sarımsak', 'deniz tuzu'],
      description: 'Gerçek DOP fesleğen, çam fıstığı ve zeytinyağı ile hazırlanan otantik İtalyan pesto sosu.',
      image_url: CATEGORY_IMAGES['sauce-vinegar'][0],
      created_at: daysAgo(5),
    },
    {
      name: 'Barista Organik Şekersiz Yulaf İçeceği',
      brand: 'AlpenHafer',
      manufacturer: 'Bavaria Plant Drinks GmbH',
      origin: 'Almanya',
      barcode: '4008877665001',
      price: 119.90,
      weight_grams: 1000,
      order_count: 131,
      ingredients: ['su', 'organik yulaf', 'soğuk sıkım kolza yağı', 'deniz tuzu'],
      description: 'Kahve ve latte için kremsi köpük oluşturan, ilave şekersiz, laktozsuz ve vegan Alman yulaf sütü.',
      image_url: CATEGORY_IMAGES['plant-milk'][2],
      created_at: daysAgo(16),
    },
    {
      name: 'Kavrulmuş Bademli Organik Müsli (Kuru Meyveli)',
      brand: 'MorgenKorn',
      manufacturer: 'Schwarzwald Cereals GmbH',
      origin: 'Almanya',
      barcode: '4008877665002',
      price: 229.00,
      weight_grams: 600,
      order_count: 47,
      ingredients: ['tam yulaf ezmesi', 'çavdar gevreği', 'kavrulmuş badem', 'kuru üzüm', 'kurutulmuş elma', 'ay çekirdeği'],
      description: 'Şeker ilavesiz ve palm yağsız, yüksek lif oranlı kahvaltılık Alman granola ve müsli karışımı.',
      image_url: CATEGORY_IMAGES['muesli-granola'][1],
      created_at: daysAgo(74),
    },
    {
      name: '%85 Kakao Tek Kökenli Belçika Bitter Kuvertür Tablet',
      brand: 'BrugesCacao',
      manufacturer: 'Antwerp Fine Chocolates N.V.',
      origin: 'Belçika',
      barcode: '5412345678001',
      price: 169.00,
      weight_grams: 125,
      order_count: 84,
      ingredients: ['kakao kitlesi', 'kakao yağı', 'ham kamış şekeri', 'doğal burbon vanilya'],
      description: 'Sadece saf kakao yağıyla temperlenmiş, düşük şekerli ve yoğun aromalı gerçek Belçika bitter çikolatası.',
      image_url: CATEGORY_IMAGES.chocolate[1],
      created_at: daysAgo(25),
    },
    {
      name: 'Endülüs Tütsülenmiş Tatlı Kırmızı Biber (Pimentón)',
      brand: 'SolDeEspana',
      manufacturer: 'La Vera Spices S.L.',
      origin: 'İspanya',
      barcode: '8410987654001',
      price: 142.00,
      weight_grams: 75,
      order_count: 38,
      ingredients: ['meşe odununda tütsülenmiş kırmızı biber'],
      description: 'Meşe odunu dumanında kurutulup taş değirmende öğütülmüş, et ve sebze yemeklerine isli aroma katan İspanyol baharatı.',
      image_url: CATEGORY_IMAGES['sauce-vinegar'][2],
      created_at: daysAgo(165),
    },
    {
      name: 'Uji Seremoniyal Kalite Organik Matcha Yeşil Çay Tozu',
      brand: 'KyotoLeaf',
      manufacturer: 'Uji Tea Co. Ltd.',
      origin: 'Japonya',
      barcode: '4901234567001',
      price: 445.00,
      weight_grams: 50,
      order_count: 52,
      ingredients: ['%100 gölgede yetiştirilmiş organik yeşil çay yaprağı tozu'],
      description: 'Kyoto Uji bölgesinden ilk hasat, yüksek antioksidanlı, canlı yeşil renkli seremoniyal matcha çayı.',
      image_url: CATEGORY_IMAGES['tea-matcha'][0],
      created_at: daysAgo(33),
    },
  ];
}

function getSeedProducts() {
  const products = getBaseTestProducts().map((item) => {
    const inferredCat = inferCategoryKey(stripBrandPrefix(item.name, item.brand));
    const enFields = translateProductToEnglish(item, inferredCat);
    return {
      ...item,
      ...enFields,
      image_url: resolveProductImage(item, inferredCat),
    };
  });
  const usedBarcodes = new Set(products.map((p) => p.barcode));
  const usedNames = new Set(products.map((p) => p.name));
  const rng = createRng(20261224);

  let seq = 10001;

  for (const cat of SUBCATEGORIES) {
    for (let i = 0; i < cat.count; i += 1) {
      const origin = cat.origins[i % cat.origins.length];
      const meta = ORIGIN_META[origin];
      const producer = meta.producers[(i + Math.floor(rng() * meta.producers.length)) % meta.producers.length];

      const variant = cat.variants[i % cat.variants.length];
      const modifier = cat.modifiers[Math.floor(i / cat.variants.length) % cat.modifiers.length];
      const weightGrams = cat.weights[i % cat.weights.length];

      let name = `${producer.brand} ${variant} (${modifier})`;
      if (usedNames.has(name)) {
        name = `${producer.brand} ${variant} (${weightGrams} g · ${modifier})`;
      }
      if (usedNames.has(name)) {
        name = `${origin} ${producer.brand} ${variant} ${weightGrams} g`;
      }
      usedNames.add(name);

      let barcode;
      do {
        barcode = `${meta.prefix}90${String(seq).padStart(8, '0')}`;
        seq += 1;
      } while (usedBarcodes.has(barcode));
      usedBarcodes.add(barcode);

      const [minP, maxP] = cat.priceRange;
      const weightRatio = (cat.weights.indexOf(weightGrams) + 1) / cat.weights.length;
      const rawPrice = minP + (maxP - minP) * (0.25 + 0.55 * weightRatio + 0.2 * rng());
      const price = Math.round(rawPrice * 2) / 2;

      const orderCount = Math.floor(Math.pow(rng(), 1.45) * 420) + 3;
      const createdDaysAgo = Math.floor(rng() * 180) + 1;

      const ingredients = cat.buildIngredients(variant, i);
      const description = cat.buildDesc(variant, origin, ingredients);
      const candidate = { name, brand: producer.brand, barcode, ingredients };
      const imageUrl = resolveProductImage(candidate, cat.key);
      const enFields = buildGeneratedProductEnglish({
        brand: producer.brand,
        origin,
        variant,
        modifier,
        weightGrams,
        catKey: cat.key,
        ingredients,
        name,
      });

      products.push({
        name,
        ...enFields,
        brand: producer.brand,
        manufacturer: producer.manufacturer,
        origin,
        barcode,
        price,
        weight_grams: weightGrams,
        order_count: orderCount,
        ingredients,
        description,
        image_url: imageUrl,
        created_at: daysAgo(createdDaysAgo),
      });
    }
  }

  return products;
}

module.exports = {
  CATEGORY_IMAGES,
  inferCategoryKey,
  resolveProductImage,
  getSeedProducts,
};
