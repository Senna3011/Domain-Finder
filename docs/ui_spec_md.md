# UI SPECIFICATION — Pesat Domain Finder (`domainfinder.pesat.ai`)

**Versi:** 1.1 (Audited against `PRD_Domain_Finder_v1.1.md` & Anti-AI-Slop Guidelines)  
**Gaya Visual:** Presisi Minimalis Operasional (Mengambil *Design Tokens* Figtree, *Floating Black Pill Nav*, dan *Folder-Tab Card* dari referensi Quantum², namun dibebaskan dari batasan *fixed-viewport marketing landing page*).

---

## 1. Resolusi Konflik: Adaptasi Referensi Quantum² ke Aplikasi Operasional

Contoh prompt Quantum² yang dijadikan inspirasi adalah *marketing landing page* satu layar penuh (`overflow: hidden`, kanvas terkunci `1290×860`, tab visual statis, dan kartu yang terpotong di tepi bawah). Jika diterapkan mentah-mentah, hal tersebut akan merusak fungsionalitas aplikasi Domain Finder. Berikut penyesuaian wajibnya:

| Elemen Referensi Quantum² | Aturan di Landing Page Awal | Penyesuaian Wajib untuk `domainfinder.pesat.ai` (Sesuai PRD) |
| :--- | :--- | :--- |
| **Viewport & Scroll** | `html, body { height: 100%; overflow: hidden }` + `#stage` skala tetap `1290×860`. | **Dihapus.** Aplikasi dashboard membutuhkan *vertical scroll* alami (`min-height: 100dvh; overflow-y: auto`) untuk menampung hingga 10.000 baris kandidat domain (`FR-09`, NFR Kinerja). |
| **Navigasi & Modul** | 4 link pemasaran (*Product, Pricing, Blog, FAQ*) + tombol *Download Now*. | Disesuaikan dengan 5 modul utama PRD: **`Discovery`**, **`Candidates`**, **`Restore`**, **`Portfolio`**, dan **`Settings / Audit`** (khusus Admin untuk bobot skor & anggaran AI). |
| **Folder Tabs** | Hanya visual statis (*Outcomes* selalu aktif, tanpa pergantian tab). | **Interaktif penuh:** Mengganti tampilan antara `All Candidates`, `Shortlist (Approved)`, `Purchased & Restored`, dan `Flagged / Disqualified` (`FR-09`, `FR-10`). |
| **Card Geometry** | Kartu terpotong di bagian bawah layar dan memakai skala `--dp` tetap. | Kartu dan tabel responsif penuh (`width: 100%; max-width: 1280px`) tanpa terpotong, agar seluruh baris kandidat, skor, dan tombol aksi dapat diklik. |
| **Full-Bleed Cyan Band** | Video latar penuh (`#0db5ed`) di separuh bawah layar. | **Dihapus pada layar kerja utama** agar tidak mengganggu keterbacaan tabel data. Aksen `#38c6ec` hanya digunakan pada garis bawah tab aktif, fokus input, dan indikator progres. |

---

## 2. Tipografi & Design Tokens (`:root`)

Menggunakan **Figtree** sebagai *variable font* utama (`wght 100..900`) untuk seluruh teks antarmuka, dipadukan dengan font *monospace* untuk nama domain, URL arsip, metrik skor, dan nominal biaya.

```css
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@100..900&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  /* Font Families */
  --font-sans: 'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Type Scale */
  --fs-display : 32px;      /* Workspace Page Header */
  --fs-title   : 20px;      /* Drawer / Modal Card Title */
  --fs-heading : 16.5px;    /* Panel / Section Heading */
  --fs-body    : 15px;      /* Subcopy & Descriptions */
  --fs-ui      : 14px;      /* Nav Links & Primary Buttons */
  --fs-meta    : 13px;      /* Table Headers & Timestamps */
  --fs-item    : 13px;      /* Table Rows & Card Items */
  --fs-caption : 12px;      /* Badges, Owners, Secondary Meta */
  --fs-tab     : 12.5px;    /* Panel Folder Tabs */
  --fs-wordmark: 17px;
  --fs-sup     : 10.5px;

  /* Fractional Variable Font Weights (Quantum² Signature) */
  --fw-light    : 388;
  --fw-regular  : 470;
  --fw-medium   : 500;
  --fw-semibold : 511;
  --fw-bold     : 577;
  --fw-black    : 783;

  /* Tight Optical Tracking */
  --tr-display : -0.042em;
  --tr-title   : -0.035em;
  --tr-heading : -0.020em;
  --tr-body    : -0.020em;
  --tr-ui      : -0.008em;
  --tr-tab     : -0.025em;

  /* Surfaces & Ink */
  --c-ink           : #000000;
  --c-ink-soft      : #2e2e2e;
  --c-muted         : #737373;   /* Kontras WCAG AA lebih tajam untuk tabel data */
  --c-subtle        : #b8b8b8;
  --c-on-dark       : #ffffff;
  --c-on-light      : #000000;
  --c-surface-page  : #ffffff;
  --c-surface-nav   : #000000;
  --c-surface-card  : #f2f2f2;
  --c-surface-panel : #ffffff;
  --c-border-row    : #ededed;
  --c-accent        : #38c6ec;

  /* Semantic Status Colors (Hanya untuk Status Teknis) */
  --c-status-green-bg : #eaf7ec;
  --c-status-green-fg : #2a9a30;
  --c-status-amber-bg : #fef6e6;
  --c-status-amber-fg : #c97a00;
  --c-status-red-bg   : #fdecec;
  --c-status-red-fg   : #d93025;

  /* Motion Tokens */
  --ease-reveal : cubic-bezier(.22, 1, .36, 1);
  --ease-settle : cubic-bezier(.16, 1, .30, 1);
}
```

