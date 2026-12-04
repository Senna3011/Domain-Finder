# Plan — Audit Korelasi Dokumen & Rencana Build Domain Finder

**Sumber:** `docs/prd_domain_finder_final_v1_1.md`, `docs/architecture_md.md`, `docs/api_spec_md.md`, `docs/ui_spec_md.md`, `docs/tasks_md.md`
**Tujuan:** Memastikan kelima dokumen saling berkorelasi, menutup gap yang menghambat build, dan menetapkan urutan implementasi zero-budget ($0) yang realistis.

---

## 1. Konteks & Keputusan Terkunci

| # | Keputusan | Dampak |
| - | --------- | ------ |
| K1 | **Worker & storage = GitHub Actions + Supabase Storage** | `local_bundle_path` + polling worker (Arsitektur §2) direvisi; bundel `.zip` di Supabase Storage, job berat via workflow terjadwal. |
| K2 | **Auth = Supabase Auth + tabel `profiles`** (role `PENELITI/OPERATOR/ADMIN`), RBAC dipaksa di API layer `/api/v1` | Menutup gap "User dan Role" (PRD §13) & memberi makna `audit_logs`/`purchased_by`. |
| K3 | **Broken link scraper (FR-02) di Fase 2** | MVP (PRD §19) = 2 sumber (CSV + scraper) terpenuhi. Tasks 4.1 dipindah ke Fase 2. |
| K4 | **Shortlist = stage `SHORTLISTED` tersimpan** | Auto: `availability_status='AVAILABLE'` + tanpa flag berat + `total_score >= shortlist_threshold` (default 75). Domain SHORTLISTED menjalankan analisis mendalam `pesat-pro`. Tab UI = antrean review Approve/Reject. |

---

## 2. Temuan Audit (yang diperbaiki plan ini)

**Inkonsistensi dokumen:**
- UI §1 vs §4.3: tab tidak konsisten (`Shortlist (Approved)` vs `Shortlist`/`Approved`; `Purchased & Restored` hilang di §4.3). → Standarkan: `All | Shortlist | Approved | Purchased/Restored | Flagged`.
- PRD §15 (scraper Fase 2) vs Tasks (scraper Fase 4). → K3.
- PRD §13 `indikator_spam` di `DomainMetrics` tapi DDL tidak punya kolom itu. → Standarkan risiko di `ai_assessments.risk_flags`; hapus `indikator_spam` dari PRD §13.
- Cache AI "per snapshot" (PRD §11, API §1.2) tapi `ai_assessments` tanpa `snapshot_id`. → Tambah kolom.
- Penamaan adapter: PRD §13 `ZIP/CF_PAGES` vs DDL/API `LOCAL_ZIP/CLOUDFLARE_PAGES`. → Standarkan `LOCAL_ZIP|CLOUDFLARE_PAGES|AWS_S3`.
- Referensi nama file `PRD_Domain_Finder_v1.1.md` vs file aktual `prd_domain_finder_final_v1_1.md`. → Rapikan header.

**Gap kritis (tanpa ini build macet):**
- Tidak ada `GET /api/v1/domains` (list/filter/sort/pagination) & `GET /api/v1/domains/:id`. Dashboard FR-09 & Drawer UI §4.4 mustahil.
- Tidak ada tabel `users`/`profiles` & alur login. RBAC/FR-17 menggantung.
- Worker + `local_bundle_path` tidak jalan di serverless free tier. → K1.
- Tidak ada endpoint FR-16 (monitoring) & FR-18 (biaya), `GET .../preview`, `GET /api/v1/jobs/:id`.
- Formula sub-skor 0–100 tidak didefinisikan (PRD §10 hanya bobot).
- DDL tanpa indeks (risiko NFR <3 dtk @10.000 baris) & tanpa `CREATE EXTENSION pgcrypto`.
- CDX `limit=50` + `collapse=timestamp:6` (API §2.2) hanya ~4 tahun; tidak cukup untuk domain tua (FR-06).

---

## 3. Tugas Berurutan (revisi fase)

