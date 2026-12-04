# DESIGN.md — Pesat Domain Finder (`domainfinder.pesat.ai`)

**Versi:** 1.0  
**Referensi Visual:** Kombinasi *Structured Light Architecture* (`calcom.html`) + *Monospace Data & Numeral Strip* (`vapi-ai.html`)  
**Prototipe Referensi:** `domainfinder_ui_preview.html`

---

## 1. Filosofi & Prinsip Desain

Antarmuka **Pesat Domain Finder** dirancang sebagai *enterprise asset & SEO intelligence workbench* — bukan halaman pemasaran (*marketing landing page*). Seluruh keputusan visual berpegang pada 4 prinsip utama:

1. **Structured Light Surface (`Cal.com` Pattern):** Menggunakan kanvas abu-abu hangat terang (`#F4F4F4`) dengan panel kartu putih bersih (`#FFFFFF`), garis batas tegas (`#E5E7EB` & `#767676`), serta bingkai arsitektural dengan penanda sudut *crosshair* (`+`) untuk menjaga struktur data ribuan baris tetap rapi dan nyaman dibaca.
2. **Rationed Saturation (Warna Hanya untuk Status Bermakna):** Antarmuka didominasi oleh skala monokrom (*ink, gray, white*). Warna jenuh (hijau, kuning, merah, biru) **dilarang** dipakai sebagai dekorasi dan hanya muncul untuk menandakan status teknis (`AVAILABLE`, `SHORTLISTED`, `GAMBLING/SPAM`, atau indikator *live*).
3. **Tabular Precision (`Vapi` Data Pattern):** Seluruh nama domain, skor evaluasi, jumlah *backlink*, dan biaya operasional menggunakan tipografi *monospace* (`Geist Mono`) agar angka dan kolom sejajar presisi saat dipindai (*scannable*).
4. **Zero AI-Slop Policy:** Melarang keras penggunaan emoji sebagai ikon UI, gradasi ungu/biru dekoratif, ikon kilau bintang (*sparkles*), maupun kartu ilustrasi 3D generik.

---

## 2. Design Tokens (`:root`)

Salin token CSS berikut ke dalam file *stylesheet* global aplikasi (`globals.css`):

```css
@import url('https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600&family=Poppins:wght@500;600&display=swap');

:root {
  /* 1. Surfaces */
  --bg-canvas: #F4F4F4;           /* Latar utama aplikasi */
  --surface: #FFFFFF;             /* Kartu, tabel, modal, dan topbar */
  --surface-muted: #E5E7EB;       /* Fill badge netral & bar progres kosong */
  --surface-subtle: #F9FAFB;      /* Header tabel & input latar */

  /* 2. Ink / Typography Colors */
  --text-primary: #141414;        /* Judul, nama domain, tombol primer */
  --text-tertiary: #242424;       /* Teks sekunder penekanan sedang */
  --text-secondary: #737373;      /* Label meta, subjudul, keterangan sumber */

  /* 3. Borders & Elevation */
  --border-hairline: #767676;     /* Bingkai utama, divider struktur, tombol outline */
  --border-card: #E5E7EB;         /* Garis batas kartu dan sel tabel */
  --shadow-card: rgba(36, 36, 36, 0.08) 0px 1px 4px -2px, rgba(36, 36, 36, 0.04) 0px 4px 8px 0px;
  --shadow-popover: rgba(19, 19, 22, 0.14) 0px 8px 24px -4px, rgba(34, 42, 53, 0.08) 0px 0px 0px 1px;

  /* 4. Functional Status Colors (Rationed) */
  --status-green: #16A34A;        /* AVAILABLE, LIVE, SSL ACTIVE */
  --status-green-bg: #DCFCE7;
  --status-amber: #D97706;        /* PENDING, PREMIUM, WARNING EXPIRY */
  --status-amber-bg: #FEF3C7;
  --status-red: #DC2626;          /* SPAM FLAGGED, DISQUALIFIED, DOWN */
  --status-red-bg: #FEE2E2;
  --accent-focus: #3C81F5;        /* Focus ring input & status SHORTLISTED */

  /* 5. Tight Radii Scale */
  --r-tag: 4px;                   /* Badge TLD, status RDAP, risk flags */
  --r-control: 8px;               /* Tombol aksi, input pencarian, select */
  --r-card: 12px;                 /* Panel utama, stat strip, drawer */
  --r-pill: 100px;                /* Filter pills, budget indicator */

  /* 6. Font Families */
  --font-display: "Poppins", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, SFMono-Regular, monospace;
}
```

---

## 3. Tipografi & Hierarki Teks

| Peran Teks | Font Family | Ukuran & Weight | Tracking / Line-Height | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Brand & Card Heading** | `Poppins` | `16px–18px` / `600` | `-0.4px` / `1.2` | Wordmark `DomainFinderAI`, judul *Step Card*, dan judul modul. |
| **Body & UI Controls** | `Inter` | `13.5px–14px` / `400–500` | `0` / `1.45` | Label navigasi, deskripsi langkah, tombol, dan teks alasan audit AI. |
| **Domain & Metrics** | `Geist Mono` | `13px–13.5px` / `500–600` | `0` / `1.4` | Nama domain (`finledgerweekly.com`), skor (`91`), metrik BL, dan harga (`$10.44`). |
| **Eyebrow & Table Header** | `Geist Mono` | `11px` / `500` | `+0.05em` (`UPPERCASE`) | Header kolom tabel, label *Stat Strip*, dan *tag* status. |
| **Stat Strip Numerals** | `Geist Mono` | `26px` / `600` | `-0.04em` / `1.1` | Angka ringkasan utama di bagian atas *dashboard*. |

---

