# API SPECIFICATION — Pesat Domain Finder

**Versi:** 1.1 (Synced with `ARCHITECTURE.md` v1.1 & `UI_SPEC.md` v1.1)  
**Base URL Internal:** `/api/v1`  
**Format Data:** `application/json` (kecuali unggah CSV `multipart/form-data` dan unduhan `.zip` `application/zip`)

---

## 1. Endpoint Internal Aplikasi

### 1.1 Sourcing & Import Kandidat (`FR-01`, `FR-02`, `FR-03`)

#### `POST /api/v1/domains/import-csv`
Mengimpor daftar kandidat dari file ekspor `expireddomain.net` atau daftar teks domain.
* **Request (`multipart/form-data`):**
  * `file`: File `.csv` atau `.txt`
  * `source_type`: `"EXPIRED_CSV"` | `"MANUAL"`
* **Response (`200 OK`):**
```json
{
  "success": true,
  "summary": {
    "total_rows": 250,
    "inserted": 218,
    "duplicates_skipped": 32
  },
  "job_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
}
```

#### `POST /api/v1/domains/scrape-broken-links`
Memulai pekerjaan latar belakang untuk memindai tautan mati (*broken outbound links*) dari daftar URL otoritatif (misal: Forbes).
* **Request Body:**
```json
{
  "target_urls": [
    "https://www.forbes.com/sites/example-tech-article/"
  ],
  "allowed_tlds": [".com", ".org", ".net", ".io"]
}
```
* **Response (`202 Accepted`):**
```json
{
  "success": true,
  "job_id": "3f8a12c0-7d1e-4b2a-9c4f-1a2b3c4d5e6f",
  "status": "QUEUED"
}
```

---

### 1.2 Validasi RDAP, Audit AI & Approval (`FR-04` s/d `FR-10`)

#### `POST /api/v1/domains/validate-batch`
Menjalankan pengecekan ketersediaan RDAP/DNS dan mengambil metadata Wayback CDX secara massal.
* **Request Body:**
```json
{
  "domain_ids": [
    "uuid-domain-1",
    "uuid-domain-2"
  ]
}
```

#### `POST /api/v1/domains/:id/ai-audit`
Menjalankan klasifikasi topik dan deteksi *spam* via Pesat Router untuk satu domain (menggunakan hasil *cache* jika sudah pernah diaudit pada *snapshot* yang sama).
* **Response (`200 OK`):**
```json
{
  "domain_id": "uuid-domain-1",
  "model_used": "pesat-lite",
  "cached": false,
  "assessment": {
    "primary_niche": "Personal Finance & Investing",
    "language_detected": "en",
    "clean_score": 92,
    "risk_flags": [],
    "reasoning_summary": "Konsisten sebagai blog edukasi keuangan pribadi sejak 2015–2022 tanpa indikasi spam atau redirect."
  },
  "total_score": 86.5,
  "score_breakdown": {
    "backlink": 30.0,
    "cleanliness": 23.0,
    "wayback": 17.5,
    "age": 12.0,
    "cost": 4.0
  }
}
```

#### `PATCH /api/v1/domains/:id/stage`
Mengubah status *pipeline* domain (misalnya saat Peneliti menyetujui kandidat menjadi `APPROVED` atau menolak menjadi `REJECTED`, `FR-10`).
* **Request Body:**
```json
{
  "pipeline_stage": "APPROVED",
  "notes": "Lolos verifikasi manual backlink Forbes."
}
```

---

### 1.3 Pencatatan Pembelian Domain (`FR-11`)

#### `POST /api/v1/domains/:id/purchase`
Mencatat transaksi pembelian domain yang dilakukan oleh Operator di registrar dan memindahkan *pipeline* ke `PURCHASED`.
* **Request Body:**
```json
{
  "registrar": "Cloudflare Registrar",
  "purchase_price_usd": 10.44,
  "purchased_at": "2026-12-03",
  "expires_at": "2027-12-03",
  "notes": "Auto-renew dimatikan sementara"
}
```

---

### 1.4 Wayback Restore, Preview & Deployment (`FR-12` s/d `FR-15`)

#### `GET /api/v1/domains/:id/snapshots`
Mengambil daftar *snapshot* historis terbaik (status `200 OK`) yang dikelompokkan per tahun dari Wayback Machine.

