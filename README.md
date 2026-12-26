# RAGora AI

**PostgreSQL `pgvector` Hibrit Arama & Halüsinasyonsuz Gemini RAG Ürün Kataloğu**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-0F172A?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![pgvector](https://img.shields.io/badge/pgvector-768--D%20HNSW-EA580C)
![Gemini API](https://img.shields.io/badge/Gemini%20API-REST%20%2B%20RAG-4285F4?logo=google&logoColor=white)
![Neon](https://img.shields.io/badge/Neon-Serverless%20Postgres-00E599?logo=postgresql&logoColor=0F172A)
![Vercel](https://img.shields.io/badge/Vercel-Serverless-000000?logo=vercel&logoColor=white)

> **Canlı Demo:** `https://ragora-ai.vercel.app` *(Vercel dağıtımı sonrası kendi proje adresinizi buraya ekleyin)*

---

## Proje Özeti

**RAGora AI**, 500 gerçekçi gıda ürününden oluşan bir e-ticaret kataloğu üzerinde **PostgreSQL Full-Text Search (Türkçe FTS)**, **kesin SQL içerik/fiyat/menşei filtreleri** ve **768 boyutlu `pgvector` anlamsal vektör aramasını** tek bir hibrit sorguda birleştiren tam yığın (full-stack) bir ürün keşif ve akıllı asistan uygulamasıdır.

Framework veya ağır ORM/LangChain katmanları olmadan saf Node.js, Express, `pg` ve Vanilla JS ile geliştirilmiş; lokal Docker + Ollama ortamından Neon + Vercel Serverless bulut mimarisine kesintisiz geçiş için tasarlanmıştır.

---

## Öne Çıkan Mühendislik Özellikleri

- **500 Ürün + 68 Doğrulanmış Yerel Fotoğraf:** 16 alt kategori ve 10 menşe ülkesine yayılmış 500 ürün, kırık dış link olmadan yerel `/images/products/` klasöründen sunulur ve her ürün adı/içeriğine göre deterministik `resolveProductImage()` eşleştiricisiyle birebir doğru fotoğrafa bağlanır.
- **Asimetrik 768-D Vektör Araması (`taskType`):** Gemini `gemini-embedding-001` (`outputDimensionality: 768` + L2 normalizasyonu) ile ürünler `RETRIEVAL_DOCUMENT`, kullanıcı sorguları `RETRIEVAL_QUERY` görev tipiyle vektörlenir; sayısal gürültü (barkod, fiyat, sipariş sayısı) embedding metninden dışlanarak saf anlamsal doğruluk korunur.
- **Kalibre Edilmiş Saf Anlamsal Koruma (`0.65` / `0.06`):** Kelime eşleşmesi varken `0.40 * keyword + 0.60 * vector` hibrit skoru uygulanır; kelime eşleşmesi sıfır olan saf anlamsal sorgularda skor ezilmeden doğrudan `vector_score` kullanılır ve `vector_score >= GREATEST(0.65, top_vector_score - 0.06)` eşiğiyle alakasız sonuçlar elenir.
- **Kısa Türkçe Kelime Başlangıcı Koruması (`~*`):** 4 karakter ve daha kısa arama terimlerinde (`"arı"`, `"çay"`, `"bal"`, `"un"`) serbest `LIKE '%term%'` yerine Türkçe harflere duyarlı kelime başlangıcı regex sınırı (`(^|[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ])`) kullanılır; böylece `"arı"` araması `"Hicaz Narı"` veya `"Meyve Barı"` ile eşleşmeden doğrudan bal ve arı ürünlerini öne çıkarır.
- **Halüsinasyonsuz 2 Aşamalı RAG + Sorgu Analizi:** AI Asistan önce doğal dildeki sorudan yapılandırılmış JSON filtreleri çıkarır, ardından yalnızca PostgreSQL'den dönen doğrulanmış ürün kayıtlarına dayanarak yanıt üretir. Yanıt altında `48x48` fotoğraflı kanıt kartları, açılır **Sorgu Analizi (SQL + pgvector)** JSON denetleyicisi ve **Bu Filtreleri Kataloğa Uygula** aksiyonu sunar.
- **Çoklu AI Sağlayıcı & Dinamik Geçiş:** Gemini REST API, yerel Ollama (`nomic-embed-text` + `qwen2.5:3b`) ve OpenAI uyumlu uç noktalar sunucuyu yeniden başlatmadan arayüzden değiştirilebilir.

---

## Mimari Akış

```mermaid
flowchart LR
    U["Kullanıcı / Tarayıcı (public/)"] -->|Hibrit Arama & Filtreler| API["Express API (server.js / api/index.js)"]
    U -->|Doğal Dil Soru| RAG["RAG Servisi (services/ragService.js)"]
    RAG -->|1. JSON Filtre Çıkarma| AI["AI Sağlayıcı (Gemini / Ollama / OpenAI)"]
    RAG -->|2. Hibrit Sorgu| SEARCH["Arama Servisi (services/searchService.js)"]
    API --> SEARCH
    SEARCH -->|RETRIEVAL_QUERY 768-D| AI
    SEARCH -->|SQL Filtre + FTS + pgvector HNSW| DB[("PostgreSQL + pgvector (Lokal / Neon)")]
    DB -->|Doğrulanmış Ürün Kayıtları| RAG
    RAG -->|3. Kanıtlı Türkçe Yanıt| AI
    AI -->|Yanıt + Kanıt Kartları + SQL/JSON| U
```

---

## Dizin Yapısı

```text
ragora-ai/
├── api/
│   └── index.js              # Vercel Serverless Function giriş noktası
├── db/
│   ├── init.sql              # pgvector eklentisi, tablo ve HNSW/GIN/FTS indeksleri
│   ├── pool.js               # Lokal & Neon SSL destekli PostgreSQL bağlantı havuzu
│   ├── schema.js             # Güvenli şema doğrulama ve sağlık metrikleri
│   └── seedData.js           # 500 ürün ve deterministik resolveProductImage eşleştirici
├── public/
│   ├── favicon.svg           # RAGora vektör sekme ikonu
│   ├── index.html            # Tek sayfa arayüz iskeleti
│   ├── styles.css            # Roboto tabanlı açık/koyu tema tasarım sistemi
│   ├── app.js                # Filtreleme, sayfalama, modallar ve popup AI Asistan
│   └── images/products/      # 68 adet görsel olarak doğrulanmış ürün fotoğrafı
├── scripts/
│   └── pushToCloudDb.js      # 500 ürün + 500 hazır vektörü Neon'a aktarma betiği
├── services/
│   ├── aiProvider.js         # Gemini, Ollama ve OpenAI uyumlu REST istemcisi
│   ├── ragService.js         # 2 aşamalı JSON filtre çıkarımı + kanıtlı RAG yanıtı
│   ├── searchService.js      # Hibrit SQL + Türkçe FTS + pgvector arama motoru
│   └── seedService.js        # 50'lik batch embedding, reindex ve --sync-images
├── docker-compose.yml        # Lokal PostgreSQL + pgvector konteyneri
├── seed.js                   # Veritabanı yükleme ve bakım CLI aracı
├── server.js                 # Express uygulaması (lokal sunucu + serverless export)
├── vercel.json               # Vercel routing ve serverless zaman aşımı (30 sn)
└── .env.example              # Ortam değişkenleri şablonu
```

---

## API Uç Noktaları

| Yöntem | Uç Nokta | Açıklama |
|---|---|---|
| `GET` | `/api/health` | Veritabanı, `pgvector` sürümü, ürün/vektör sayısı ve aktif AI yapılandırması |
| `GET` | `/api/products` | Hibrit arama (`q`), tüm SQL/içerik filtreleri, sıralama ve sunucu taraflı sayfalama (`page`, `limit`) |
| `GET` | `/api/products/facets` | Sol filtre paneli için canlı menşei, marka, fiyat/ağırlık ve içerik fasetleri |
| `GET` | `/api/products/:id` | Tekil ürün detayı |
| `POST` | `/api/products` | Yeni ürün ekler ve 768-D arama vektörünü otomatik kaydeder |
| `POST` | `/api/products/reindex` | Tüm veya eksik ürünlerin vektörlerini 50'lik paketler halinde yeniden oluşturur |
| `POST` | `/api/assistant/chat` | 2 aşamalı RAG sohbeti (çıkarılan JSON filtreler + eşleşen ürünler + kanıtlı yanıt) |
| `GET` / `POST` | `/api/ai/config` | Aktif AI sağlayıcı ve model ayarlarını okur / çalışma anında günceller |
| `POST` | `/api/ai/test` | Aktif sağlayıcı için canlı embedding + LLM bağlantı testi çalıştırır |

---

## Lokal Kurulum (Docker + PostgreSQL pgvector)

1. Bağımlılıkları yükleyin ve ortam dosyasını oluşturun:
   ```bash
   npm install
   cp .env.example .env
   ```
2. `.env` içinde kullanacağınız AI sağlayıcıyı (`AI_PROVIDER=gemini` + `GEMINI_API_KEY` veya `AI_PROVIDER=ollama`) ayarlayın.
3. PostgreSQL (`pgvector`) veritabanını Docker ile başlatın:
   ```bash
   docker-compose up -d
   ```
4. Uygulamayı başlatın (veritabanı boşsa ilk açılışta 500 ürün ve vektörleri yüklenir):
   ```bash
   npm start
   ```
   Tarayıcıdan `http://localhost:4000` adresini açın.

---

## Bulut Dağıtımı (Neon PostgreSQL + Vercel)

1. **Neon Veritabanı Oluşturun:** [Neon](https://neon.tech) üzerinde yeni bir PostgreSQL projesi açın ve pooled bağlantı adresini (`?sslmode=require`) kopyalayın.
2. **500 Ürün ve 500 Hazır Vektörü Sıfır API Maliyetiyle Aktarın:**
   Lokal veritabanınız hazırken, Gemini API'ye tek bir istek bile atmadan tüm ürünleri ve 768 boyutlu vektörleri doğrudan Neon'a aktarın:
   ```bash
   node scripts/pushToCloudDb.js --target="postgresql://USER:PASSWORD@ep-xxx.neon.tech/neondb?sslmode=require"
   ```
3. **Vercel'e Bağlayın:** GitHub deponuzu Vercel'e aktarın ve şu Environment Variables değerlerini ekleyin:
   - `DATABASE_URL` → Neon PostgreSQL bağlantı adresiniz
   - `AI_PROVIDER` → `gemini`
   - `GEMINI_API_KEY` → Gemini API anahtarınız
   - `GEMINI_LLM_MODEL` → `gemini-2.5-flash` *(veya kullandığınız Gemini modeli)*
   - `GEMINI_EMBED_MODEL` → `gemini-embedding-001`
4. **Dağıtım:** `vercel.json` üzerinden `/api/*` istekleri otomatik olarak `api/index.js` Serverless Function'ına (`maxDuration: 30`), `public/` klasörü ise doğrudan Vercel CDN'e dağıtılır.

---

## Yararlı CLI Komutları

| Komut | Açıklama |
|---|---|
| `npm start` | Lokal Express sunucusunu `PORT` (varsayılan `4000`) üzerinde başlatır |
| `npm run seed` | Tablo boşsa 500 ürünü ve vektörlerini yükler |
| `npm run seed:reindex` | Ürün vektörlerini aktif AI sağlayıcıyla 50'lik paketlerde yeniler |
| `npm run seed:sync-images` | Mevcut satır ve vektörlere dokunmadan yalnızca `image_url` alanlarını günceller |
| `npm run db:push-cloud` | Lokal veritabanındaki ürünleri ve hazır `pgvector` vektörlerini `TARGET_DATABASE_URL` hedefine aktarır |
