# PRD — Domain Finder (`domainfinder.pesat.ai`)

**Versi 1.1 (Updated: Greenfield Build & Zero-Budget Prototype Strategy) · 3 Desember 2026**

## 1. Ringkasan Eksekutif

**Domain Finder** adalah sistem internal Pesat yang mengotomatiskan proses menemukan, menilai, mengakuisisi, memulihkan, dan men-deploy domain bekas (*expired*) yang masih memiliki nilai otoritas, seperti *backlink*, umur domain, dan riwayat konten. Domain yang lolos seleksi dibeli, kontennya dipulihkan dari *Internet Archive (Wayback Machine)*, lalu dipublikasikan sebagai situs statis berbiaya sangat rendah (sekitar USD 0,50 per domain per bulan).

**Status Arsitektur & Pengembangan:**
Saat ini pencatatan proyek telah terdaftar di katalog **Pesat Showroom**, sementara rute `pesat.app/domainfinder` hanya melakukan *fallback* ke halaman utama Showroom yang bersifat *static-first*. Oleh karena itu, aplikasi **Domain Finder akan dibangun dari awal (*greenfield build*) pada repositori dan subdomain terpisah (`domainfinder.pesat.ai`)** agar terisolasi dari *codebase* Showroom dan mampu menangani pemrosesan *backend* asinkron (*scraping*, audit AI, dan *restore* aset).

## 2. Latar Belakang dan Masalah

Membangun situs dengan otoritas tinggi dari nol memerlukan waktu dan biaya besar. Domain lama yang kedaluwarsa sering masih membawa *backlink* dan reputasi, tetapi menemukannya secara manual lambat dan rawan kesalahan.

Masalah yang dipecahkan:

* Pencarian domain bernilai dilakukan manual di banyak sumber (`expireddomain.net`, daftar *broken link* situs otoritatif).

* Validasi (ketersediaan, *backlink*, riwayat *spam*) memerlukan beberapa alat terpisah.

* Proses *restore* konten dari Wayback Machine dan *deploy* bersifat repetitif dan tidak terdokumentasi.

* Tidak ada pencatatan terpusat tentang status tiap domain dan biayanya.

## 3. Tujuan dan Non-Tujuan

**Tujuan**

* **G1.** Mengurangi waktu dari "domain ditemukan" sampai "situs *live*" dari hitungan hari menjadi kurang dari 1 jam kerja manusia per domain.

* **G2.** Menjaga biaya total per domain (pembelian + *hosting* tahun pertama) sesuai anggaran yang ditetapkan.

* **G3.** Menyediakan skoring domain yang transparan dan dapat diaudit.

* **G4.** Menyediakan satu *dashboard* terpusat untuk seluruh siklus hidup domain.

* **G5.** Memanfaatkan Pesat Router (AI internal) secara hemat biaya, serta memvalidasi alur prototipe dengan **biaya infrastruktur Rp 0 (\$0)** sebelum pengadaan berbayar.

**Non-Tujuan (MVP)**

* Pembelian domain sepenuhnya otomatis tanpa persetujuan manusia.

* Pembuatan konten baru berskala besar oleh AI.

* *Image generation*.

* Otomatisasi penautan antar-situs atau ke situs utama (lihat bagian 5 dan 17).

## 4. Pengguna dan Persona

| Persona | Peran | Kebutuhan Utama | 
| ----- | ----- | ----- | 
| **Peneliti Domain** | Mencari dan menyaring kandidat | Daftar kandidat terurut berdasarkan skor, filter, alasan skor, dan ekspor/impor CSV | 
| **Operator** | Membeli, *restore*, *deploy* | Alur langkah-demi-langkah, *preview* sebelum *live*, unduh `.zip` lokal, status jelas | 
| **Admin / Pemilik Produk** | Mengawasi biaya dan kebijakan | *Dashboard* biaya, pengaturan ambang skor, *log* audit | 

## 5. Ruang Lingkup

**MVP (Fase 1–4)**

* *Sourcing* dari `expireddomain.net` (termasuk impor CSV gratis) dan *scraping broken link* dari situs otoritatif (contoh: Forbes).

* Validasi ketersediaan gratis (RDAP/DoH) dan skoring domain berbasis AI.