---

## 3. Aturan Ikonografi & Anti-AI-Slop (*Strict Visual Guardrails*)

Untuk memastikan antarmuka terlihat seperti perkakas rekayasa perangkat lunak (*developer/SEO utility*) yang serius dan **tidak terlihat seperti hasil *generate* AI murahan (*AI slop*)**, terapkan aturan berikut secara ketat:

1. **Dilarang Menggunakan Emoji sebagai Ikon UI:**
   * Jangan pernah menaruh emoji (seperti 🚀, ✨, 🔍, 🤖, 📊, 💡, atau 🎉) di dalam tombol, judul kartu, tab, *badge*, atau pesan status.
2. **Dilarang Menggunakan Ikon Dekoratif Bergradien / *Glow* Berlebihan:**
   * Hindari kotak ikon berlatar gradasi ungu-biru (*SaaS AI cliché*), ikon kilau bintang (*sparkles* ✨) untuk menandai fitur AI, atau ilustrasi vektor 3D generik.
3. **Standar Ikon Tunggal & Presisi:**
   * Gunakan **satu pustaka ikon monoline 1.5px stroke** secara konsisten di seluruh aplikasi (rekomendasi: **Lucide Icons** atau **Tabler Icons** dengan ukuran baku `14px` untuk *inline meta*, `16px` untuk tombol/tab, dan `18px` untuk navigasi).
   * Untuk indikator status baris kandidat, gunakan **titik geometris presisi (`15×15px`)** seperti pada referensi Quantum²:
     * Lingkaran solid `#2a9a30` dengan centang putih `1.5px` (*Available & Clean*).
     * Lingkaran solid `#f6a825` dengan tanda seru/jam putih (*Pending / Needs Review*).
     * Lingkaran solid `#d93025` dengan silang putih (*Spam Flag / Disqualified*).
4. **Identitas Logo Mandiri (`DomainFinderAI`):**
   * Gunakan logo geometris khusus dengan *stroke* atau *fill* presisi berwarna `#38c6ec` (misalnya monogram huruf **`D`** atau lensa/jaringan titik sederhana), dengan superskrip **`AI`** dalam *weight* `783`.

---

## 4. Pemetaan Layar Sesuai Modul PRD

### 4.1 Floating Black Pill Navigation (Top Header)
Bilah navigasi kapsul hitam mengambang (`height: 52px; border-radius: 26px; background: #000; max-width: 960px; margin: 24px auto`):
* **Kiri:** Logo geometris `#38c6ec` + Wordmark **`DomainFinder`**<sup>`AI`</sup>.
* **Tengah (Menu Modul PRD):**
  1. `Discovery` (`FR-01`, `FR-02`)
  2. `Candidates` (`FR-04` s/d `FR-10`)
  3. `Restore` (`FR-12`, `FR-13`, `FR-15`)
  4. `Portfolio` (`FR-11`, `FR-14`, `FR-16`)
  5. `Admin` (`FR-08` bobot skor, `FR-17` audit log, `FR-18` biaya & kuota AI)
* **Kanan (Primary Pill CTA):** Tombol kapsul putih (`background: #fff; color: #000; border-radius: 17px; height: 34px`) bertuliskan **`+ Add Domains`**.

### 4.2 Modul 1: `Discovery` (Sourcing Kandidat)
* Menggunakan struktur *Folder-Tab Card* (`#f2f2f2`, `border-radius: 16px`) dengan 3 tab sumber:
  1. **`ExpiredDomains CSV` (`FR-01`):** Area *drag-and-drop* file `.csv`/`.txt` dari `expireddomain.net` + pratinjau pemetaan kolom (Domain, TLD, Age, BL, DP).
  2. **`Broken Link Scraper` (`FR-02`):** *Textarea* input URL artikel otoritatif (misal: `forbes.com/...`), filter TLD yang diizinkan, dan tombol **`Run Crawler`**.
  3. **`Manual Input`:** Input daftar domain baris demi baris untuk pengujian cepat (*zero-budget testing*).