### Fase 0 — Persiapan & Dokumen
- [ ] **0.1** Rapikan header referensi nama file di Arsitektur/API/UI/Tasks agar cocok dengan nama aktual.
- [ ] **0.2** Kirim PRD v1.1 + 5 pertanyaan terbuka ke Pak Nell (arah PBN, repo/DNS, kuota Pesat Router, registrar, S3 vs CF Pages).
- [ ] **0.3** Buat repo GitHub baru + DNS `domainfinder.pesat.ai` + redirect `pesat.app/domainfinder`.
- [ ] **0.4** Buat proyek Supabase; jalankan DDL §4 (termasuk `pgcrypto`, `profiles`, indeks, `SHORTLISTED`, `shortlist_threshold`).
- [ ] **0.5** Dapatkan `PESAT_ROUTER_API_KEY`; set `daily_ai_budget_usd` & `shortlist_threshold` di `system_settings`.

### Fase 1 — Fondasi App, Auth, UI Shell, Sourcing CSV ($0)
- [ ] **1.1** Init Next.js (TS) modular: `src/services/{sourcing,validation,ai,restore,monitoring}`, `src/adapters/deploy`, `src/lib/{auth,supabase,github}`.
- [ ] **1.2** Supabase Auth + `profiles`; middleware RBAC di `/api/v1` (Peneliti/Operator/Admin); layar login; `audit_logs` otomatis.
- [ ] **1.3** Design system UI_SPEC: Figtree + JetBrains Mono, Floating Black Pill Nav, Folder-Tab, Candidate Row Card; tab standar `All|Shortlist|Approved|Purchased/Restored|Flagged`; scroll vertikal; bebas emoji.
- [ ] **1.4** `POST /api/v1/domains/import-csv` (parse + dedup, `FR-01/03`) + input manual.
- [ ] **1.5** `GET /api/v1/domains` (filter/sort/pagination) + `GET /api/v1/domains/:id` + `GET /api/v1/jobs/:id`.

### Fase 2 — RDAP, Wayback CDX, AI Audit, Scoring, Scraper ($0)
- [ ] **2.1** `RdapValidatorService` (`POST .../validate-batch`, `FR-04`) + fallback DoH.
- [ ] **2.2** `WaybackCdxService` (`GET .../snapshots`, `FR-06`); naikkan `limit` / paginasi agar riwayat penuh.
- [ ] **2.3** `POST .../ai-audit` (Pesat Router, `FR-07`) + cache per `(domain_id, snapshot_id)` + guardrail `daily_ai_budget_usd`.
- [ ] **2.4** Kalkulator skor berbobot (baca `system_settings`) + auto-disqualify flag berat + **auto-SHORTLISTED** (K4) + `pesat-pro` deep analysis untuk SHORTLISTED.
- [ ] **2.5** `BrokenLinkScraper` (`POST .../scrape-broken-links`, `FR-02`) — dipindah dari Fase 4.
- [ ] **2.6** Slide-Over Drawer (skor, audit AI, Approve `PATCH .../stage`, Record Purchase `POST .../purchase`).

### Fase 3 — Restore Engine, Preview, ZIP Export ($0)
- [ ] **3.1** `WaybackDownloader` (HTML + aset) → unggah ke **Supabase Storage** (ganti `local_bundle_path`).
- [ ] **3.2** `HtmlSanitizer` (Cheerio): hapus toolbar Wayback, tracker (GA/GTM/FB/AdSense), rewrite tautan relatif.
- [ ] **3.3** Split-Screen Restore + `GET .../preview` (serve dari Storage, `iframe sandbox`), `FR-13`.
- [ ] **3.4** `LocalZipAdapter` + `GET .../export-zip` (stream dari Storage), `FR-15`.

### Fase 4 — Deploy, Monitoring, Admin ($0 → prod)
- [ ] **4.1** `CloudflarePagesAdapter` (free) + `POST .../deploy`, `FR-14`.
- [ ] **4.2** `AwsS3Adapter` (setelah kredensial AWS), `FR-14`.
- [ ] **4.3** Portfolio Monitoring `FR-16`: `GET /api/v1/portfolio/monitoring` + workflow GitHub Actions terjadwal (uptime/expiry) → `deployments.uptime_status`.
- [ ] **4.4** Admin: `GET/PATCH /admin/settings`, `GET /admin/audit-logs`, `GET /admin/costs` (agregasi `ai_assessments`+`purchases`+`deployments`, `FR-18`).