* *Dashboard* kandidat dan *pipeline* status di `domainfinder.pesat.ai`.

* Pembelian dengan persetujuan manual (Operator membeli di registrar, lalu mencatat di sistem).

* *Restore* dari Wayback Machine dengan pembersihan skrip lama, *preview* langsung, serta opsi unduh bundel statis (`.zip`).

* *Deploy* ke *hosting* statis (*Cloudflare Pages* gratis pada prototipe / *AWS S3* pada produksi) dan pengaturan DNS/SSL.

* Monitoring domain: masa berlaku, *uptime*, status.

**Fase Lanjutan**

* Integrasi API registrar untuk pembelian semi-otomatis.

* Peringatan penurunan kualitas domain (misalnya hilangnya *backlink*).

* Laporan tren dan analitik biaya.

**Di Luar Scope sampai Ada Keputusan Stakeholder**

* **OOS-1.** Fitur penautan antar-situs milik sendiri atau ke situs utama untuk tujuan manipulasi peringkat (skema jaringan situs/PBN).

* **OOS-2.** Fitur yang bertujuan menyamarkan hubungan antar-situs dari mesin pencari.

*Catatan: Kartu tugas awal menyebut tujuan pembuatan PBN sendiri. Karena risiko kebijakan (bagian 17), arah pemakaian dijadikan keputusan eksplisit stakeholder. Seluruh komponen MVP bersifat netral dan dibutuhkan oleh kedua arah pemakaian.*

## 6. Alur Sistem End-to-End

| Tahap | Aktivitas | Output | Pelaku | 
| ----- | ----- | ----- | ----- | 
| **1. Sourcing** | Impor CSV `expireddomain.net` atau *scrape broken link* dari halaman otoritatif | Daftar mentah kandidat | Sistem / Peneliti | 
| **2. Pra-filter** | Buang duplikat, TLD tidak relevan, domain tidak tersedia | Kandidat bersih | Sistem | 
| **3. Validasi** | Cek ketersediaan (RDAP), umur, *backlink*, indikator *spam*, riwayat Wayback | Data metrik per domain | Sistem | 
| **4. Penilaian AI** | Klasifikasi topik historis dan deteksi konten bermasalah dari *snapshot* | Label topik + *flag* risiko | Pesat Router | 
| **5. Skoring** | Hitung skor gabungan, urutkan | *Shortlist* | Sistem | 
| **6. Review** | Peneliti menyetujui atau menolak | Daftar disetujui | Manusia | 
| **7. Pembelian** | Beli domain di registrar, catat biaya | Domain terdaftar | Operator | 
| **8. Restore** | Pilih *snapshot* terbaik, unduh, bersihkan HTML dan aset | Situs statis hasil *restore* | Sistem | 
| **9. Preview** | Cek tampilan di *iframe* dan/atau unduh `.zip` untuk uji lokal | Persetujuan *live* | Operator | 
| **10. Deploy** | Upload ke *hosting* statis (Cloudflare Pages / AWS S3), atur DNS dan SSL | Situs *live* | Sistem | 
| **11. Monitoring** | Pantau *uptime*, masa berlaku, status | *Alert* dan laporan | Sistem | 

## 7. Kebutuhan Fungsional

Prioritas: **M** = Must, **S** = Should, **C** = Could.

