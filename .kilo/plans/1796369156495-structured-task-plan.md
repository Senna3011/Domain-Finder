# Structured Task Plan — Domain Finder (`domainfinder.pesat.ai`)

**Based on:** PRD v1.1, Architecture v1.1, API Spec v1.1, UI Spec v1.1, Tasks v1.1, Audit Plan  
**Strategy:** Zero-Budget Prototype ($0) → Production  
**Current Status:** Greenfield build; landing page + dashboard shell done; core pipeline TODO  

---

## Phase 0 — Foundation & Stakeholder Alignment (Week 0)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 0.1 | Finalize PRD sign-off; send 5 open questions to stakeholder (PBN direction, repo/DNS, Pesat Router quota, registrar, S3 vs CF Pages) | PM | ⬜ Pending | — |
| 0.2 | Create GitHub repo `domain-finder`; configure DNS `domainfinder.pesat.ai`; redirect `pesat.app/domainfinder` | DevOps | ⬜ Pending | 0.1 |
| 0.3 | Provision Supabase project (Free Tier); run DDL from Architecture §4 (incl. `pgcrypto`, `profiles`, indexes, `SHORTLISTED` stage, `shortlist_threshold`, `storage_path` on `snapshots`, `snapshot_id` on `ai_assessments`) | Backend | ⬜ Pending | 0.2 |
| 0.4 | Obtain `PESAT_ROUTER_API_KEY`; set `daily_ai_budget_usd` & `shortlist_threshold` in `system_settings` | Backend | ⬜ Pending | 0.3 |
| 0.5 | Initialize Next.js 14+ (App Router, TypeScript) with modular structure: `src/services/{sourcing,validation,ai,restore,monitoring,deploy}`, `src/adapters/deploy`, `src/lib/{auth,supabase,github}`, `src/components/ui` | Frontend | ⬜ Pending | 0.2 |
| 0.6 | Configure Tailwind + Design System (Figtree + JetBrains Mono, CSS variables per UI Spec); Floating Pill Nav; Folder-Tab Panel; Candidate Row Card; no emoji | Frontend | ✅ Done | 0.5 |

---

## Phase 1 — App Shell, Auth, Dashboard, CSV Sourcing (Week 1–2)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 1.1 | Supabase Auth + `profiles` table (roles: `PENELITI`, `OPERATOR`, `ADMIN`); middleware RBAC on `/api/v1/*`; auto `audit_logs` on mutating endpoints | Backend | ⬜ Pending | 0.3, 0.5 |
| 1.2 | Login page (`/login`); role-based redirect (`/app/candidates`); logout | Frontend | ✅ Done | 1.1 |
| 1.3 | App layout `/app/*` with tab nav: **Kandidat**, **Discovery**, **Restore**, **Portfolio**; landing page `/` public with Floating Pill Nav | Frontend | ✅ Done | 1.2 |
| 1.4 | `POST /api/v1/domains/import-csv` — parse `expireddomain.net` CSV, dedupe on `domain_name`, insert with `source_type='csv'`, return `{imported, duplicates}` | Backend | ✅ Done (API) | 0.3, 1.1 |
| 1.5 | Discovery page `/app/discovery` — drag-drop CSV upload, manual textarea, submit → redirect to `/app/candidates` | Frontend | ✅ Done | 1.3, 1.4 |
| 1.6 | `GET /api/v1/domains` — filter (stage, availability, score range, source, risk flag), sort (score, age, date), pagination; `GET /api/v1/domains/:id` — detail with metrics, snapshots, AI assessments | Backend | ⬜ Pending | 1.1, 1.4 |
| 1.7 | Candidates page `/app/candidates` — stat strip (Discovered/Available/Shortlisted/Restored/Hosting), filter pills, search, row cards with Approve action, infinite scroll or pagination | Frontend | ✅ Done (UI shell) | 1.3, 1.6 |
| 1.8 | `GET /api/v1/jobs/:id` — job status polling for async operations | Backend | ⬜ Pending | 1.1 |

---

