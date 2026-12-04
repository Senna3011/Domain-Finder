# ARCHITECTURE — Pesat Domain Finder (`domainfinder.pesat.ai`)

**Versi:** 1.1 (Synced with `PRD_Domain_Finder_v1.1.md`, `API_SPEC.md`, & `UI_SPEC.md`)  
**Arsitektur:** Greenfield Build (Terpisah dari `pesat.app` Showroom)

---

## 1. Gambaran Umum Arsitektur Sistem

Aplikasi `domainfinder.pesat.ai` dirancang menggunakan pendekatan **Modular Monolith + Asynchronous Background Worker** agar ringan dijalankan pada *free tier* saat fase prototipe ($0), namun siap ditingkatkan (*scale-up*) saat memproses ribuan domain secara massal.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (domainfinder.pesat.ai)                 │
│   Next.js (App Router) / SPA · Figtree UI · Deployed on Cloudflare/Vercel│
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / REST JSON
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          API LAYER & AUTH GUARD                         │
│   Role-Based Access Control (Peneliti / Operator / Admin) · Audit Logger│
└──────────┬─────────────────────────┬─────────────────────────┬──────────┘
           │                         │                         │
           ▼                         ▼                         ▼
┌─────────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐
│  POSTGRESQL (DB)    │   │  JOB QUEUE / WORKER │   │   DEPLOY ADAPTERS   │
│  Supabase Free Tier │◀─▶│  - Broken Link Crawl│   │  - LocalZipAdapter  │
│  - domains          │   │  - RDAP Checker     │   │  - CFPagesAdapter   │
│  - metrics          │   │  - Wayback Restore  │   │  - AwsS3Adapter     │
│  - ai_assessments   │   │  - Pesat Router AI  │   │                     │
└─────────────────────┘   └─────────────────────┘   └─────────────────────┘
```

---

## 2. Pemilihan Tech Stack (Prioritas Zero-Budget & Modern)

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend & UI** | **Next.js (App Router) + Vanilla CSS / CSS Variables** | Mendukung *server-side rendering* cepat, mudah di-deploy gratis ke Cloudflare Pages / Vercel, serta memudahkan penerapan token desain presisi (Figtree variable font). |
| **Database** | **PostgreSQL (Supabase Free Tier)** | Gratis hingga 500MB, sudah dilengkapi autentikasi pengguna (*Auth*), *Row-Level Security*, dan koneksi SQL standar. |
| **Background Worker** | **Node.js (TypeScript) + DB-Backed Queue** | Pada prototipe $0, antrean pekerjaan (*job queue*) cukup menggunakan tabel `background_jobs` di PostgreSQL dengan *polling worker* ringan sehingga tidak memerlukan server Redis berbayar. |
| **HTML & Wayback Parser** | **Cheerio + Node Fetch / Playwright (Opsional)** | `Cheerio` sangat cepat dan hemat memori untuk membersihkan HTML Wayback Machine; `Playwright` hanya dipanggil saat *scraping* halaman dinamis. |
| **AI Gateway** | **Pesat Router (`api.pesatrouter.com/v1`)** | Kompatibel dengan SDK OpenAI; menggunakan routing model bertingkat (`pesat-free`/`pesat-lite` → `pesat-flash` → `pesat-pro`). |
| **Static Hosting Output** | **Adapter Pattern (`LOCAL_ZIP` / `CLOUDFLARE_PAGES` / `AWS_S3`)** | Memungkinkan pengujian tanpa biaya di lokal/Cloudflare Pages sebelum berpindah ke AWS S3 ($0,50/domain/bulan). |

---

## 3. Skema Database Lengkap (PostgreSQL DDL)

```sql
-- 1. Tabel Utama Kandidat Domain
CREATE TABLE domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_name VARCHAR(255) UNIQUE NOT NULL,
  tld VARCHAR(32) NOT NULL,
  source_type VARCHAR(50) NOT NULL, -- 'EXPIRED_CSV' | 'BROKEN_LINK' | 'MANUAL'
  source_url TEXT,                  -- URL artikel sumber (misal: Forbes)
  availability_status VARCHAR(30) DEFAULT 'PENDING', -- 'PENDING' | 'AVAILABLE' | 'REGISTERED' | 'PREMIUM'
  pipeline_stage VARCHAR(30) DEFAULT 'DISCOVERED',   -- 'DISCOVERED' | 'VALIDATED' | 'AUDITED' | 'APPROVED' | 'PURCHASED' | 'RESTORED' | 'DEPLOYED' | 'REJECTED'
  total_score NUMERIC(5,2) DEFAULT 0,
  score_breakdown JSONB DEFAULT '{}', -- Menyimpan rincian 5 faktor skor untuk UI Drawer
  is_disqualified BOOLEAN DEFAULT FALSE,
  disqualify_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Metrik Teknis & Riwayat Domain
