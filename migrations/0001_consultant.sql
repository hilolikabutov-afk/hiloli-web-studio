CREATE TABLE IF NOT EXISTS consult_limits (
  bucket TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS consult_limits_expiration ON consult_limits (expires_at);
CREATE TABLE IF NOT EXISTS consult_leads (
  id TEXT PRIMARY KEY,
  request_key TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL,
  consent_at INTEGER NOT NULL,
  consent_version TEXT NOT NULL DEFAULT 'v1',
  status TEXT NOT NULL DEFAULT 'new',
  source TEXT NOT NULL DEFAULT 'somondigital.com',
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  service TEXT NOT NULL,
  description TEXT NOT NULL,
  budget TEXT NOT NULL DEFAULT '',
  timing TEXT NOT NULL DEFAULT '',
  notification TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt INTEGER NOT NULL DEFAULT 0,
  claimed_at INTEGER,
  telegram_message_id INTEGER
);
CREATE INDEX IF NOT EXISTS consult_lead_queue ON consult_leads (notification, next_attempt);
CREATE INDEX IF NOT EXISTS consult_lead_created ON consult_leads (created_at);