| ID | Kebutuhan | Prioritas | 
| ----- | ----- | ----- | 
| **FR-01** | Mengambil kandidat dari `expireddomain.net` melalui unggah CSV gratis maupun konektor otomatis sesuai filter (TLD, umur minimum, *backlink* minimum) | **M** | 
| **FR-02** | Mengambil *broken link* dari daftar URL sumber yang diinput pengguna (contoh: Forbes) dan mengekstrak domain target yang mati (`NXDOMAIN`) | **M** | 
| **FR-03** | Menghapus duplikat dan menyimpan asal sumber tiap kandidat | **M** | 
| **FR-04** | Mengecek ketersediaan domain secara *real-time* menggunakan protokol RDAP/DNS publik sebelum pembelian | **M** | 
| **FR-05** | Mengambil metrik: umur, jumlah *backlink*, domain pereferensi, indikator *spam* | **M** | 
| **FR-06** | Mengambil daftar *snapshot* dari Wayback CDX API dan menampilkan riwayat per tahun | **M** | 
| **FR-07** | Mengklasifikasikan topik historis dan *flag* risiko (*adult*, judi, *malware*, *spam*) dengan AI | **M** | 
| **FR-08** | Menghitung skor domain dengan bobot yang dapat diubah Admin, dan menampilkan rincian skor | **M** | 
| **FR-09** | *Dashboard* kandidat dengan filter, sortir, dan status *pipeline* | **M** | 
| **FR-10** | Alur persetujuan: Peneliti menyetujui sebelum domain masuk tahap pembelian | **M** | 
| **FR-11** | Mencatat pembelian (registrar, harga, tanggal, masa berlaku) | **M** | 
| **FR-12** | Memulihkan *snapshot* terpilih: unduh HTML dan aset, tulis ulang tautan internal, hapus *toolbar* Wayback serta skrip pelacak dan iklan lama | **M** | 
| **FR-13** | *Preview* hasil *restore* di *iframe* terisolasi sebelum dipublikasikan | **M** | 
| **FR-14** | *Deploy* ke *hosting* statis (mendukung *adapter* Cloudflare Pages gratis & AWS S3) beserta pengaturan DNS dan SSL | **M** | 
| **FR-15** | Ekspor hasil *restore* menjadi bundel arsip `.zip` siap pakai untuk pengujian lokal tanpa *cloud hosting* | **M** | 
| **FR-16** | Pemantauan *uptime* dan pengingat perpanjangan domain | **S** | 
| **FR-17** | *Log* audit untuk semua aksi penting (siapa, kapan, apa) | **S** | 
| **FR-18** | *Dashboard* biaya: pembelian, *hosting*, penggunaan *credit* AI per periode | **S** | 
| **FR-19** | Ekspor daftar domain dan metrik ke CSV | **C** | 
| **FR-20** | Integrasi API registrar untuk pembelian semi-otomatis dengan persetujuan | **C** | 

## 8. Strategi Pengembangan Tanpa Modal (*Zero-Budget Prototype Plan*)

Seluruh prototipe aplikasi dapat dibangun dan didemonstrasikan secara *end-to-end* **tanpa biaya modal (\$0)** sebelum perusahaan mengeluarkan anggaran untuk pembelian domain, API berbayar, maupun AWS S3:

| Komponen Pipeline | Taktik Tanpa Modal (\$0) untuk Prototipe | Solusi Produksi (Berbayar/Skala Penuh) | 
| ----- | ----- | ----- | 
| **1. Sourcing Kandidat** | **Impor CSV manual** dari akun gratis `expireddomain.net` + **Skrip Scraper lokal** (Playwright/Cheerio dengan *rate-limit* wajar) untuk halaman publik. | Otomatisasi jadwal *crawler* + API/proxy komersial jika volume tinggi. | 
| **2. Cek Ketersediaan Domain** | **Protokol RDAP Publik (`rdap.org`) & DNS-over-HTTPS (`dns.google`)** — gratis resmi tanpa API key. | Integrasi API Registrar (Namecheap / Porkbun / Cloudflare). | 
| **3. Riwayat & Restore Situs** | **Wayback CDX API & Web Archive (`web.archive.org`)** — 100% gratis dan publik. | Sama (tetap menggunakan Wayback Machine + *cache* penyimpanan). | 
| **4. Penilaian & Audit AI** | Model tier gratis/murah di **Pesat Router (`pesat-free` / `pesat-lite`)** dengan *caching* agresif. | Pesat Router (`pesat-lite`, `pesat-flash`, `pesat-pro`) sesuai kuota proyek. | 
| **5. Hosting Hasil Restore** | **Unduh `.zip` lokal (`FR-15`)** atau *deploy* otomatis ke **Cloudflare Pages Free Tier** (*unlimited static sites*). | **Amazon S3 + CloudFront** (\~USD 0,50/domain/bulan) sesuai standar infrastruktur. | 
| **6. Aplikasi & Database** | **Supabase / Neon Free Tier** (PostgreSQL) + **Cloudflare Pages / Vercel Free Tier** untuk `domainfinder.pesat.ai`. | VPS / *Managed Cloud* internal Pesat jika lalu lintas *worker* membesar. | 

