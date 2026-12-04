# Plan — Pasca-Build: Verifikasi, Hardening & Langkah Berikutnya

**Proyek:** Domain Finder (`domainfinder.pesat.ai`) — build awal selesai.
**Tujuan:** Memastikan build benar-benar jalan dan aman, menutup sisa gap, lalu menyiapkan operasional & fase lanjutan.

---

## 1. Status Build Terverifikasi (dari inspeksi)

- `src/app/api/v1/` punya endpoint: `ai-audit`, `auth`, `deploy`, `domains`, `export-zip`, `jobs`, `portfolio`, `preview`, `purchase`, `scrape-broken-links`, `snapshots`, `validate-batch` → sebagian besar API_SPEC §1 terpenuhi.
- `middleware.ts` memakai Supabase Auth + RBAC (`lib/auth/rbac`) → K2 terpenuhi.
- `src/adapters/deploy/` baru `cloudflare-pages.ts` → `AwsS3Adapter` (Fase 4 prod) belum ada (wajar, ditunda).
- Belum ada: test proyek, `.github/workflows`, README masih default, `.env.example` masih menyebut `NEXTAUTH_*` padahal pakai Supabase Auth.

---

## 2. Prioritas Pasca-Build (urut)

### P0 — Verifikasi & QA wajib (sebelum demo)
- [ ] **V-01** `npm run build` & `npm run lint` lulus tanpa error.
- [ ] **V-02** Smoke test alur inti: import CSV → `GET /domains` → `validate-batch` (RDAP) → `ai-audit` → scoring/auto-shortlist → `PATCH stage` (Approve) → `purchase`.
- [ ] **V-03** Smoke test restore: `snapshots` → `restore` → `preview` (iframe) → `export-zip` → `deploy` (CF Pages).
- [ ] **V-04** QA-01..06 dari plan utama: secret tidak di repo, sanitizer 3 domain, iframe blokir skrip, guardrail AI, UI 1290/390px, RBAC (Peneliti≠purchase, Operator≠bobot).
- [ ] **V-05** Verifikasi NFR: dashboard 10.000 kandidat <3 dtk; batch 1.000 domain wajar.

### P1 — Tutup gap build
- [ ] **G-01** Tambahkan **GitHub Actions** (`.github/workflows/`): job terjadwal RDAP batch, broken-link crawl, AI audit, restore, monitoring (K1). Simpan secret di GitHub Secrets.
- [ ] **G-02** Verifikasi **Supabase Storage** bucket + `storage_path` dipakai (ganti `local_bundle_path`); set policy akses.
- [ ] **G-03** Terapkan **indeks DB** + `CREATE EXTENSION pgcrypto` bila belum (lihat plan utama §4).
- [ ] **G-04** Rapikan `.env.example`: hapus `NEXTAUTH_*`, tambah `NEXT_PUBLIC_SITE_URL`, `SUPABASE_STORAGE_BUCKET`, `AWS_*` (opsional).
- [ ] **G-05** Ganti README default dengan README proyek (cara setup, env, jalankan, deploy).

### P2 — Keamanan & Observabilitas
- [ ] **S-01** Rotasi `PESAT_ROUTER_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`; pastikan hanya di `.env`/secret manager.
- [ ] **S-02** Preview origin terpisah + CSP + `iframe sandbox` (tanpa `allow-scripts`).
- [ ] **S-03** Rate-limit pada endpoint scraping/AI; hormati `robots.txt`.
- [ ] **O-01** Log terstruktur + metrik kegagalan scraper + alert ambang (NFR Observabilitas).
- [ ] **O-02** Uji guardrail `daily_ai_budget_usd` (QA-04) di lingkungan nyata.

### P3 — Data & Biaya
- [ ] **D-01** Verifikasi `GET /admin/costs` (FR-18) agregasi `ai_assessments`+`purchases`+`deployments`.
- [ ] **D-02** Kalibrasi formula skor (plan utama §5) dengan data nyata; set `shortlist_threshold`.
- [ ] **D-03** Backup/retensi `audit_logs` & snapshot.

### P4 — Fase Lanjutan (opsional, sesuai prioritas)
- [ ] **L-01** `AwsS3Adapter` (setelah kredensial AWS) — Fase 4 prod.
- [ ] **L-02** Monitoring uptime/expiry otomatis (FR-16) via cron/GitHub Actions.
- [ ] **L-03** Ekspor CSV (FR-19), integrasi API registrar (FR-20).
- [ ] **L-04** Konfirmasi 5 pertanyaan terbuka ke Pak Nell (arah PBN, DNS/repo, kuota AI, registrar, S3 vs CF Pages).

---

## 3. Definition of Done (pasca-build)

- Build & lint hijau; smoke test P0 lulus; QA-01..06 lulus.
- GitHub Actions + Supabase Storage aktif; secret aman.
- README & `.env.example` akurat.
- Demo MVP dapat dipamerkan sesuai PRD §19.

---

**Catatan:** Sebagian tugas (edit kode, workflow, env) butuh agen implementasi.