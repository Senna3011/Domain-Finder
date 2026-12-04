-- ============================================================
-- Domain Finder — Supabase Database Schema (DDL)
-- Diterapkan pada proyek Supabase saat persiapan Fase 0.
-- Referensi: plan utama §4 Delta Skema.
-- ============================================================

-- Aktifkan pgcrypto untuk gen_random_uuid
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabel profiles (Supabase Auth user extension)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'PENELITI', -- PENELITI|OPERATOR|ADMIN
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel domains
CREATE TABLE IF NOT EXISTS domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_name VARCHAR(255) NOT NULL UNIQUE,
  pipeline_stage VARCHAR(20) NOT NULL DEFAULT 'DISCOVERED', -- DISCOVERED|SHORTLISTED|APPROVED|PURCHASED|RESTORE|FLAGGED
  total_score INTEGER DEFAULT 0,
  availability_status VARCHAR(20) DEFAULT 'UNKNOWN', -- UNKNOWN|AVAILABLE|PURCHASED|FLAGGED
  purchase_price_usd NUMERIC(10,2),
  source_type VARCHAR(20) DEFAULT 'csv', -- csv|manual|scraper
  domain_age_years INTEGER,
  referring_domains INTEGER DEFAULT 0,
  snapshots_count INTEGER DEFAULT 0,
  ai_topic VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel snapshots (Wayback Machine)
CREATE TABLE IF NOT EXISTS snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  timestamp VARCHAR(20) NOT NULL,
  original_url TEXT NOT NULL,
  status_code VARCHAR(10),
  mime_type VARCHAR(50),
  digest VARCHAR(64),
  storage_path TEXT, -- path di Supabase Storage (ganti local_bundle_path)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel ai_assessments
CREATE TABLE IF NOT EXISTS ai_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  snapshot_id UUID REFERENCES snapshots(id),
  clean_score INTEGER DEFAULT 0,
  risk_flags TEXT[] DEFAULT '{}',
  topic VARCHAR(100),
  summary TEXT,
  is_deep_analysis BOOLEAN DEFAULT FALSE,
  tokens_used INTEGER DEFAULT 0,
  cost_usd NUMERIC(10,6) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel purchases
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  purchase_price_usd NUMERIC(10,2) NOT NULL,
  purchase_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel deployments
CREATE TABLE IF NOT EXISTS deployments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  adapter VARCHAR(20) NOT NULL, -- cloudflare_pages|aws_s3
  deploy_url TEXT,
  uptime_status VARCHAR(20), -- UP|DOWN|EXPIRED|UNKNOWN
  checked_at TIMESTAMPTZ,
  cost_usd NUMERIC(10,6) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel background_jobs
CREATE TABLE IF NOT EXISTS background_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type VARCHAR(20) NOT NULL, -- rdap|broken_link|ai_audit|restore|monitoring
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending|running|completed|failed
  payload JSONB DEFAULT '{}',
  result JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel system_settings
CREATE TABLE IF NOT EXISTS system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_ai_budget_usd NUMERIC(10,4) DEFAULT 0,
  shortlist_threshold INTEGER DEFAULT 75,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Indeks (NFR: <3 dtk @10.000 baris)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_domains_stage ON domains(pipeline_stage);
CREATE INDEX IF NOT EXISTS idx_domains_score ON domains(total_score DESC);
CREATE INDEX IF NOT EXISTS idx_domains_source ON domains(source_type);
CREATE INDEX IF NOT EXISTS idx_domains_avail ON domains(availability_status);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON background_jobs(status);
CREATE INDEX IF NOT EXISTS idx_ai_domain ON ai_assessments(domain_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_domain ON snapshots(domain_id);
CREATE INDEX IF NOT EXISTS idx_purchases_domain ON purchases(domain_id);
CREATE INDEX IF NOT EXISTS idx_deployments_domain ON deployments(domain_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);