#### `POST /api/v1/domains/:id/restore`
Mengunduh dan membersihkan HTML/aset dari *timestamp* snapshot terpilih.
* **Request Body:**
```json
{
  "timestamp_str": "20210915084210",
  "strip_wayback_toolbar": true,
  "strip_external_trackers": true,
  "rewrite_relative_assets": true
}
```
* **Response (`200 OK`):**
```json
{
  "success": true,
  "snapshot_id": "uuid-snap-1",
  "preview_url": "/api/v1/domains/uuid-domain-1/preview",
  "download_zip_url": "/api/v1/domains/uuid-domain-1/export-zip",
  "stats": {
    "html_pages_restored": 5,
    "assets_downloaded": 18,
    "trackers_removed": 3
  }
}
```

#### `GET /api/v1/domains/:id/export-zip`
Mengunduh bundel situs statis hasil *restore* dalam format `.zip` (*zero-budget local testing*, `FR-15`).

#### `POST /api/v1/domains/:id/deploy`
Menayangkan situs statis ke *adapter* hosting yang dipilih (`FR-14`).
* **Request Body:**
```json
{
  "adapter_type": "CLOUDFLARE_PAGES", // 'LOCAL_ZIP' | 'CLOUDFLARE_PAGES' | 'AWS_S3'
  "custom_domain": "contohblogresep.com"
}
```

---

### 1.5 Pengaturan Admin, Monitoring & Audit Log (`FR-08`, `FR-16`, `FR-17`, `FR-18`)

#### `GET / PATCH /api/v1/admin/settings`
Membaca atau memperbarui bobot skoring (wajib berjumlah `100`) dan batas anggaran kredit harian AI (`daily_ai_budget_usd`).
* **Request Body (`PATCH`):**
```json
{
  "weight_backlink": 35,
  "weight_cleanliness": 25,
  "weight_wayback": 20,
  "weight_age": 15,
  "weight_cost": 5,
  "daily_ai_budget_usd": 1.00
}
```

#### `GET /api/v1/admin/audit-logs`
Mengambil daftar kronologis aktivitas pengguna untuk kebutuhan audit internal.

---

## 2. Spesifikasi Integrasi API Eksternal

### 2.1 Protokol RDAP Publik (Gratis Tanpa API Key)
* **Endpoint Bootstrap:** `https://rdap.org/domain/{domain_name}`
* **Logika Status:**
  * HTTP `404 Not Found` → Konfirmasi ulang dengan DNS-over-HTTPS (`https://dns.google/resolve?name={domain_name}&type=NS`). Jika `Status: 3` (`NXDOMAIN`), tandai sebagai **`AVAILABLE`**.
  * HTTP `200 OK` → Domain sudah terdaftar (**`REGISTERED`**); ekstrak tanggal `registration` dan `expiration` dari array `events` untuk menghitung umur domain.

### 2.2 Wayback Machine CDX API (Gratis)
* **Endpoint:**
  `https://web.archive.org/cdx/search/cdx?url={domain_name}/*&output=json&fl=timestamp,original,mimetype,statuscode&filter=statuscode:200&filter=mimetype:text/html&collapse=timestamp:6&limit=50`
* **Fungsi Parameter:** `collapse=timestamp:6` mengelompokkan maksimal 1 *snapshot* per bulan agar respons ringkas dan cepat diproses.

### 2.3 Pesat Router AI Integration (`api.pesatrouter.com/v1`)
* **Endpoint:** `POST https://api.pesatrouter.com/v1/chat/completions`
* **Header:** `Authorization: Bearer ${PESAT_ROUTER_API_KEY}`
* **System Prompt & Structured Output:**
```json
{
  "model": "pesat-lite",
  "response_format": { "type": "json_object" },
  "messages": [
    {
      "role": "system",
      "content": "You are an SEO & domain due-diligence auditor. Analyze historical website snapshots and return strictly valid JSON with keys: primary_niche (string), language_detected (ISO code), clean_score (0-100), risk_flags (array of strings from: GAMBLING, ADULT, MALWARE, PHARMA, PBN_SPAM, PARKED), and reasoning_summary (concise Indonesian explanation)."
    },
    {
      "role": "user",
      "content": "Domain: {domain_name}\nHistorical Titles & Snippets:\n{extracted_text}"
    }
  ]
}
```