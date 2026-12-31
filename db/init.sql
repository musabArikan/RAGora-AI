-- RAGora AI - PostgreSQL + pgvector Başlangıç ve Çift Dil (EN/TR) Şeması
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  name_en VARCHAR(255),
  category_en VARCHAR(120),
  brand VARCHAR(150) NOT NULL,
  manufacturer VARCHAR(200) NOT NULL,
  origin VARCHAR(100) NOT NULL,
  origin_country_en VARCHAR(100),
  barcode VARCHAR(13) UNIQUE NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  order_count INTEGER NOT NULL DEFAULT 0 CHECK (order_count >= 0),
  ingredients TEXT[] NOT NULL DEFAULT '{}',
  ingredients_en TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  embedding vector(768)
);

-- Mevcut veritabanları için güvenli sütun göçleri (veri ve vektörler korunur)
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS name_en VARCHAR(255);
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_en VARCHAR(120);
ALTER TABLE products ADD COLUMN IF NOT EXISTS origin_country_en VARCHAR(100);
ALTER TABLE products ADD COLUMN IF NOT EXISTS ingredients_en TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS description_en TEXT NOT NULL DEFAULT '';

-- pgvector kosinüs benzerliği için HNSW indeksi
CREATE INDEX IF NOT EXISTS idx_products_embedding_hnsw
  ON products USING hnsw (embedding vector_cosine_ops);

-- Türkçe Full-Text Search (FTS) indeksi
CREATE INDEX IF NOT EXISTS idx_products_fts_turkish
  ON products USING GIN (
    to_tsvector(
      'turkish',
      COALESCE(name, '') || ' ' ||
      COALESCE(brand, '') || ' ' ||
      COALESCE(manufacturer, '') || ' ' ||
      COALESCE(origin, '') || ' ' ||
      COALESCE(description, '')
    )
  );

-- İngilizce Full-Text Search (FTS) indeksi
CREATE INDEX IF NOT EXISTS idx_products_fts_english
  ON products USING GIN (
    to_tsvector(
      'english',
      COALESCE(name_en, '') || ' ' ||
      COALESCE(category_en, '') || ' ' ||
      COALESCE(brand, '') || ' ' ||
      COALESCE(manufacturer, '') || ' ' ||
      COALESCE(origin_country_en, '') || ' ' ||
      COALESCE(description_en, '')
    )
  );

-- İçindekiler dizileri için GIN indeksleri (TR + EN)
CREATE INDEX IF NOT EXISTS idx_products_ingredients_gin
  ON products USING GIN (ingredients);
CREATE INDEX IF NOT EXISTS idx_products_ingredients_en_gin
  ON products USING GIN (ingredients_en);

-- Sık filtrelenen kolonlar için B-Tree indeksleri
CREATE INDEX IF NOT EXISTS idx_products_origin ON products (LOWER(origin));
CREATE INDEX IF NOT EXISTS idx_products_origin_en ON products (LOWER(origin_country_en));
CREATE INDEX IF NOT EXISTS idx_products_brand ON products (LOWER(brand));
CREATE INDEX IF NOT EXISTS idx_products_price ON products (price);
CREATE INDEX IF NOT EXISTS idx_products_order_count ON products (order_count DESC);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_weight_grams ON products (weight_grams);
