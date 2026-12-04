# Domain Finder

> Enterprise asset & SEO intelligence workbench — `domainfinder.pesat.ai`

Domain Finder adalah platform untuk menemukan, memvalidasi, menilai (AI audit), dan merestorasi domain lama (via Wayback Machine) menjadi aset live. Dibangun dengan Next.js 16 (App Router), Supabase (Auth + Postgres + Storage), dan Pesat Router (AI).

## Daftar Isi

- [Arsitektur](#arsitektur)
- [Prasyarat](#prasyarat)
- [Setup](#setup)
- [Environment Variables](#environment-variables)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Skema Database](#skema-database)
- [Struktur Proyek](#struktur-proyek)
- [API](#api)
- [Deploy](#deploy)
- [QA & Keamanan](#qa--keamanan)

## Arsitektur

- **Frontend & API:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Auth & RBAC:** Supabase Auth + tabel `profiles` (role `PENELITI|OPERATOR|ADMIN`), dipaksa di middleware & API layer `/api/v1`
- **Database:** Supabase Postgres (DDL di `supabase/schema.sql`)
- **Storage:** Supabase Storage bucket `snapcks` (menyimpan bundel restore, menggantikan `local_bundle_path`)
- **AI:** Pesat Router API dengan guardrail `daily_ai_budget_usd`
- **Worker & Job Berat:** GitHub Actions terjadwal (RDAP batch, broken-link crawl, AI audit, restore, monitoring)
- **Deploy Target:** Cloudflare Pages (MVP), AWS S3 (Fase 4 prod)

## Prasyarat

- Node.js 20+ (direkomendasikan 24)
- Akun Supabase + proyek aktif
- `PESAT_ROUTER_API_KEY`
- (Opsional) kredensial AWS untuk Fase 4

## Setup

```bash
npm install
cp .env.example .env   # lalu isi nilai secret
```

Jalankan DDL database di Supabase SQL Editor:

```sql
-- isi file supabase/schema.sql
```

Buat bucket Storage `snapcks` di Supabase dan set policy akses sesuai kebutuhan.

## Environment Variables

| Variable | Wajib | Keterangan |
|----------|-------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya | Service role (server only) |
| `PESAT_ROUTER_API_KEY` | Ya | API key Pesat Router |
| `NEXT_PUBLIC_SITE_URL` | Ya | `http://localhost:3000` (dev) |
| `SUPABASE_STORAGE_BUCKET` | Ya | `snapcks` |
| `AWS_ACCESS_KEY_ID` | Opsional | Fase 4 prod |
| `AWS_SECRET_ACCESS_KEY` | Opsional | Fase 4 prod |
| `AWS_REGION` | Opsional | Fase 4 prod |
| `AWS_S3_BUCKET` | Opsional | Fase 4 prod |

## Menjalankan Aplikasi

```bash
npm run dev      # development (http://localhost:3000)
npm run build    # production build
npm run lint     # eslint
npm start        # jalankan hasil build
```

## Skema Database

Tabel utama: `profiles`, `domains`, `snapshots`, `ai_assessments`, `purchases`, `deployments`, `background_jobs`, `audit_logs`, `system_settings`. Indeks NFR (<3 dtk @10.000 baris) sudah disertakan. `pgcrypto` diaktifkan untuk `gen_random_uuid()`.

## Struktur Proyek

```
src/
  app/
    api/v1/        # endpoint API (domains, ai-audit, validate-batch, snapshots, preview, export-zip, deploy, purchase, jobs, portfolio, scrape-broken-links, auth)
    api/admin/     # settings, audit-logs, costs
    (halaman UI)   # dashboard, import, restore, login, admin, unauthorized
  components/      # komponen UI (drawer, dll)
  services/        # sourcing, validation, ai, restore, monitoring
  adapters/deploy/ # cloudflare-pages (aws-s3 Fase 4)
  lib/             # auth/rbac, supabase, github, rate-limit
supabase/schema.sql
.github/workflows/ # GitHub Actions terjadwal
```

## API

Endpoint utama (`/api/v1`): `domains` (list/get/import-csv), `domains/[id]/stage`, `validate-batch`, `ai-audit`, `snapshots`, `preview`, `export-zip`, `deploy`, `purchase`, `jobs/[id]`, `portfolio/monitoring`, `scrape-broken-links`, `auth/login`.
Admin (`/api/admin`): `settings`, `audit-logs`, `costs`.

## Deploy

- **App:** deploy ke Vercel (Next.js) atau serverless lain.
- **Job berat:** GitHub Actions terjadual (lihat `.github/workflows/ci.yml`), secret disimpan di GitHub Secrets.
- **Restore bundle:** diunggah ke Supabase Storage (`snapcks`).
- **Situs hasil restore:** Cloudflare Pages (MVP).

## QA & Keamanan

- Jangan commit `.env` (sudah di `.gitignore`).
- Rotasi `PESAT_ROUTER_API_KEY` & `SUPABASE_SERVICE_ROLE_KEY` secara berkala.
- Preview iframe memakai `sandbox="allow-same-origin"` + origin terpisah + CSP.
- Rate-limit pada endpoint scraping/AI; hormati `robots.txt`.
- Guardrail `daily_ai_budget_usd` diuji sebelum rilis.