CREATE TABLE IF NOT EXISTS tummy_time_logs (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  logged_at  timestamptz NOT NULL DEFAULT now(),
  minutes    integer     NOT NULL CHECK (minutes > 0),
  notes      text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_tummy_time_logs_logged_at ON tummy_time_logs (logged_at DESC);
