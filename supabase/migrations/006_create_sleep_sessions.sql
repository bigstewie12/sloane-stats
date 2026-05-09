CREATE TABLE IF NOT EXISTS sleep_sessions (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  fell_asleep_at  timestamptz NOT NULL,
  woke_for_day_at timestamptz,
  wake_windows    jsonb       NOT NULL DEFAULT '[]',
  notes           text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_sleep_sessions_fell_asleep_at ON sleep_sessions (fell_asleep_at DESC);

-- RLS
ALTER TABLE sleep_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can do everything on sleep_sessions"
  ON sleep_sessions
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