## 9. Kebutuhan Non-Fungsional

* **Kinerja:** Halaman *dashboard* memuat dalam waktu kurang dari 3 detik untuk 10.000 kandidat; pemrosesan *batch* 1.000 domain selesai dalam waktu wajar (target: kurang dari 2 jam).

* **Keandalan:** Tugas *scraping* dan *restore* dapat diulang (*idempotent*) dan melanjutkan dari titik gagal.

* **Keamanan:** API key (termasuk `sk-pesat-...`) disimpan di *secret manager* atau variabel lingkungan, tidak pernah di repositori; akses *dashboard* berbasis peran; seluruh trafik HTTPS.

* **Kepatuhan:** Menghormati `robots.txt`, batas laju, dan ketentuan layanan sumber data; mencatat sumber setiap konten hasil *restore*.

* **Observabilitas:** *Log* terstruktur, metrik kegagalan *scraper*, *alert* saat tingkat gagal melebihi ambang.

* **Pemeliharaan:** Konektor sumber dan *deployment* dibuat modular (*Adapter Pattern*) agar perubahan satu layanan tidak merusak sistem.

* **Biaya:** Biaya *hosting* per domain tidak melebihi sekitar USD 0,50 per bulan pada tahap produksi, dan \$0 pada tahap prototipe.

## 10. Skoring Domain (Usulan Awal)

Skor 0–100, bobot dapat disesuaikan Admin dan perlu dikalibrasi dengan data nyata.

| Faktor | Bobot Awal | Keterangan | 
| ----- | ----- | ----- | 
| **Kualitas backlink** | 35% | Jumlah dan keragaman domain pereferensi, otoritas sumber | 
| **Kebersihan (anti-spam)** | 25% | Tidak ada indikasi *spam*, *adult*, judi, *malware* | 
| **Riwayat konten (Wayback)** | 20% | Konsistensi topik, jumlah *snapshot*, kelengkapan *restore* | 
| **Umur domain** | 15% | Semakin lama aktif, semakin tinggi | 
| **Biaya akuisisi** | 5% | Harga registrasi atau lelang relatif terhadap anggaran | 

*Aturan tambahan: Domain dengan flag risiko berat (misalnya malware atau bekas situs judi) otomatis dikeluarkan (skor 0), apa pun nilai faktor lainnya.*

## 11. Integrasi AI (Pesat Router)

Pesat Router menyediakan API kompatibel OpenAI (`base URL: https://api.pesatrouter.com/v1`, autentikasi *bearer*, *endpoint* `/chat/completions`). Pemakaian di Domain Finder:

| Tugas | Model | Alasan | 
| ----- | ----- | ----- | 
| Pengujian prototipe awal | `pesat-free` / `pesat-lite` | Biaya nol/minimal saat pengembangan | 
| Ekstraksi dan klasifikasi massal (topik, bahasa, jenis situs) | `pesat-lite` | *Multiplier* terendah, cocok untuk volume tinggi | 
| Deteksi konten bermasalah dari *snapshot* | `pesat-flash` | Perlu ketelitian lebih tinggi | 
| Penilaian akhir *shortlist* dan ringkasan alasan skor | `pesat-pro` | Hanya untuk jumlah kecil (*shortlist* terpilih) | 

Prinsip pengendalian biaya:

* Panggilan AI dilakukan setelah pra-filter berbasis aturan (bukan untuk seluruh daftar mentah).

* Hasil AI di-*cache* per domain dan versi *snapshot*.

* Batas anggaran *credit* per hari dengan peringatan dan penghentian otomatis.

* *Prompt* dan versi model dicatat untuk keperluan audit.

## 12. Arsitektur dan Tech Stack (*Greenfield Build*)

Aplikasi dibangun dari awal pada repositori terpisah dengan pola **Adapter Pattern** untuk *deployment*:

