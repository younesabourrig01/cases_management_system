export const initSchemaSql = `
-- Phones table
CREATE TABLE IF NOT EXISTS phones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT DEFAULT '',
  image TEXT DEFAULT '',
  is_deleted INTEGER NOT NULL DEFAULT 0,
  deleted_at TEXT DEFAULT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  sync_status TEXT NOT NULL DEFAULT 'synced' -- 'synced' | 'pending_create' | 'pending_update' | 'pending_delete'
);

CREATE INDEX IF NOT EXISTS idx_phones_sync_status ON phones(sync_status);
CREATE INDEX IF NOT EXISTS idx_phones_is_deleted ON phones(is_deleted);

-- Cases table
CREATE TABLE IF NOT EXISTS cases (
  id TEXT PRIMARY KEY,
  phone_id TEXT NOT NULL,
  name TEXT NOT NULL,
  image TEXT DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 0,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  deleted_at TEXT DEFAULT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  sync_status TEXT NOT NULL DEFAULT 'synced',
  FOREIGN KEY (phone_id) REFERENCES phones(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_cases_phone_id ON cases(phone_id);
CREATE INDEX IF NOT EXISTS idx_cases_sync_status ON cases(sync_status);
CREATE INDEX IF NOT EXISTS idx_cases_is_deleted ON cases(is_deleted);

-- Metadata store (last sync checkpoint, etc.)
CREATE TABLE IF NOT EXISTS sync_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;
