CREATE TABLE IF NOT EXISTS spend_presets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  users INTEGER NOT NULL,
  invoices INTEGER NOT NULL,
  trips INTEGER NOT NULL,
  cycle TEXT NOT NULL CHECK (cycle IN ('annual', 'monthly')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_spend_presets_owner_created ON spend_presets (owner_user_id, created_at DESC);