## Phase 2 — RDAP, Wayback CDX, AI Audit, Scoring, Scraper (Week 2–3)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 2.1 | `RdapValidatorService` — `POST /api/v1/domains/validate-batch`; RDAP (`rdap.org`) + DoH fallback (`dns.google`); update `availability_status`, `domain_age_years`; batch size 50, rate-limit 10 req/s | Backend | ⬜ Pending | 1.6 |
| 2.2 | `WaybackCdxService` — `GET /api/v1/domains/:id/snapshots`; CDX API with pagination (`limit=200`, `collapse=timestamp:6` + year grouping); store `snapshots` rows with `storage_path` | Backend | ⬜ Pending | 1.6 |
| 2.3 | `AiAuditService` — `POST /api/v1/domains/:id/ai-audit`; Pesat Router (`api.pesatrouter.com/v1`); prompts for: topic classification, risk flags (`GAMBLING|ADULT|MALWARE|PHARMA|PBN_SPAM|PARKED`), clean score 0–100; cache key `(domain_id, snapshot_id)`; daily budget guardrail from `system_settings.daily_ai_budget_usd` | Backend | ⬜ Pending | 1.6, 0.4 |
| 2.4 | Scoring Calculator — weighted sub-scores (Backlink 35%, Clean 25%, Wayback 20%, Age 15%, Cost 5%) from `system_settings`; formulas per Audit Plan §5; auto-disqualify on heavy flags → `total_score=0`; auto-SHORTLISTED if `AVAILABLE` + no heavy flags + `total_score >= shortlist_threshold` | Backend | ⬜ Pending | 2.1, 2.2, 2.3 |
| 2.5 | `BrokenLinkScraper` — `POST /api/v1/domains/scrape-broken-links`; input: list of source URLs; Cheerio/Playwright with polite rate-limit; extract `NXDOMAIN` targets; dedupe; insert as `source_type='scraper'` | Backend | ⬜ Pending | 1.4 |
| 2.6 | Discovery page — add "Run RDAP Check" & "Run AI Audit" batch actions; progress toast; link to candidate detail | Frontend | ⬜ Pending | 2.1, 2.3 |
| 2.7 | Slide-Over Drawer (candidate detail) — score breakdown, AI assessment log, risk flags, **Approve** (`PATCH /api/v1/domains/:id/stage` → `SHORTLISTED`/`APPROVED`), **Record Purchase** (`POST /api/v1/domains/:id/purchase` with registrar, price, expiry) | Frontend + Backend | ⬜ Pending | 1.7, 2.4 |

---

## Phase 3 — Restore Engine, Preview, ZIP Export (Week 3–4)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 3.1 | `WaybackDownloader` — download HTML + assets (CSS, images, JS) for selected snapshot timestamp; upload bundle to **Supabase Storage** bucket `domain-bundles`; store `storage_path` on `snapshots` | Backend | ⬜ Pending | 2.2 |
| 3.2 | `HtmlSanitizer` (Cheerio) — remove Wayback toolbar, strip trackers (GA/GTM/FB Pixel/AdSense), rewrite asset links to relative paths, inline critical CSS, preserve semantic HTML | Backend | ⬜ Pending | 3.1 |
| 3.3 | Restore page `/restore/[domain]` — snapshot picker (list from CDX), "Download & Sanitize" action, split-screen preview with `<iframe sandbox="allow-same-origin" src="/api/v1/domains/:id/preview?snapshot=...">` | Frontend + Backend | ⬜ Pending | 3.1, 3.2 |
| 3.4 | `GET /api/v1/domains/:id/preview` — stream sanitized HTML from Storage; CSP headers; `X-Frame-Options: SAMEORIGIN` | Backend | ⬜ Pending | 3.2 |
| 3.5 | `LocalZipAdapter` — `GET /api/v1/domains/:id/export-zip` — stream zip from Storage (sanitized HTML + assets) for local testing | Backend | ⬜ Pending | 3.2 |
| 3.6 | Restore page — "Download ZIP" button; "Approve for Deploy" → sets `pipeline_stage='APPROVED'` | Frontend | ⬜ Pending | 3.3, 3.5 |

---

