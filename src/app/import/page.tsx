"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { UploadCloud, ArrowLeft } from "lucide-react";

export default function ImportPage() {
  const [csv, setCsv] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/v1/domains/import-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv }),
      });
      const data = await res.json();

      if (res.ok) {
        setResult({
          success: true,
          message: `Berhasil mengimpor ${data.imported} domain (${data.duplicates} duplikat dilewati)`,
        });
        setCsv("");
        setTimeout(() => router.push("/app/candidates"), 1500);
      } else {
        setResult({ success: false, message: data.error ?? "Gagal mengimpor" });
      }
    } catch {
      setResult({ success: false, message: "Terjadi kesalahan jaringan" });
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setCsv(String(event.target?.result ?? ""));
    };
    reader.readAsText(file);
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
            Import Domains
          </h1>
          <p className="text-[13px] text-[#737373] mt-1">
            Unggah file CSV atau tempel daftar domain untuk diproses
          </p>
        </div>
        <Link
          href="/app/candidates"
          className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#737373] hover:bg-[#f2f2f2] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          Kembali
        </Link>
      </div>

      {/* Step Card */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-6 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
        {/* Step Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-[30px] h-[30px] rounded-[8px] bg-[#E5E7EB] flex items-center justify-center">
            <span className="text-[13px] font-mono font-semibold text-[#141414]">01</span>
          </div>
          <div>
            <h2 className="font-display font-semibold text-[16px] text-[#141414] tracking-[-0.008em]">
              Upload CSV
            </h2>
            <p className="text-[12px] text-[#737373]">
              Kolom yang dibutuhkan: domain
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Dropzone */}
          <div
            className="border-2 border-dashed border-[#E5E7EB] rounded-[8px] p-8 text-center hover:border-[#767676] transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (event) => setCsv(String(event.target?.result ?? ""));
              reader.readAsText(file);
            }}
          >
            <UploadCloud className="w-[22px] h-[22px] text-[#737373] mx-auto mb-2" strokeWidth={1.5} />
            <p className="text-[13px] text-[#141414] font-medium">
              Klik atau seret file CSV ke sini
            </p>
            <p className="text-[11px] text-[#737373] mt-1">
              Format: .csv (satu domain per baris)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#E5E7EB]" />
            <span className="text-[11px] font-mono text-[#737373] uppercase">atau</span>
            <div className="flex-1 h-px bg-[#E5E7EB]" />
          </div>

          {/* Textarea */}
          <div>
            <label className="block text-[12px] font-medium text-[#737373] mb-2">
              Tempel CSV di sini
            </label>
            <textarea
              className="w-full h-48 px-4 py-3 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-mono text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5] resize-none"
              placeholder={"domain\ncontoh1.com\ncontoh2.net"}
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
            />
            <p className="text-[11px] text-[#737373] mt-1 font-mono">
              Contoh: domain,source_type&#10;contoh1.com,csv&#10;contoh2.net,csv
            </p>
          </div>

          {/* Result */}
          {result && (
            <div
              className={`px-4 py-3 rounded-[8px] text-[13px] ${
                result.success
                  ? "bg-[#DCFCE7] border border-[#16A34A]/20 text-[#16A34A]"
                  : "bg-[#FEE2E2] border border-[#DC2626]/20 text-[#DC2626]"
              }`}
            >
              {result.message}
            </div>
          )}

          {/* Submit */}
          <button
            className="w-full py-3 rounded-[8px] bg-[#141414] text-white text-[13px] font-medium hover:bg-[#2e2e2e] transition-colors disabled:opacity-50"
            type="submit"
            disabled={loading || !csv.trim()}
          >
            {loading ? "Mengimpor..." : "Impor Domain"}
          </button>
        </form>
      </div>
    </div>
  );
}