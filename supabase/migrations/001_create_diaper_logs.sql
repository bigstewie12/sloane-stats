CREATE TABLE IF NOT EXISTS diaper_logs (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  logged_at  timestamptz NOT NULL DEFAULT now(),
  type       text        NOT NULL CHECK (type IN ('pee', 'poop', 'both')),
  notes      text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_diaper_logs_logged_at ON diaper_logs (logged_at DESC);