## Phase 4 — Deploy Adapters, Monitoring, Admin (Week 4–5)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 4.1 | `CloudflarePagesAdapter` (Free Tier) — `POST /api/v1/domains/:id/deploy`; create Pages project via API, upload sanitized bundle, configure custom domain + SSL; store `deployment` row (`adapter='CLOUDFLARE_PAGES'`, `url_live`) | Backend | ⬜ Pending | 3.6 |
| 4.2 | `AwsS3Adapter` — `@aws-sdk/client-s3` + CloudFront; upload to S3 bucket, invalidate CF, configure Route53/Cloudflare DNS + ACM SSL; store `deployment` row (`adapter='AWS_S3'`) | Backend | ⬜ Pending | 4.1, AWS creds |
| 4.3 | Portfolio page `/app/portfolio` — table of deployments (domain, target, status, uptime, URL, created); "Check Uptime" action; uptime badge | Frontend | ✅ Done (UI shell) | 1.3 |
| 4.4 | GitHub Actions workflow `.github/workflows/monitoring.yml` — scheduled (every 6h): check uptime (HTTP HEAD), SSL expiry (<30 days), domain expiry (<60 days); update `deployments.uptime_status`, create `audit_logs` alerts | DevOps | ⬜ Pending | 4.1, 4.3 |
| 4.5 | Admin pages `/admin/*` (RBAC: ADMIN only) — Settings (scoring weights, thresholds, AI budget), Audit Logs (filterable), Costs Dashboard (aggregate `purchases` + `deployments` hosting + AI tokens) | Frontend + Backend | ⬜ Pending | 1.1, 4.3 |

---

## Phase 5 — QA, Security Hardening, Polish (Week 5–6)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 5.1 | **QA-01 Security** — no secrets in repo (`.env` only); rotate keys; `SUPABASE_SERVICE_ROLE_KEY`, `PESAT_ROUTER_API_KEY`, `AWS_SECRET` in GitHub Secrets / Vercel env | DevOps | ⬜ Pending | All |
| 5.2 | **QA-02 Sanitizer** — test restore on 3 diverse domains; verify no Wayback banner, assets intact in ZIP, relative links work | QA | ⬜ Pending | 3.5 |
| 5.3 | **QA-03 Sandbox** — verify preview iframe blocks popups, scripts, cookies; CSP `default-src 'self'; script-src 'none'; frame-ancestors 'self'` | QA | ⬜ Pending | 3.4 |
| 5.4 | **QA-04 AI Guardrail** — simulate daily budget exceeded; verify API calls stop, UI shows warning, no silent failures | QA | ⬜ Pending | 2.3 |
| 5.5 | **QA-05 UI** — desktop 1290px & mobile 390px; no emoji; Floating Pill Nav max-width 820px, nowrap; Candidate Row Card scroll smooth; stat strip `<10 Menit` nowrap | QA | ✅ Done (landing) | All |
| 5.6 | **QA-06 RBAC** — Peneliti cannot purchase/deploy; Operator cannot change weights; Admin sees all; audit logs on every mutation | QA | ⬜ Pending | 1.1, 4.5 |
| 5.7 | **NFR Performance** — dashboard <3s @ 10k candidates (indexes + pagination); batch 1k domains <2h (GitHub Actions parallel jobs) | Backend | ⬜ Pending | 1.6, 2.1 |

---

## Phase 6 — Production Readiness & Handoff (Week 6+)

| # | Task | Owner | Status | Dependencies |
|---|------|-------|--------|--------------|
| 6.1 | Stakeholder demo: 3 domains live (purchase → restore → deploy → monitor) | PM | ⬜ Pending | 4.2, 4.4 |
| 6.2 | Document runbooks: CSV import, RDAP batch, AI audit, restore, deploy (CF Pages & S3), monitoring | Docs | ⬜ Pending | 6.1 |
| 6.3 | Cost tracking validation: per-domain hosting ~$0.50/mo on S3; AI credits within budget | Finance | ⬜ Pending | 6.1 |
| 6.4 | Decision on PBN direction (OOS-1/OOS-2) — if approved, plan cross-linking features | PM | ⬜ Pending | 0.1 |

---

## Current Progress Summary

