-- Enable RLS on all tables
ALTER TABLE diaper_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE feeding_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tummy_time_logs ENABLE ROW LEVEL SECURITY;

-- All authenticated users share full access (family app)
CREATE POLICY "authenticated_full_access" ON diaper_logs
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_full_access" ON feeding_logs
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_full_access" ON tummy_time_logs
  FOR ALL USING (auth.role() = 'authenticated');
