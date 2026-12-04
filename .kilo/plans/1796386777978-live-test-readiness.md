# Plan: Live Test Readiness for Mentor

## Goal
Persiapkan proyek Domain Finder agar bisa di-build dan di-uji langsung (live test) oleh mentor.

## Masalah yang Ditemukan (dari inspeksi kode)

1. **`next.config.ts` memiliki opsi invalid** (`cacheComponents: true`, `partialPrefetching: true`) yang tidak didukung Next.js 16. Ini akan membuat `next build` gagal.
2. **Tidak ada file `.env` / `.env.local`** — variabel lingkungan Supabase belum tersedia, middleware dan semua API route akan gagal runtime.
3. **Database Supabase belum di-provision** — tabel `domains`, `ai_assessments`, `snapshots`, `profiles`, `system_settings`, `purchases`, `deployments`, `background_jobs` belum ada di project Supabase mentor. Sebelumnya baru ditambahkan kolom `topic` dan `domain_age_years` secara manual; masih perlu memastikan semua tabel ada.
4. **Tabel `domains` kosong** — belum ada data untuk ditampilkan di halaman Kandidat.
5. **`next-env.d.ts` belum tersedia di repo** — biasanya di-generate otomatis Next.js saat build, perlu diverifikasi.

## Tugas

1. **Perbaiki `next.config.ts`** — Hapus `cacheComponents: true` dan `partialPrefetching: true`. Sisakan konfigurasi turbopack Tailwind jika diperlukan.
2. **Buat `.env.local`** — Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PESAT_ROUTER_API_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_STORAGE_BUCKET`. (Jangan commit file ini; sudah di-gitignore.)
3. **Provision Supabase** — Jalankan `supabase/schema.sql` di SQL Editor project Supabase mentor untuk membuat semua tabel dan indeks. Buat Storage bucket `snapshots` dan `domain-bundles`. Masukkan minimal satu baris ke tabel `profiles` untuk login.
4. **Import data** — Buka halaman Discovery (`/app/discovery`) dan impor `domain_finder_test_domains.csv` sehingga tabel `domains` berisi data demo.
5. **Verifikasi build** — Jalankan `next build` dan pastikan lolos tanpa error.
6. **Verifikasi runtime** — Jalankan `next dev`, login, buka halaman Kandidat, pastikan data domain muncul tanpa 500.

## Risiko

- Jika `next.config.ts` tidak diperbaiki, `next build` gagal dan tidak bisa di-deploy.
- Tanpa `.env.local` dan Supabase provisioned, middleware akan blokir semua route atau crash, login tidak akan bekerja, dan tidak ada data yang dimuat.
- `.env` berisi rahasia; pastikan tidak di-commit ke GitHub.

## Validasi Sukses

- `next build` selesai tanpa error.
- `next dev` berjalan, login berhasil, halaman `/app/candidates` menampilkan daftar domain (tidak ada 500).