| Lapisan | Pilihan | Catatan | 
| ----- | ----- | ----- | 
| **Frontend dashboard** | Next.js (App Router) atau SPA ringan di Cloudflare Pages/Vercel | Diarahkan ke subdomain `domainfinder.pesat.ai` | 
| **Backend / worker** | Node.js (TypeScript) atau Python; antrean tugas (*queue*) | *Scraping*, validasi RDAP, dan *restore* berjalan asinkron | 
| **Database** | PostgreSQL (Supabase / Neon Free Tier) | Skema lengkap pada Bagian 13 | 
| **Penjadwal** | GitHub Actions atau *cron* di server | Untuk *sourcing* dan *monitoring* berkala | 
| **Deploy Adapter** | `LocalZipAdapter` & `CloudflarePagesAdapter` (MVP) → `AwsS3Adapter` (Prod) | Memungkinkan transisi mulus dari prototipe \$0 ke AWS S3 | 
| **DNS dan SSL** | Cloudflare atau Route 53 | SSL otomatis | 
| **AI** | Pesat Router | Bagian 11 | 

## 13. Model Data (Ringkas)

* **Domain:** `id`, `nama`, `tld`, `sumber`, `url_sumber`, `status_pipeline`, `skor`, `tanggal_ditemukan`.

* **DomainMetrics:** `domain_id`, `umur`, `jumlah_backlink`, `domain_pereferensi`, `indikator_spam`, `tanggal_pengambilan`.

* **Snapshot:** `id`, `domain_id`, `tanggal_ts`, `url_arsip`, `status_restore`.

* **AIAssessment:** `id`, `domain_id`, `model`, `label_topik`, `flag_risiko`, `alasan_skor`, `token_terpakai`, `versi_prompt`.

* **Purchase:** `id`, `domain_id`, `registrar`, `harga`, `tanggal_beli`, `masa_berlaku`, `pembeli`.

* **Deployment:** `id`, `domain_id`, `adapter_hosting` (`ZIP`/`CF_PAGES`/`AWS_S3`), `status`, `tanggal_live`, `url_live`.

* **AuditLog:** `id`, `pengguna`, `aksi`, `objek`, `waktu`.

* **User dan Role:** `Peneliti`, `Operator`, `Admin`.

## 14. Estimasi Biaya

| Komponen | Prototipe (\$0) | Produksi | 
| ----- | ----- | ----- | 
| **Sistem (dashboard, DB, worker)** | **Rp 0** (Free tier Supabase + Cloudflare/Vercel) | Rp 0 – USD 5/bulan (jika butuh VPS *worker*) | 
| **Pembelian domain `.com`** | **Rp 0** (Uji coba menggunakan domain milik sendiri / simulasi) | \~USD 10–15 per domain per tahun | 
| **Hosting situs hasil restore** | **Rp 0** (Ekspor `.zip` lokal atau Cloudflare Pages gratis) | \~USD 0 – 0,50 per domain per bulan (AWS S3) | 
| **AI (Pesat Router)** | **Rp 0** (`pesat-free` / kuota uji coba) | Mulai USD 0,50 per 1 juta token (`pesat-lite`) | 

## 15. Roadmap dan Milestone

| Fase | Cakupan | Keluaran | 
| ----- | ----- | ----- | 
| **0. Persiapan & Setup** | Konfirmasi arah & kuota AI, buat repositori baru & DNS `domainfinder.pesat.ai`, update tautan di Showroom | PRD final disetujui, repositori *greenfield* siap | 
| **1. Fondasi (\$0)** | Skema DB Supabase, *dashboard* kandidat, impor CSV `expireddomain.net`, cek ketersediaan RDAP gratis | Daftar kandidat tersaring & status ketersediaan *real-time* | 
| **2. Scraping & AI (\$0)** | *Broken link scraper* (Forbes), Wayback CDX API, integrasi Pesat Router, formula skoring | *Shortlist* kandidat lengkap dengan skor dan alasan AI | 
| **3. Restore & Preview (\$0)** | Mesin *restore* Wayback, *HTML sanitizer*, *preview* *iframe*, dan tombol unduh `.zip` lokal | Situs hasil *restore* bersih & siap diuji secara lokal | 
| **4. Deploy & Monitoring** | Pencatatan pembelian, *auto-deploy* (Cloudflare Pages / AWS S3), DNS/SSL, *uptime & expiry alert* | Minimal 3 domain uji *live* dan termonitor | 
| **5. Penyempurnaan** | *Dashboard* biaya, *log* audit lengkap, integrasi API registrar | Rilis stabil untuk operasional tim | 

