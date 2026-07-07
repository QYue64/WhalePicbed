CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  object_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  public_url TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_accessed_at TEXT,
  views INTEGER NOT NULL DEFAULT 0,
  width INTEGER,
  height INTEGER
);

CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_images_object_key ON images(object_key);
CREATE INDEX IF NOT EXISTS idx_images_dimensions ON images(width, height);