| Area | Done | In Progress | Remaining |
|------|------|-------------|-----------|
| **Landing Page** | ✅ Floating Pill Nav, Hero asymmetric grid, Domain Whois Lottie, Stat strip full-width | — | — |
| **Auth & Layout** | ✅ Supabase Auth, middleware RBAC, `/app/*` tabs, `/login` redirect | — | — |
| **Discovery (CSV)** | ✅ Import API, Discovery page, auto-redirect | — | Manual input form |
| **Candidates Dashboard** | ✅ Stat strip, filter pills, search, row cards, Approve button UI | — | Real data from API (1.6), Slide-Over Drawer (2.7) |
| **RDAP / CDX / AI** | — | — | All (2.1–2.4) |
| **Scraper** | — | — | 2.5 |
| **Restore Engine** | — | — | All (3.1–3.6) |
| **Deploy (CF/S3)** | — | — | All (4.1–4.2) |
| **Monitoring** | ✅ Portfolio UI shell | — | GitHub Actions workflow (4.4), uptime checks |
| **Admin** | — | — | All (4.5) |
| **QA/Security** | ✅ Landing page UI (5.5) | — | 5.1–5.4, 5.6–5.7 |

---

## Key Technical Decisions (Locked)

| # | Decision | Rationale |
|---|----------|-----------|
| K1 | **Worker = GitHub Actions** + **Storage = Supabase Storage** | Serverless free tier has no disk; Actions provide cron + compute; Storage persists bundles |
| K2 | **Auth = Supabase Auth** + `profiles` table (roles) | Native integration, row-level security, minimal code |
| K3 | **Scraper in Phase 2** (not Phase 4) | MVP requires 2 sources (CSV + scraper) per PRD §19 |
| K4 | **Shortlist = auto `SHORTLISTED` stage** | `AVAILABLE` + no heavy flags + `score >= threshold`; triggers deep `pesat-pro` analysis |
| K5 | **Adapter Pattern for Deploy** | `LocalZipAdapter` (dev) → `CloudflarePagesAdapter` (free) → `AwsS3Adapter` (prod); zero code change |

---

## Definition of Done per Phase

- **Phase 1:** Dashboard loads real data; CSV import works; filters/sort/pagination functional; auth gates all `/app/*` and `/api/v1/*`.
- **Phase 2:** RDAP batch validates 100 domains; CDX returns snapshots; AI audit returns topic + flags + clean_score; scoring auto-sets `SHORTLISTED`; Slide-Over Drawer allows Approve + Purchase.
- **Phase 3:** Restore page downloads snapshot, sanitizes HTML, preview works in sandboxed iframe, ZIP downloads cleanly.
- **Phase 4:** Deploy to Cloudflare Pages works; 3 domains live with SSL; monitoring workflow runs; admin pages show settings/audit/costs.
- **Phase 5:** All QA checks pass; no secrets in repo; NFR targets met.
- **Phase 6:** Stakeholder accepts demo; runbooks complete; cost model validated.

---

## Risk Register (Top 5)

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Pesat Router quota insufficient for dev | Medium | High | Use `pesat-free`/`pesat-lite` aggressively; cache per `(domain_id, snapshot_id)`; daily budget guardrail |
| Wayback CDX limit too small for old domains | High | Medium | Paginate with `limit=200`, group by year; cache snapshots in DB |
| Supabase Free Tier limits (DB size, bandwidth) | Low | Medium | Monitor usage; plan migration to Neon/VPS if needed |
| Forbes/authoritative site blocks scraper | Medium | High | Respect `robots.txt`, rate-limit 1 req/2s, fallback to CSV manual import |
| AI false positives on risk flags | Medium | High | Human-in-the-loop (Approve step); `pesat-pro` for shortlist only; audit log for review |

---

## File References

- PRD: `docs/prd_domain_finder_final_v1_1.md`
- Architecture: `docs/architecture_md.md`
- API Spec: `docs/api_spec_md.md`
- UI Spec: `docs/design_system_ui_guidelines.md`
- Tasks: `docs/tasks_md.md`
- Audit Plan: `.kilo/plans/1796304228928-domain-finder-doc-audit-build-plan.md`
- This Plan: `.kilo/plans/1796369156495-structured-task-plan.md`

---

## Next Immediate Actions

1. **Complete Phase 1.6** — `GET /api/v1/domains` + `GET /api/v1/domains/:id` (unblocks dashboard real data)
2. **Complete Phase 1.1** — Supabase Auth + `profiles` + middleware RBAC (unblocks all protected routes)
3. **Run Supabase DDL** — Apply schema from Audit Plan §4 (includes indexes, `pgcrypto`, new columns)
4. **Set `PESAT_ROUTER_API_KEY`** in Vercel/Supabase env; configure `system_settings`

---

*Plan version: 1.0 | Created: 2026-12-04 | Owner: Architect*