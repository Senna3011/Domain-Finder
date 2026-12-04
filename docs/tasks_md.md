# TASKS & EXECUTION PLAN — Pesat Domain Finder (`domainfinder.pesat.ai`)

**Referensi:** `PRD_Domain_Finder_v1.1.md`, `ARCHITECTURE.md` (v1.1), `API_SPEC.md` (v1.1), `UI_SPEC.md` (v1.1)  
**Strategi:** Mulai dari **Prototipe Zero-Budget ($0)** sebelum integrasi berbayar.

## Phase 0: Persiapan & Konfirmasi Stakeholder

* [ ] **0.1** Kirim `PRD_Domain_Finder_v1.1.md` beserta 5 pertanyaan terbuka ke Pak Nell untuk persetujuan ruang lingkup.
* [ ] **0.2** Minta pembuatan repositori GitHub baru khusus `domainfinder.pesat.ai` dan pengaturan DNS subdomain (serta *redirect* dari `pesat.app/domainfinder`).
* [ ] **0.3** Dapatkan `PESAT_ROUTER_API_KEY` dan konfirmasi kuota kredit harian (`pesat-free` / `pesat-lite`).
* [ ] **0.4** Buat proyek database gratis di **Supabase** dan jalankan seluruh skema SQL dari `ARCHITECTURE.md` v1.1 (termasuk tabel `system_settings`).

## Phase 1: Fondasi App, UI Shell & Sourcing CSV ($0)

* [ ] **1.1** Inisialisasi proyek Next.js (TypeScript) dengan struktur folder modular (`src/services/sourcing`, `src/services/validation`, `src/services/ai`, `src/services/restore`, `src/adapters/deploy`).
* [ ] **1.2** Terapkan *Design System* dari `UI_SPEC.md` v1.1: muat variabel font **Figtree** & **JetBrains Mono**, buat komponen *Floating Black Pill Navigation*, *Folder-Tab Panel*, dan *Candidate Row Card* (pastikan bebas emoji/*AI slop* dan mendukung *vertical scroll*).
* [ ] **1.3** Bangun endpoint `POST /api/v1/domains/import-csv` untuk mem-parsing file ekspor gratis dari `expireddomain.net` lengkap dengan deduplikasi otomatis (`FR-01`, `FR-03`).
* [ ] **1.4** Bangun formulir input manual domain (untuk pengujian cepat dengan 5–10 domain contoh).

## Phase 2: Validasi RDAP Gratis, Wayback CDX & AI Audit ($0)

* [ ] **2.1** Implementasikan `RdapValidatorService` (`POST /api/v1/domains/validate-batch`) menggunakan `https://rdap.org/domain/{domain}` dan fallback `dns.google` untuk mengecek status `AVAILABLE` vs `REGISTERED` serta umur domain (`FR-04`).
* [ ] **2.2** Implementasikan `WaybackCdxService` (`GET /api/v1/domains/:id/snapshots`) untuk mengambil riwayat *snapshot* tahunan dan jumlah *capture* per domain (`FR-06`).
* [ ] **2.3** Integrasikan **Pesat Router (`api.pesatrouter.com/v1`)** pada `POST /api/v1/domains/:id/ai-audit` untuk audit kebersihan (*GAMBLING, ADULT, MALWARE, PHARMA, PBN_SPAM, PARKED*) dan klasifikasi *niche*, lengkap dengan *caching* database dan *guardrail* anggaran harian dari `system_settings` (`FR-07`).
* [ ] **2.4** Implementasikan kalkulator skor berbobot (membaca bobot dinamis dari `system_settings`) + aturan eksklusi otomatis (`is_disqualified = true`) jika terdapat *flag* risiko berat (`FR-08`).
* [ ] **2.5** Bangun *Slide-Over Audit & Purchase Drawer* di UI untuk menampilkan rincian skor, alasan evaluasi AI, tombol persetujuan (`PATCH /api/v1/domains/:id/stage`), dan formulir pencatatan pembelian (`POST /api/v1/domains/:id/purchase`, `FR-10`, `FR-11`).

## Phase 3: Wayback Restore Engine, Preview & ZIP Export ($0)

* [ ] **3.1** Bangun `WaybackDownloader` untuk mengunduh HTML utama dan aset lokal (CSS, gambar) dari *timestamp* snapshot terpilih (`FR-12`).
* [ ] **3.2** Bangun `HtmlSanitizer` (Cheerio) untuk menghapus *toolbar* Wayback, menghapus skrip pelacak lama (GA/Ads/Pixel), dan mengubah tautan aset menjadi jalur relatif.
* [ ] **3.3** Bangun halaman *Split-Screen Restore* dengan `<iframe sandbox="allow-same-origin">` untuk pratinjau aman sebelum publikasi (`FR-13`).
* [ ] **3.4** Implementasikan `LocalZipAdapter` dan endpoint `GET /api/v1/domains/:id/export-zip` agar hasil *restore* dapat langsung diunduh dan diuji secara lokal tanpa biaya server (`FR-15`).

## Phase 4: Broken Link Scraper, Cloud Deployment & Admin Panel

* [ ] **4.1** Bangun `BrokenLinkScraper` (`POST /api/v1/domains/scrape-broken-links`) dengan *rate-limit* sopan untuk memindai tautan keluar yang mati (`NXDOMAIN`) dari daftar URL artikel otoritatif (contoh: Forbes, `FR-02`).
* [ ] **4.2** Implementasikan `CloudflarePagesAdapter` (gratis) untuk uji coba *auto-deploy* situs statis lengkap dengan SSL (`FR-14`).
* [ ] **4.3** Implementasikan `AwsS3Adapter` (`@aws-sdk/client-s3`) setelah kredensial AWS dari Pak Nell tersedia (target biaya ~$0,50/domain/bulan).
* [ ] **4.4** Bangun halaman *Portfolio Monitoring* (`FR-16` *uptime* & pengingat masa kedaluwarsa) serta halaman *Admin Settings & Audit Log* (`GET/PATCH /api/v1/admin/settings` dan `GET /api/v1/admin/audit-logs`, `FR-17`, `FR-18`).

## Checklist QA & Keamanan Sebelum Demo / Rilis

* [ ] **QA-01 (Security):** Pastikan tidak ada `PESAT_ROUTER_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, atau `AWS_SECRET_ACCESS_KEY` yang tersimpan di kode repositori (wajib via `.env`).
* [ ] **QA-02 (Sanitizer):** Uji hasil *restore* pada 3 domain berbeda; pastikan tidak ada *banner* Wayback Machine yang tertinggal dan gambar/CSS tampil utuh di dalam `.zip`.
* [ ] **QA-03 (Sandbox):** Verifikasi *iframe preview* memblokir *popup* atau skrip berbahaya dari situs lama.
* [ ] **QA-04 (AI Guardrail):** Simulasikan batas anggaran AI tercapai (`daily_ai_budget_usd`) dan pastikan sistem menghentikan panggilan API baru dengan pesan peringatan yang jelas di UI.
* [ ] **QA-05 (UI & Anti-Slop):** Periksa seluruh antarmuka pada layar desktop (`1290px`) dan ponsel (`390px`); pastikan bebas dari emoji dekoratif, menu kapsul hitam tampil rapi, dan tabel kandidat dapat di-*scroll* dengan lancar.