### 4.3 Modul 2: `Candidates` (Validasi, AI Audit & Approval)
* **Header Meta Bar:** Menampilkan ringkasan metrik tanpa dekorasi berlebihan: `# Pipeline • 142 Kandidat • 18 Available • Kuota AI Hari Ini: $0.12 / $1.00`.
* **Folder Tabs:** `All (142)` | `Shortlist (18)` | `Approved (6)` | `Flagged (12)`.
* **Toolbar Filter & Bulk Actions:** Filter TLD, rentang skor (`>= 70`), status RDAP (`AVAILABLE`), dan tombol aksi massal (`Check RDAP`, `Run AI Audit`, `Approve Selected`).
* **Candidate Row Card (`border: 1px solid #ededed; border-radius: 8px; background: #fff`):**
  * **Kiri:** Indikator status geometris `15×15px` + Nama domain (`JetBrains Mono`, `13.5px`, tebal) + *Badge* status RDAP (`AVAILABLE` / `REGISTERED`).
  * **Tengah:** Skor total (`Score: 89`) + Topik AI (`Finance`) + Meta ringkas (`Sumber: forbes.com • Umur: 9 thn • 42 Snapshots`).
  * **Kanan:** Tombol aksi kontekstual (`Inspect`, `Approve`, atau `Record Purchase` sesuai peran *Peneliti/Operator*).

### 4.4 Slide-Over Audit & Purchase Drawer (`520px`)
Muncul dari kanan saat baris kandidat diklik:
1. **Rincian Skor Berbobot (`FR-08`):** 5 bilah progres bersih untuk *Backlink (35%)*, *Kebersihan Anti-Spam (25%)*, *Riwayat Wayback (20%)*, *Umur Domain (15%)*, dan *Biaya Akuisisi (5%)*.
2. **Audit AI (`FR-07`):** Kotak `#f2f2f2` berisi label topik, bahasa terdeteksi, *risk flags* (jika ada), alasan penilaian dari Pesat Router, serta informasi model & versi *prompt*.
3. **Alur Persetujuan & Pencatatan Beli (`FR-10`, `FR-11`):**
   * Tombol **`Approve Domain`** (untuk Peneliti).
   * Formulir **`Record Purchase`** (untuk Operator: nama registrar, harga beli USD, tanggal beli, tanggal kedaluwarsa, serta tautan cepat ke registrar).

### 4.5 Modul 3: `Restore` (Wayback Engine, Sandbox Preview & ZIP Export)
Tata letak terbagi dua (*Split-Screen Workspace*):
* **Panel Kontrol Kiri (`340px`, latar `#f2f2f2`):**
  * Pemilih tahun & tanggal *snapshot* dari Wayback CDX API (`FR-06`).
  * Kontrol pembersihan HTML (`FR-12`):
    * `[x]` Hapus Wayback Toolbar & Komentar Arsip
    * `[x]` Hapus Skrip Pelacak & Iklan Lama (GA, FB Pixel, AdSense)
    * `[x]` Ubah Tautan Internal & Aset ke Jalur Relatif
  * Ringkasan hasil *restore* (jumlah halaman HTML, aset CSS/gambar, dan *tracker* yang dihapus).
  * Tombol Aksi:
    * **`Download .ZIP`** (Tombol hitam `#000` — wajib untuk pengujian lokal *zero-budget*, `FR-15`).
    * **`Deploy Site`** (Tombol aksen `#38c6ec` — memilih *adapter* `Cloudflare Pages` gratis atau `AWS S3`, `FR-14`).
* **Panel Preview Kanan (`FR-13`):**
  * Bingkai browser minimalis dengan bilah alamat pratinjau dan **`<iframe sandbox="allow-same-origin">`** untuk memblokir eksekusi skrip lama yang tidak aman.

### 4.6 Modul 4 & 5: `Portfolio` & `Admin Settings`
* **`Portfolio` (`FR-16`):** Tabel domain yang sudah *live* lengkap dengan indikator *uptime* (`UP`/`DOWN`), status SSL, tanggal kedaluwarsa domain (dengan peringatan merah jika `< 30 hari`), dan estimasi biaya bulanan.
* **`Admin` (`FR-08`, `FR-17`, `FR-18`):**
  * Pengaturan bobot skoring (total harus `100%`) dan batas anggaran kredit harian Pesat Router.
  * Tabel *Audit Log* kronologis (Pengguna, Aksi, Objek Domain, Waktu).

---

## 5. Aturan Animasi & Aksesibilitas
* **Entrance Motion:** Hanya dijalankan saat halaman pertama kali dibuka (*initial load*) menggunakan properti independen `translate` dan `opacity` (tidak memakai `transform` agar tidak menimpa posisi *drawer* atau *dropdown*).
* **Reduced Motion:** Wajib menghormati `@media (prefers-reduced-motion: reduce)` dengan menonaktifkan seluruh animasi.
* **Responsivitas Mobile (`< 940px`):** Navigasi kapsul hitam berubah menjadi bilah dengan tombol *hamburger* 2 garis (`34×34px`) yang membuka menu *dropdown* hitam melayang; *split-screen restore* bertumpuk secara vertikal (*stack*).