CREATE TABLE domain_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  domain_age_years INTEGER,
  backlink_count INTEGER DEFAULT 0,
  referring_domains INTEGER DEFAULT 0,
  wayback_snapshots_count INTEGER DEFAULT 0,
  first_seen_year INTEGER,
  last_seen_year INTEGER,
  rdap_raw JSONB,
  checked_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Daftar Snapshot Wayback Machine
CREATE TABLE snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  timestamp_str VARCHAR(20) NOT NULL, -- Format: YYYYMMDDhhmmss
  archive_url TEXT NOT NULL,
  mime_type VARCHAR(50) DEFAULT 'text/html',
  http_status INTEGER DEFAULT 200,
  is_selected BOOLEAN DEFAULT FALSE,
  restore_status VARCHAR(30) DEFAULT 'NONE', -- 'NONE' | 'DOWNLOADED' | 'SANITIZED' | 'FAILED'
  local_bundle_path TEXT,
  restore_stats JSONB DEFAULT '{}', -- {"html_pages_restored": 5, "assets_downloaded": 18, "trackers_removed": 3}
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Hasil Evaluasi AI (Pesat Router)
CREATE TABLE ai_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  model_used VARCHAR(50) NOT NULL,
  primary_niche VARCHAR(100),
  language_detected VARCHAR(20),
  clean_score INTEGER CHECK (clean_score BETWEEN 0 AND 100),
  risk_flags JSONB DEFAULT '[]', -- Contoh: ["GAMBLING", "ADULT", "MALWARE", "PHARMA", "PBN_SPAM", "PARKED"]
  reasoning_summary TEXT,
  tokens_used INTEGER DEFAULT 0,
  estimated_cost_usd NUMERIC(10,6) DEFAULT 0,
  prompt_version VARCHAR(20) DEFAULT 'v1.0',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Pencatatan Pembelian Domain
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  registrar VARCHAR(100) NOT NULL,
  purchase_price_usd NUMERIC(10,2) NOT NULL,
  purchased_at DATE NOT NULL,
  expires_at DATE NOT NULL,
  purchased_by UUID,
  notes TEXT
);

-- 6. Deployment & Monitoring Live
CREATE TABLE deployments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  adapter_type VARCHAR(30) NOT NULL, -- 'LOCAL_ZIP' | 'CLOUDFLARE_PAGES' | 'AWS_S3'
  bucket_or_project_name VARCHAR(255),
  live_url TEXT,
  ssl_active BOOLEAN DEFAULT FALSE,
  uptime_status VARCHAR(20) DEFAULT 'UNKNOWN', -- 'UP' | 'DOWN' | 'UNKNOWN'
  last_checked_at TIMESTAMPTZ,
  monthly_cost_usd NUMERIC(6,2) DEFAULT 0.00,
  deployed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Antrean Pekerjaan Asinkron (Zero-Budget Queue)