### QA & Keamanan
- [ ] **QA-01** Tanpa secret di repo (`.env`); rotasi key.
- [ ] **QA-02** Sanitizer: 3 domain, tanpa banner Wayback, aset utuh di `.zip`.
- [ ] **QA-03** Iframe preview blokir skrip/popup (origin terpisah + CSP + `sandbox`).
- [ ] **QA-04** Guardrail AI: simulasi budget tercapai → stop + peringatan UI.
- [ ] **QA-05** UI desktop 1290px & mobile 390px; bebas emoji; scroll lancar.
- [ ] **QA-06** RBAC: Peneliti tak bisa purchase; Operator tak bisa ubah bobot; audit tercatat.

---

## 4. Delta Skema (DDL tambahan)

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- K2: users/profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'PENELITI', -- PENELITI|OPERATOR|ADMIN
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- K4: stage SHORTLISTED + threshold
ALTER TABLE system_settings ADD COLUMN shortlist_threshold INTEGER DEFAULT 75;
-- pipeline_stage domains: tambah 'SHORTLISTED' pada komentar/enum (CHECK bila ada)

-- Cache per snapshot
ALTER TABLE ai_assessments ADD COLUMN snapshot_id UUID REFERENCES snapshots(id);
ALTER TABLE ai_assessments ADD COLUMN is_deep_analysis BOOLEAN DEFAULT FALSE;

-- K1: bundel di Storage (ganti path lokal)
ALTER TABLE snapshots ADD COLUMN storage_path TEXT;

-- Indeks (NFR <3 dtk)
CREATE INDEX idx_domains_stage   ON domains(pipeline_stage);
CREATE INDEX idx_domains_score   ON domains(total_score DESC);
CREATE INDEX idx_domains_source  ON domains(source_type);
CREATE INDEX idx_domains_avail   ON domains(availability_status);
CREATE INDEX idx_jobs_status     ON background_jobs(status);
CREATE INDEX idx_ai_domain       ON ai_assessments(domain_id);
```

---

## 5. Formula Skor (usulan default — kalibrasi dengan data nyata)

Sub-skor 0–100 per faktor, lalu `total = Σ(subskor × bobot/100)`:
- **Backlink**: `min(100, 100 * log10(1+referring_domains)/log10(1+500))`.
- **Kebersihan**: `clean_score` dari AI (0–100).
- **Wayback**: `min(100, snapshots_count/5*20 + first_seen_year_score)`; domain >10 thn → 100.
- **Umur**: `min(100, domain_age_years/15*100)`.
- **Biaya**: `100` bila `purchase_price_usd <= 12`, turun linear hingga 0 di `>= 30`.
- **Auto-disqualify** (skor 0): flag `MALWARE|GAMBLING|ADULT|PBN_SPAM`.
- **Auto-SHORTLISTED**: `AVAILABLE` + tanpa flag berat + `total >= shortlist_threshold`.

---

## 6. Risiko & Mitigasi

| Risiko | Mitigasi |
| ------ | -------- |
| Serverless tak punya disk/worker | K1: GitHub Actions + Supabase Storage. |
| Batas eksekusi untuk 1.000 domain | Batch job di GitHub Actions, bukan request sinkron. |
| CDX limit kecil | Paginasi / `limit` lebih besar; cache snapshot. |
| ToS/robots Forbes | Rate-limit, hormati robots, jalur CSV manual. |
| Preview same-origin | Origin preview terpisah + CSP + `sandbox`. |
| Bobot Figtree fraksional | Verifikasi `next/font`; fallback weight bulat. |
| `gen_random_uuid` gagal | `CREATE EXTENSION pgcrypto` (Neon). |

---

## 7. Validasi

- Setiap fase diuji terhadap Kriteria Penerimaan MVP (PRD §19).
- QA-01..06 wajib lulus sebelum demo/rilis.
- MVP dianggap selesai di akhir Fase 3 (2 sumber + RDAP + restore/preview/zip) dan siap deploy 3 domain di Fase 4.

---

**Catatan:** Implementasi memerlukan penyuntingan file sumber & perintah mutasi → beralih ke agen berkemampuan implementasi.
