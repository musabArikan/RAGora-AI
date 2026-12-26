-- TrendMaya AI - PostgreSQL + pgvector Başlangıç Şeması
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(150) NOT NULL,
  manufacturer VARCHAR(200) NOT NULL,
  origin VARCHAR(100) NOT NULL,
  barcode VARCHAR(13) UNIQUE NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  order_count INTEGER NOT NULL DEFAULT 0 CHECK (order_count >= 0),
  ingredients TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  embedding vector(768)
);

-- Mevcut veritabanları için güvenli image_url sütunu göçü
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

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

-- İçindekiler dizisi için GIN indeksi
CREATE INDEX IF NOT EXISTS idx_products_ingredients_gin
  ON products USING GIN (ingredients);

-- Sık filtrelenen kolonlar için B-Tree indeksleri
CREATE INDEX IF NOT EXISTS idx_products_origin ON products (LOWER(origin));
CREATE INDEX IF NOT EXISTS idx_products_brand ON products (LOWER(brand));
CREATE INDEX IF NOT EXISTS idx_products_price ON products (price);
CREATE INDEX IF NOT EXISTS idx_products_order_count ON products (order_count DESC);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_weight_grams ON products (weight_grams);
