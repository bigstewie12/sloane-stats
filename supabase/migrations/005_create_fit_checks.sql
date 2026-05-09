CREATE TABLE IF NOT EXISTS fit_checks (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  photo_url  text        NOT NULL,
  caption    text,
  hearts     integer     NOT NULL DEFAULT 0,
  logged_at  timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_fit_checks_logged_at ON fit_checks (logged_at DESC);

ALTER TABLE fit_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "authenticated_full_access" ON fit_checks
  FOR ALL USING (auth.role() = 'authenticated');
