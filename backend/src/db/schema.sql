-- AIpDOOH 数据库 Schema (SQLite)
-- 7 张表：users / sessions / daily_reports / approvals / api_cache / ai_decisions / agent_health

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK(role IN ('admin','boss','sales','cs','ops','rd')),
  display_name  TEXT NOT NULL,
  avatar        TEXT,
  status        INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL,
  token      TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS daily_reports (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  date       TEXT NOT NULL,
  content    TEXT NOT NULL,
  ai_summary TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(user_id) REFERENCES users(id),
  UNIQUE(user_id, date)
);

CREATE TABLE IF NOT EXISTS approvals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  type        TEXT NOT NULL CHECK(type IN ('contract','creative','campaign')),
  ref_id      TEXT NOT NULL,
  status      TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
  requester_id INTEGER NOT NULL,
  approver_id INTEGER,
  comment     TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  decided_at  TEXT,
  FOREIGN KEY(requester_id) REFERENCES users(id),
  FOREIGN KEY(approver_id)  REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS api_cache (
  cache_key  TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS ai_decisions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL,
  question    TEXT NOT NULL,
  routed_agents TEXT NOT NULL,
  answer_json TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS agent_health (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id    TEXT NOT NULL,
  status      TEXT NOT NULL CHECK(status IN ('up','down','degraded')),
  latency_ms  INTEGER,
  message     TEXT,
  checked_at  TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE INDEX IF NOT EXISTS idx_daily_user_date   ON daily_reports(user_id, date);
CREATE INDEX IF NOT EXISTS idx_approval_status   ON approvals(status);
CREATE INDEX IF NOT EXISTS idx_ai_decisions_user ON ai_decisions(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_health_id   ON agent_health(agent_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_token    ON sessions(token);