## 16. Metrik Sukses

* Waktu rata-rata dari kandidat disetujui sampai situs *live* (target: kurang dari 1 jam kerja manusia).

* Biaya total per domain *live* (pembelian + *hosting* + AI).

* Persentase kandidat yang lolos validasi.

* Akurasi *flag* risiko AI dibandingkan pengecekan manual pada sampel.

* Tingkat keberhasilan *restore* (situs tampil benar tanpa perbaikan manual besar).

* *Uptime* domain *live* dan jumlah domain aktif.

## 17. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi | 
| ----- | ----- | ----- | 
| Penggunaan jaringan domain untuk memanipulasi peringkat (skema tautan/PBN) melanggar kebijakan spam Google | *Deindex* atau penalti pada domain dan situs utama | Penautan antar-situs dikeluarkan dari MVP (`OOS-1`, `OOS-2`); keputusan arah pemakaian dibuat tertulis oleh *stakeholder*; domain dipulihkan sebagai situs bernilai nyata | 
| Hak cipta konten hasil *restore* dari Wayback | Klaim hukum | Catat sumber; utamakan konten milik sendiri atau berlisensi; sediakan mekanisme *takedown* | 
| Pelanggaran ketentuan layanan atau pemblokiran saat *scraping* | Sumber data tidak dapat diakses | Patuhi `robots.txt` dan batas laju; sediakan jalur impor CSV manual; konektor modular | 
| Domain membawa reputasi buruk dari masa lalu | Nilai investasi hilang | Pemeriksaan riwayat dan *flag* risiko AI; aturan eksklusi otomatis | 
| Kebocoran API key | Penyalahgunaan *credit* | *Secret manager* / `.env`, rotasi *key*, pemantauan penggunaan | 

## 18. Asumsi, Dependensi, dan Pertanyaan Terbuka

**Asumsi**

* Pengembangan dilakukan dari awal (*greenfield*) di repositori baru untuk `domainfinder.pesat.ai`, sementara `pesat.app/domainfinder` akan diarahkan (*redirect*) ke subdomain tersebut.

* Pembelian domain dilakukan manual oleh Operator pada MVP.

* Prototipe awal diuji menggunakan taktik *zero-budget* sebelum pengadaan akun berbayar.

**Pertanyaan Terbuka untuk Konfirmasi Stakeholder (Pak Nell)**

1. **Arah pemakaian akhir:** Apakah sistem difokuskan untuk riset & pemulihan aset domain bernilai (sesuai MVP netral), atau tetap membutuhkan fitur jaringan situs (PBN) di fase lanjutan?

2. **Akses Subdomain & Repo:** Apakah repositori baru dan pengaturan DNS untuk `domainfinder.pesat.ai` sudah bisa dibuatkan?

3. **Kuota Pesat Router:** Berapa kuota *credit* untuk proyek ini, dan apakah model gratis (`pesat-free`) tersedia untuk tahap pengembangan?

4. **Registrar Perusahaan:** Registrar apa yang dipakai perusahaan (Namecheap, Porkbun, Cloudflare, dll.), dan apakah memerlukan integrasi API di fase lanjutan?

5. **Infrastruktur Produksi:** Setelah prototipe selesai, apakah *hosting* produksi wajib menggunakan AWS S3 (\~\$0,50/domain) atau diperbolehkan menggunakan Cloudflare Pages?

## 19. Kriteria Penerimaan MVP

* Aplikasi berjalan mandiri di `domainfinder.pesat.ai` (bukan lagi *fallback* halaman Showroom).

* Pengguna dapat mengambil kandidat dari minimal dua sumber (impor CSV `expireddomain.net` dan *scraper broken link*) dan melihatnya terurut berdasarkan skor beserta rincian skor.

* Sistem mengecek ketersediaan domain via RDAP dan menolak otomatis domain dengan *flag* risiko berat.

* Operator dapat memulihkan *snapshot* Wayback Machine, meninjaunya lewat *preview*, mengunduh hasil *restore* dalam bentuk `.zip`, serta men-deploy minimal 3 domain uji hingga *live* dengan SSL.

* Seluruh aksi penting tercatat di *log* audit dan penggunaan *credit* AI terpantau di *dashboard*.