CREATE TABLE background_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type VARCHAR(50) NOT NULL, -- 'RDAP_BATCH' | 'SCRAPE_LINKS' | 'AI_AUDIT' | 'WAYBACK_RESTORE' | 'DEPLOY_SITE'
  payload JSONB NOT NULL,
  status VARCHAR(20) DEFAULT 'QUEUED', -- 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  attempts INTEGER DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- 8. Konfigurasi Sistem & Bobot Skoring (FR-08 & AI Budget Guardrail)
CREATE TABLE system_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Singleton row
  weight_backlink INTEGER DEFAULT 35,
  weight_cleanliness INTEGER DEFAULT 25,
  weight_wayback INTEGER DEFAULT 20,
  weight_age INTEGER DEFAULT 15,
  weight_cost INTEGER DEFAULT 5,
  daily_ai_budget_usd NUMERIC(10,2) DEFAULT 1.00,
  updated_by VARCHAR(255),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT weights_sum_100 CHECK (
    weight_backlink + weight_cleanliness + weight_wayback + weight_age + weight_cost = 100
  )
);

-- Seed nilai default pengaturan sistem
INSERT INTO system_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- 9. Audit Log & Aktivitas Pengguna (FR-17)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email VARCHAR(255),
  user_role VARCHAR(30), -- 'PENELITI' | 'OPERATOR' | 'ADMIN'
  action VARCHAR(100) NOT NULL,
  target_entity VARCHAR(100),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Arsitektur Mesin *Wayback Restore & HTML Sanitizer*

Proses pemulihan situs berjalan dalam 4 tahap terisolasi di server/worker:

1. **Fetch Snapshot (`CDX + Web Archive`):** Mengunduh dokumen HTML utama dari `https://web.archive.org/web/{timestamp}id_/{original_url}` (parameter `id_` memerintahkan Wayback untuk memberikan HTML asli tanpa injeksi *toolbar* bila tersedia).
2. **Asset Crawler (Kedalaman 1–2 Level):** Memindai tag `<link rel="stylesheet">`, `<script src>`, dan `<img src>`, mengunduh aset lokal domain tersebut ke folder `dist/assets/`, dan mencatat aset yang gagal diunduh (*404*).
3. **HTML Sanitizer (Cheerio DOM Transform):**
   * Menghapus sisa komentar dan elemen `<!-- BEGIN WAYBACK TOOLBAR INSERT -->` hingga `<!-- END WAYBACK TOOLBAR INSERT -->`.
   * Menghapus skrip pelacak lama (`google-analytics.com`, `googletagmanager.com`, `connect.facebook.net`, `googlesyndication.com`).
   * Menulis ulang seluruh URL arsip (`https://web.archive.org/web/.../http://domain.com/about.html`) menjadi jalur relatif bersih (`/about.html`).
4. **Output Packaging (Adapter Pattern):**
   * `LocalZipAdapter`: Mengompres folder `dist/` menjadi `{domain_name}.zip` untuk diunduh Operator.
   * `CloudflarePagesAdapter`: Mengunggah folder `dist/` via Wrangler/Pages API (Gratis).
   * `AwsS3Adapter`: Membuat bucket S3, mengaktifkan *Static Website Hosting*, dan mengunggah seluruh file dengan *Content-Type* yang sesuai.

---

## 5. Keamanan & Pengendalian Biaya
* **Isolasi Preview (`Sandbox Iframe`):** Halaman pratinjau hasil *restore* wajib dimuat di dalam `<iframe sandbox="allow-same-origin">` (tanpa `allow-scripts` secara default) untuk mencegah skrip berbahaya peninggalan situs lama berjalan di *browser* tim internal.
* **AI Budget Guardrail:** Sebelum memanggil Pesat Router, backend menghitung total `estimated_cost_usd` pada hari berjalan di tabel `ai_assessments` dan membandingkannya dengan `daily_ai_budget_usd` dari tabel `system_settings`. Jika tercapai, sistem otomatis menghentikan antrean AI dan memberi peringatan di UI.