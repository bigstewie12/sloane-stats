CREATE TABLE IF NOT EXISTS feeding_logs (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  logged_at     timestamptz NOT NULL DEFAULT now(),
  feeding_type  text        NOT NULL CHECK (feeding_type IN ('breast', 'bottle')),
  left_minutes  integer,
  right_minutes integer,
  ounces        numeric(5,2),
  milk_type     text        CHECK (milk_type IN ('breast_milk', 'formula')),
  notes         text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_feeding_logs_logged_at ON feeding_logs (logged_at DESC);