## 4. Pustaka & Aturan Ikonografi

* **Pustaka Tunggal:** Gunakan **Lucide Icons** (`lucide:*` via Iconify atau `lucide-react`) dengan ketebalan garis seragam `1.5px`.
* **Ukuran Baku:**
  * `12px–13px`: Ikon di dalam *badge* status atau label statistik kecil.
  * `14px–15px`: Ikon di dalam tombol (`+ Add Domains`, `Batch RDAP Check`) dan tab navigasi.
  * `22px`: Ikon di dalam area *dropzone* unggah CSV.
* **Pemetaan Ikon Resmi per Modul:**
  * **Discovery:** `lucide:search`, `lucide:upload-cloud`, `lucide:radar`
  * **Candidates & Shortlist:** `lucide:layers`, `lucide:star`, `lucide:shield-alert`, `lucide:refresh-cw`
  * **Wayback Restore:** `lucide:archive-restore`, `lucide:download`, `lucide:cloud-upload`
  * **Live Portfolio:** `lucide:globe`, `lucide:server`, `lucide:check-circle-2`
  * **Frame & Drawer:** `lucide:plus` (untuk *crosshair* sudut), `lucide:x` (tutup *drawer*)

---

## 5. Komponen Utama & Spesifikasi Layout

### 5.1 Architectural App Frame & Topbar
* **Outer Frame (`.app-frame`):** Margin `14px` dari tepi *viewport* dengan garis batas `1px solid #141414` dan ikon `lucide:plus` (`14×14px`, opasitas `0.65`) di keempat sudut luar.
* **Sticky Topbar (`.topbar`):** Tinggi `60px`, latar `#FFFFFF`, batas bawah `1px solid #767676`.
  * **Kiri:** Kotak monogram `26×26px` (`border: 1.5px solid #141414; border-radius: 6px`) + Wordmark `DomainFinder` dengan superskrip `AI` berlatar hitam.
  * **Tengah:** Tab navigasi modul (`Discovery`, `Candidates`, `Wayback Restore`, `Live Portfolio`) dengan *pill* penghitung jumlah item.
  * **Kanan:** Indikator kuota harian Pesat Router (`AI Budget: $0.14 / $1.00` dengan titik hijau `#16A34A`) + tombol primer hitam `+ Add Domains`.

### 5.2 5-Column Stat Numeral Strip (`.stat-strip`)
* Kartu horizontal penuh (`border-radius: 12px`, `border: 1px solid #E5E7EB`) di bagian atas area kerja yang dibagi menjadi 5 kolom sama lebar dengan pemisah vertikal *hairline* (`1px solid #E5E7EB`).
* Menampilkan metrik *real-time*: **Discovered**, **Available (RDAP)**, **Shortlisted**, **Restored & Live**, dan **Est. Hosting / Mo**.

### 5.3 Candidates Data Table & Filter Pills
* **Toolbar:** Deretan *filter pills* (`border-radius: 100px`) di sisi kiri (`All Candidates`, `Shortlist >= 75`, `Flagged / Spam`) dan kolom pencarian `Geist Mono` (`width: 240px`) serta tombol `Batch RDAP Check` di sisi kanan.
* **Tabel Kandidat:**
  * Header berlatar `#F9FAFB` dengan teks `Geist Mono 11px UPPERCASE`.
  * Baris domain yang terkena *flag* berat (`GAMBLING`, `MALWARE`, `ADULT`) otomatis dicoret (`text-decoration: line-through`), mendapat skor `0` merah, dan tombol aksinya dinonaktifkan (`disabled`).

### 5.4 Numbered Step Cards (`Discovery` View)
* Tata letak 3 kolom sejajar (`gap: 16px`). Setiap kartu memiliki lencana nomor `01`, `02`, `03` (`30×30px`, latar `#E5E7EB`, radius `8px`), judul `Poppins 16px`, deskripsi singkat, area input (*dropzone* CSV atau *textarea* URL), dan tombol aksi penuh di bagian bawah.

### 5.5 Split-Screen Restore & Sandboxed Browser Frame
* Grid 2 kolom (`350px` panel kontrol kiri + `1fr` bingkai pratinjau kanan).
* **Bingkai Pratinjau:** Menyerupai jendela peramban minimalis dengan 3 titik abu-abu, bilah URL `sandbox://preview/{domain}/index.html`, dan `<iframe sandbox="allow-same-origin">` untuk mencegah eksekusi skrip berbahaya dari situs lama.

### 5.6 Slide-Over Audit & Purchase Drawer (`480px`)
* Panel geser dari sisi kanan (`border: 1px solid #141414; border-radius: 12px; shadow-popover`) yang memuat:
  1. Rincian skor berbobot 5 faktor (`35% / 25% / 20% / 15% / 5%`).
  2. Kotak alasan evaluasi AI dari Pesat Router beserta versi *prompt*.
  3. Formulir pencatatan pembelian manual oleh Operator (Registrar & Harga Beli USD).
  4. Footer tetap dengan tombol `Reject`, `Preview Wayback`, dan `Approve & Restore`.

---

## 6. Responsivitas & Aksesibilitas
* **Breakpoint Tablet/Mobile (`< 960px`):** *Stat Strip* berubah menjadi grid 2 kolom; *Numbered Step Cards* dan *Split-Screen Restore* bertumpuk menjadi 1 kolom vertikal; navigasi atas mendukung *horizontal scroll*.
* **Motion & Reduced Motion:** Transisi interaksi tombol dan *drawer* menggunakan kurva cepat `0.15s–0.25s ease-out`. Wajib menonaktifkan animasi apabila pengguna mengaktifkan `@media (prefers-reduced-motion: reduce)`.