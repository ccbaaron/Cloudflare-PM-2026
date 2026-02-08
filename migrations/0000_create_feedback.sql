-- Store aggregated feedback with sentiment and themes
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  source_label TEXT NOT NULL,
  author TEXT,
  text TEXT NOT NULL,
  created_at TEXT NOT NULL,
  -- Workers AI sentiment
  sentiment_label TEXT NOT NULL,
  sentiment_score REAL,
  -- Keyword-derived
  urgency_label TEXT NOT NULL,
  value_label TEXT NOT NULL,
  themes TEXT NOT NULL
);

-- Index for dashboard ordering and digest window
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at DESC);
