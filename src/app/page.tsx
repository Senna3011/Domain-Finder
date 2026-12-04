"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Cpu,
  SlidersHorizontal,
  ShieldCheck,
  ArrowRight,
  Layers,
  ExternalLink,
} from "lucide-react";

const LottiePlayer = dynamic(
  () => import("@lottiefiles/react-lottie-player").then((mod) => mod.Player),
  { ssr: false }
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F4F4F4] text-[#141414] font-sans antialiased">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600&family=Poppins:wght@500;600&display=swap');
        :root {
          --bg-canvas: #F4F4F4;
          --surface: #FFFFFF;
          --surface-muted: #E5E7EB;
          --surface-subtle: #F9FAFB;
          --text-primary: #141414;
          --text-tertiary: #242424;
          --text-secondary: #737373;
          --border-hairline: #767676;
          --border-card: #E5E7EB;
          --shadow-card: rgba(36, 36, 36, 0.08) 0px 1px 4px -2px, rgba(36, 36, 36, 0.04) 0px 4px 8px 0px;
          --status-green: #16A34A;
          --status-green-bg: #DCFCE7;
          --accent-focus: #3C81F5;
          --r-tag: 4px;
          --r-control: 8px;
          --r-card: 12px;
          --r-pill: 100px;
          --font-display: "Poppins", -apple-system, BlinkMacSystemFont, sans-serif;
          --font-body: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
          --font-mono: "Geist Mono", ui-monospace, SFMono-Regular, monospace;
        }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body {
          margin: 0;
          background: var(--bg-canvas);
          color: var(--text-primary);
          font-family: var(--font-body);
          font-size: 14.5px;
          line-height: 1.55;
          -webkit-font-smoothing: antialiased;
        }
        .page-frame {
          margin: 14px;
          border: 1px solid var(--text-primary);
          background: var(--bg-canvas);
          position: relative;
          min-height: calc(100vh - 28px);
        }
        .crosshair {
          position: absolute;
          width: 14px;
          height: 14px;
          color: var(--text-primary);
          opacity: 0.65;
          pointer-events: none;
          z-index: 20;
        }
        .crosshair.tl { top: -7px; left: -7px; }
        .crosshair.tr { top: -7px; right: -7px; }
        .crosshair.bl { bottom: -7px; left: -7px; }
        .crosshair.br { bottom: -7px; right: -7px; }
        .topbar {
          height: 64px;
          background: var(--surface);
          border-bottom: 1px solid var(--border-hairline);
          padding: 0 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 30;
        }
        .floating-nav {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 8px 20px;
          background: var(--surface);
          border: 1px solid var(--border-card);
          border-radius: var(--r-pill);
          box-shadow: var(--shadow-card);
          max-width: 820px;
          width: max-content;
        }
        .floating-nav-center {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .floating-nav-link,
        .floating-nav .btn {
          white-space: nowrap;
        }
        .floating-nav-link {
          text-decoration: none;
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 500;
          padding: 8px 16px;
          border-radius: var(--r-control);
          transition: all 0.15s ease;
        }
        .floating-nav-link:hover {
          color: var(--text-primary);
          background: var(--surface-subtle);
        }
        .brand-link {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          color: var(--text-primary);
        }
        .brand-wordmark {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 18px;
          letter-spacing: -0.4px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .brand-sub {
          font-family: var(--font-mono);
          font-size: 10.5px;
          font-weight: 500;
          padding: 2px 6px;
          border-radius: var(--r-tag);
          background: var(--bg-canvas);
          border: 1px solid var(--border-card);
          color: var(--text-secondary);
          letter-spacing: 0.03em;
        }
        .floating-nav-link:hover {
          color: var(--text-primary);
          background: var(--surface-subtle);
        }
        /* Lottie containers */
        .lottie-inline {
          display: inline-block;
          vertical-align: middle;
          opacity: 0.9;
        }
        .lottie-sidebar {
          position: sticky;
          top: 100px;
          align-self: flex-start;
        }
        .btn {
          height: 38px;
          padding: 0 16px;
          border-radius: var(--r-control);
          font-family: var(--font-body);
          font-size: 13.5px;
          font-weight: 500;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          border: 1px solid transparent;
          transition: all 0.15s ease-out;
        }
        .btn-primary {
          background: var(--text-primary);
          color: #FFFFFF;
        }
        .btn-primary:hover { background: #000000; }
        .btn-secondary {
          background: var(--surface);
          color: var(--text-primary);
          border-color: var(--border-hairline);
        }
        .btn-secondary:hover { box-shadow: var(--shadow-card); }
        .container {
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .hero {
          padding: 120px 0 56px;
          border-bottom: 1px solid var(--border-card);
          background: var(--surface);
        }
        .hero-inner {
          max-width: 1120px;
        }
        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 28px;
          padding: 0 12px;
          border-radius: var(--r-pill);
          background: var(--surface-subtle);
          border: 1px solid var(--border-card);
          font-family: var(--font-mono);
          font-size: 11.5px;
          color: var(--text-tertiary);
          margin-bottom: 20px;
        }
        .dot-green {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--status-green);
        }
        .hero h1 {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(32px, 4.5vw, 46px);
          line-height: 1.15;
          letter-spacing: -0.03em;
          margin: 0 0 18px;
          color: var(--text-primary);
        }
        .hero p {
          font-size: 16px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin: 0 0 28px;
          max-width: 640px;
        }
        .hero-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 48px;
        }
        /* Hero asymmetric grid */
        .hero-headline-row {
          display: grid;
          grid-template-columns: 1.45fr 0.85fr;
          gap: 48px;
          align-items: center;
          margin-bottom: 48px;
        }
        .hero-headline-content {
          min-width: 0;
        }
        .hero-headline-visual {
          display: flex;
          justify-content: flex-end;
          align-items: center;
        }
        .hero-headline-visual .lottie-inline {
          width: 360px;
          height: 360px;
          max-width: 100%;
        }
        /* Full-width stat strip below hero */
        .hero-stats-full {
          margin-top: 32px;
          padding-top: 32px;
          border-top: 1px solid var(--border-card);
        }
        .stat-strip {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border: 1px solid var(--border-card);
          border-radius: var(--r-card);
          background: var(--surface-subtle);
        }
        .stat-item {
          padding: 20px 24px;
          border-left: 1px solid var(--border-card);
        }
        .stat-item:first-child { border-left: none; }
        .stat-num {
          font-family: var(--font-mono);
          font-size: 26px;
          font-weight: 600;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          white-space: nowrap;
        }
        .stat-label {
          font-size: 13px;
          color: var(--text-secondary);
          margin-top: 4px;
        }
        @media (max-width: 960px) {
          .hero-headline-row {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .hero-headline-visual {
            order: -1;
            justify-content: center;
          }
          .hero-headline-visual .lottie-inline {
            width: 280px;
            height: 280px;
          }
          .hero-inner {
            max-width: 100%;
          }
        }
        @media (max-width: 640px) {
          .hero-headline-visual .lottie-inline {
            width: 220px;
            height: 220px;
          }
          .stat-strip {
            grid-template-columns: 1fr;
          }
          .stat-item {
            border-left: none;
            border-top: 1px solid var(--border-card);
          }
          .stat-item:first-child { border-top: none; }
        }
          display: grid;
          grid-template-columns: 1fr 220px;
          gap: 40px;
          align-items: start;
        }
        .hero-stats-visual {
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }
        @media (max-width: 960px) {
          .hero-headline-row,
          .hero-stats-row {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .hero-headline-visual,
          .hero-stats-visual {
            order: -1;
            justify-content: center;
          }
          .hero-headline-visual .lottie-inline,
          .hero-stats-visual .lottie-inline {
            width: 200px !important;
            height: 200px !important;
          }
          .hero-inner {
            max-width: 100%;
          }
        }
        @media (max-width: 640px) {
          .hero-headline-visual .lottie-inline,
          .hero-stats-visual .lottie-inline {
            width: 160px !important;
            height: 160px !important;
          }
        }
        .section {
          padding: 64px 0;
          border-bottom: 1px solid var(--border-card);
        }
        .section-head {
          margin-bottom: 36px;
          max-width: 640px;
        }
        .eyebrow {
          font-family: var(--font-mono);
          font-size: 11.5px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-secondary);
          margin-bottom: 8px;
          display: block;
        }
        .section-head h2 {
          font-family: var(--font-display);
          font-size: 26px;
          font-weight: 600;
          letter-spacing: -0.025em;
          line-height: 1.25;
          margin: 0 0 10px;
        }
        .section-head p {
          font-size: 14.5px;
          color: var(--text-secondary);
          margin: 0;
        }
        .grid-4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .module-card {
          background: var(--surface);
          border: 1px solid var(--border-card);
          border-radius: var(--r-card);
          padding: 22px;
          box-shadow: var(--shadow-card);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .step-num {
          font-family: var(--font-mono);
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: var(--r-tag);
          background: var(--surface-muted);
          color: var(--text-primary);
        }
        .route-tag {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-secondary);
        }
        .module-card h3 {
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 8px;
        }
        .module-card p {
          font-size: 13px;
          color: var(--text-secondary);
          margin: 0 0 18px;
          line-height: 1.5;
        }
        .card-link {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 500;
          color: var(--text-primary);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding-top: 12px;
          border-top: 1px solid var(--border-card);
        }
        .card-link:hover { text-decoration: underline; }
        .grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .sample-card {
          background: var(--surface);
          border: 1px solid var(--border-card);
          border-radius: var(--r-card);
          padding: 20px;
          box-shadow: var(--shadow-card);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .sample-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .domain-mono {
          font-family: var(--font-mono);
          font-weight: 600;
          font-size: 14px;
          color: var(--text-primary);
        }
        .badge-avail {
          font-family: var(--font-mono);
          font-size: 10.5px;
          font-weight: 500;
          padding: 2px 7px;
          border-radius: var(--r-tag);
          background: var(--status-green-bg);
          color: var(--status-green);
        }
        .sample-meta {
          font-family: var(--font-mono);
          font-size: 11.5px;
          color: var(--text-secondary);
          background: var(--surface-subtle);
          padding: 8px 10px;
          border-radius: var(--r-control);
          border: 1px solid var(--border-card);
        }
        .value-card {
          background: var(--surface);
          border: 1px solid var(--border-card);
          border-radius: var(--r-card);
          padding: 24px;
        }
        .icon-tile {
          width: 34px;
          height: 34px;
          border-radius: var(--r-control);
          border: 1px solid var(--border-card);
          background: var(--surface-subtle);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }
        .value-card h3 {
          font-family: var(--font-display);
          font-size: 15.5px;
          font-weight: 600;
          margin: 0 0 8px;
        }
        .value-card p {
          font-size: 13.5px;
          color: var(--text-secondary);
          margin: 0;
        }
        .cta-box {
          background: var(--surface);
          border: 1px solid var(--text-primary);
          border-radius: var(--r-card);
          padding: 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
        }
        .cta-box h2 {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 600;
          letter-spacing: -0.02em;
          margin: 0 0 6px;
        }
        .cta-box p {
          font-size: 14px;
          color: var(--text-secondary);
          margin: 0;
        }
        .footer {
          background: var(--surface);
          padding: 48px 0 32px;
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 32px;
          padding-bottom: 32px;
          border-bottom: 1px solid var(--border-card);
        }
        .footer h4 {
          font-family: var(--font-mono);
          font-size: 11.5px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
          margin: 0 0 12px;
        }
        .footer ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .footer a {
          text-decoration: none;
          color: var(--text-tertiary);
          font-size: 13.5px;
        }
        .footer a:hover { color: var(--text-primary); text-decoration: underline; }
        .footer-bottom {
          padding-top: 20px;
          display: flex;
          justify-content: space-between;
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          flex-wrap: wrap;
          gap: 12px;
        }
        @media (max-width: 960px) {
          .grid-4 { grid-template-columns: repeat(2, 1fr); }
          .grid-3, .stat-strip, .footer-grid { grid-template-columns: 1fr; }
          .stat-item { border-left: none; border-top: 1px solid var(--border-card); }
          .stat-item:first-child { border-top: none; }
          .nav-links { display: none; }
          .topbar { padding: 0 18px; }
        }
      `}</style>

      <div className="page-frame">
        {/* Architectural Corner Crosshairs */}
        <span className="crosshair tl"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5v14"/></svg></span>
        <span className="crosshair tr"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5v14"/></svg></span>
        <span className="crosshair bl"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5v14"/></svg></span>
        <span className="crosshair br"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5v14"/></svg></span>

        {/* Floating Pill Nav */}
        <nav className="floating-nav" aria-label="Navigasi Landing">
          <Link href="/" className="brand-link" aria-label="DomainFinder Beranda">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="1" y="1" width="26" height="26" rx="6" fill="#FFFFFF" stroke="#141414" strokeWidth="1.75"/>
              <path d="M5 8V5H8" stroke="#141414" strokeWidth="1.25" strokeLinecap="square"/>
              <path d="M23 20V23H20" stroke="#141414" strokeWidth="1.25" strokeLinecap="square"/>
              <path d="M10 8.5H14.5C17.5376 8.5 20 10.9624 20 14C20 17.0376 17.5376 19.5 14.5 19.5H10" stroke="#141414" strokeWidth="2" strokeLinecap="square"/>
              <path d="M10 8.5V12" stroke="#141414" strokeWidth="2" strokeLinecap="square"/>
              <path d="M10 16V19.5" stroke="#141414" strokeWidth="2" strokeLinecap="square"/>
              <circle cx="14.25" cy="14" r="2" fill="#16A34A"/>
            </svg>
            <span className="brand-wordmark">
              DomainFinder
              <span className="brand-sub">PESAT.AI</span>
            </span>
          </Link>

          <div className="floating-nav-center">
            <a href="#pipeline" className="floating-nav-link">Pipeline</a>
            <a href="#kandidat" className="floating-nav-link">Sampel Audit</a>
            <a href="#keunggulan" className="floating-nav-link">Arsitektur</a>
          </div>

          <Link href="/login" className="btn btn-primary">
            Masuk ke Dashboard
            <ArrowRight width={15} height={15} />
          </Link>
        </nav>

        {/* Hero Section */}
        <section className="hero">
          <div className="container">
            <div className="hero-inner">
              <div className="status-pill">
                <span className="dot-green" />
                <span>domainfinder.pesat.ai · Prototipe Zero-Budget Aktif</span>
              </div>

              {/* Headline + Domain Whois Animation side by side */}
              <div className="hero-headline-row">
                <div className="hero-headline-content">
                  <h1>
                    Satu pintu menemukan dan memulihkan aset domain berotoritas.
                  </h1>
                  <p>
                    <strong>DomainFinder</strong> adalah perkakas intelijen internal ekosistem Pesat untuk menyaring <em>expired domain</em> ber-<em>backlink</em> tinggi, mengaudit riwayat <em>spam</em> via Pesat Router, serta memulihkan situs statis dari Wayback Machine secara otomatis.
                  </p>
                  <div className="hero-actions">
                    <Link href="/login" className="btn btn-primary">
                      <Layers width={16} height={16} />
                      Masuk ke Dashboard Kandidat
                    </Link>
                    <a href="#pipeline" className="btn btn-secondary">
                      Pelajari Alur Sistem
                    </a>
                  </div>
                </div>
                <div className="hero-headline-visual" aria-hidden="true">
                  <LottiePlayer
                    src="/animations/Domain Whois.json"
                    background="transparent"
                    speed={1}
                    loop
                    autoplay
                    className="lottie-inline"
                  />
                </div>
              </div>

              {/* Full-width Stat Strip below hero */}
              <div className="hero-stats-full">
                <div className="stat-strip">
                  <div className="stat-item">
                    <div className="stat-num">&lt; 10 Menit</div>
                    <div className="stat-label">Waktu riset, audit AI, hingga paket situs siap <em>deploy</em></div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-num">$0.00</div>
                    <div className="stat-label">Biaya validasi RDAP, Wayback CDX &amp; ekspor <code>.zip</code> lokal</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-num">~$0.50/bln</div>
                    <div className="stat-label">Target biaya <em>hosting</em> statis per domain di AWS S3</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Pipeline Utama (4 Modules) */}
        <section id="pipeline" className="section">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Alur End-to-End</span>
              <h2>Empat tahap, satu alur kerja terukur.</h2>
              <p>Setiap modul menggantikan pekerjaan riset manual yang tersebar di berbagai alat terpisah menjadi satu jalur terpadu.</p>
            </div>

              <div className="grid-4">
                <article className="module-card">
                  <div>
                    <div className="card-top">
                      <span className="step-num">01</span>
                      <span className="route-tag">/discovery</span>
                    </div>
                    <h3>Discovery Engine</h3>
                    <p>Impor ekspor CSV dari <code>expireddomain.net</code> atau pindai tautan keluar yang mati (<code>NXDOMAIN</code>) dari artikel otoritatif seperti Forbes.</p>
                  </div>
                  <Link href="/login" className="card-link">
                    <span>Jalankan Impor</span>
                    <ArrowRight width={14} height={14} />
                  </Link>
                </article>

                <article className="module-card">
                  <div>
                    <div className="card-top">
                      <span className="step-num">02</span>
                      <span className="route-tag">/ai-audit</span>
                    </div>
                    <h3>AI Quality Gate</h3>
                    <p>Validasi status registrasi gratis via RDAP/DNS dan evaluasi sampel arsip historis menggunakan Pesat Router untuk mendeteksi jejak judi atau <em>spam</em>.</p>
                  </div>
                  <Link href="/login" className="card-link">
                    <span>Lihat Skoring</span>
                    <ArrowRight width={14} height={14} />
                  </Link>
                </article>

                <article className="module-card">
                  <div>
                    <div className="card-top">
                      <span className="step-num">03</span>
                      <span className="route-tag">/restore</span>
                    </div>
                    <h3>Wayback Restore</h3>
                    <p>Unduh <em>snapshot</em> HTTP 200 terbaik, bersihkan <em>toolbar</em> arsip serta skrip pelacak lama, lalu tinjau di dalam <em>sandbox iframe</em> aman.</p>
                  </div>
                  <Link href="/login" className="card-link">
                    <span>Uji Sandbox</span>
                    <ArrowRight width={14} height={14} />
                  </Link>
                </article>

                <article className="module-card">
                  <div>
                    <div className="card-top">
                      <span className="step-num">04</span>
                      <span className="route-tag">/portfolio</span>
                    </div>
                    <h3>Static Deployment</h3>
                    <p>Unduh bundel situs statis dalam format <code>.zip</code> atau publikasikan langsung ke Cloudflare Pages dan AWS S3 lengkap dengan pantauan <em>uptime</em>.</p>
                  </div>
                  <Link href="/login" className="card-link">
                    <span>Pantau Portfolio</span>
                    <ArrowRight width={14} height={14} />
                  </Link>
                </article>
            </div>
          </div>
        </section>

        {/* Section 2: Sampel Kandidat Tervalidasi */}
        <section id="kandidat" className="section">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Dari Antrean Evaluasi</span>
              <h2>Contoh kandidat yang sudah diaudit.</h2>
              <p>Cuplikan hasil penyaringan nyata dari modul Discovery &amp; AI Quality Gate lengkap dengan rincian skor berbobot.</p>
            </div>

            <div className="grid-3">
              <div className="sample-card">
                <div className="sample-head">
                  <span className="domain-mono">finledgerweekly.com</span>
                  <span className="badge-avail">AVAILABLE</span>
                </div>
                <div className="sample-meta">
                  Score: <strong>91/100</strong> · Umur: 8 thn · 142 Backlinks<br />
                  Sumber: <code>forbes.com/sites/investing/...</code>
                </div>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: 0 }}>
                  Konsisten sebagai jurnal edukasi keuangan pribadi (2016–2023) dengan 38 <em>snapshot</em> bersih tanpa riwayat <em>redirect</em>.
                </p>
              </div>

              <div className="sample-card">
                <div className="sample-head">
                  <span className="domain-mono">cloudstacknotes.io</span>
                  <span className="badge-avail">AVAILABLE</span>
                </div>
                <div className="sample-meta">
                  Score: <strong>84/100</strong> · Umur: 6 thn · 89 Backlinks<br />
                  Sumber: <code>expireddomain.net (CSV)</code>
                </div>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: 0 }}>
                  Dokumentasi teknis infrastruktur <em>open-source</em> dengan struktur tautan internal utuh dan siap dipulihkan.
                </p>
              </div>

              <div className="sample-card">
                <div className="sample-head">
                  <span className="domain-mono">greenkitchenlab.org</span>
                  <span className="badge-avail">AVAILABLE</span>
                </div>
                <div className="sample-meta">
                  Score: <strong>68/100</strong> · Umur: 4 thn · 31 Backlinks<br />
                  Sumber: <code>expireddomain.net (CSV)</code>
                </div>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: 0 }}>
                  Arsip blog nutrisi dan resep sehat valid dengan 15 <em>snapshot</em> HTML statis yang ringan dan bersih dari pelacak.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Kenapa DomainFinder */}
        <section id="keunggulan" className="section">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Prinsip Rekayasa</span>
              <h2>Dibangun untuk akurasi, bukan sekadar tampilan.</h2>
              <p>Dirancang khusus agar hemat biaya operasional, transparan secara metrik, dan aman dari jejak digital masa lalu.</p>
            </div>

            <div className="grid-3">
              <div className="value-card">
                <div className="icon-tile"><Cpu width={18} height={18} color="#141414" /></div>
                <h3>Protokol Terbuka &amp; Hemat Biaya</h3>
                <p>Memanfaatkan RDAP publik, DNS-over-HTTPS, dan Wayback CDX API tanpa biaya langganan API pihak ketiga yang mahal.</p>
              </div>

              <div className="value-card">
                <div className="icon-tile"><SlidersHorizontal width={18} height={18} color="#141414" /></div>
                <h3>Skoring Terbobot &amp; Audit Log</h3>
                <p>Bobot penilaian (Backlink 35%, Kebersihan 25%, Arsip 20%, Umur 15%, Biaya 5%) dapat dikalibrasi Admin dengan catatan alasan AI.</p>
              </div>

              <div className="value-card">
                <div className="icon-tile"><ShieldCheck width={18} height={18} color="#141414" /></div>
                <h3>Sanitasi HTML &amp; Sandbox Aman</h3>
                <p>Otomatis membuang kode pelacak pemilik lama (Analytics, Pixel, AdSense) dan mengisolasi pratinjau di dalam <code>iframe sandbox</code>.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="section" style={{ borderBottom: "none" }}>
          <div className="container">
            <div className="cta-box">
              <div>
                <h2>Siap mengevaluasi kandidat domain berikutnya?</h2>
                <p>Unggah daftar domain dari CSV atau jalankan pemindaian tautan mati langsung dari antarmuka kerja.</p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <Link href="/login" className="btn btn-primary">
                  Buka Workbench Aplikasi
                  <ArrowRight width={15} height={15} />
                </Link>
                <a href="https://pesat.app" target="_blank" rel="noopener" className="btn btn-secondary">
                  Kembali ke Pesat Showroom
                  <ExternalLink width={15} height={15} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <div className="brand-wordmark" style={{ marginBottom: "10px" }}>
                  DomainFinder <span className="brand-sub">PESAT.AI</span>
                </div>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", maxWidth: "380px", margin: 0 }}>
                  Sistem intelijen dan pemulihan aset domain bekas berbasis AI dalam ekosistem properti digital Pesat.
                </p>
              </div>
              <div>
                <h4>Modul Aplikasi</h4>
                <ul>
                  <li><Link href="/login">Discovery Engine</Link></li>
                  <li><Link href="/login">Candidates &amp; AI Audit</Link></li>
                  <li><Link href="/login">Wayback Restore</Link></li>
                  <li><Link href="/login">Live Portfolio</Link></li>
                </ul>
              </div>
              <div>
                <h4>Ekosistem Pesat</h4>
                <ul>
                  <li><a href="https://pesat.app" target="_blank" rel="noopener">Pesat Showroom</a></li>
                  <li><a href="https://pesat.app/smart" target="_blank" rel="noopener">Smart Apps</a></li>
                  <li><a href="https://pesat.app/audit" target="_blank" rel="noopener">Audit Gallery</a></li>
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <span>© 2026 Pesat — DomainFinder (domainfinder.pesat.ai)</span>
              <span>Structured Light Architecture · Powered by Pesat Router</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}