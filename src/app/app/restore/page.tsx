"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ArchiveRestore, Search, Loader2, ArrowRight } from "lucide-react";

interface DomainRow {
  id: string;
  domain_name: string;
  total_score: number;
  pipeline_stage: string;
  availability_status: string;
  source_type?: string;
}

interface DomainsResponse {
  data: DomainRow[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, { bg: string; fg: string }> = {
    AVAILABLE: { bg: "#DCFCE7", fg: "#16A34A" },
    PURCHASED: { bg: "#F4F4F4", fg: "#141414" },
    FLAGGED: { bg: "#FEE2E2", fg: "#DC2626" },
    UNKNOWN: { bg: "#FEF3C7", fg: "#D97706" },
  };
  const v = variants[status] || variants.UNKNOWN;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[10px] font-mono font-medium uppercase tracking-tight"
      style={{ backgroundColor: v.bg, color: v.fg }}
    >
      {status}
    </span>
  );
}

export default function RestorePage() {
  const [domains, setDomains] = useState<DomainRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<string>("");

  useEffect(() => {
    async function fetchDomains() {
      setLoading(true);
      try {
        const res = await fetch("/api/v1/domains?limit=200");
        const json: DomainsResponse = await res.json();
        if (res.ok && json.data) {
          setDomains(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch domains:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDomains();
  }, []);

  const filteredDomains = domains.filter((d) =>
    d.domain_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
            Wayback Restore
          </h1>
          <p className="text-[13px] text-[#737373] mt-1">
            Pilih domain untuk melihat dan memulihkan snapshot dari Wayback Machine
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Cari domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-mono text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5]"
            />
          </div>
          <div className="text-[13px] text-[#737373]">
            {domains.length} domain total &middot; {filteredDomains.length} ditampilkan
          </div>
        </div>
      </div>

      {/* Domain List */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#3C81F5] animate-spin" strokeWidth={2} />
          </div>
        ) : filteredDomains.length === 0 ? (
          <div className="text-center py-20 text-[#737373]">
            <ArchiveRestore className="w-10 h-10 text-[#737373] mx-auto mb-3" strokeWidth={1.5} />
            <p>Tidak ada domain ditemukan</p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {filteredDomains.map((domain) => (
              <Link
                key={domain.id}
                href={`/restore/${domain.domain_name}`}
                className="flex items-center justify-between p-4 hover:bg-[#F9FAFB] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-[8px] bg-[#F4F4F4] flex items-center justify-center">
                    <ArchiveRestore className="w-5 h-5 text-[#141414]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="font-mono text-[14px] font-semibold text-[#141414]">
                      {domain.domain_name}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge status={domain.availability_status} />
                      <span className="text-[11px] font-mono text-[#737373] uppercase">
                        {domain.source_type?.toUpperCase() ?? "CSV"}
                      </span>
                      <span className="text-[11px] font-mono text-[#737373]">
                        Score: {domain.total_score}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[#737373]">
                  <span className="text-[12px] font-mono">Buka Restore</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[12px] p-6">
        <h3 className="font-display font-semibold text-[15px] text-[#141414] mb-3">
          Cara Kerja Restore
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px] text-[#737373]">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">1</div>
            <div>
              <p className="font-medium text-[#141414] mb-1">Pilih Domain</p>
              <p>Klik domain dari daftar untuk membuka halaman restore</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">2</div>
            <div>
              <p className="font-medium text-[#141414] mb-1">Pilih Snapshot</p>
              <p>Pilih snapshot HTTP 200 terbaik dari daftar Wayback CDX</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">3</div>
            <div>
              <p className="font-medium text-[#141414] mb-1">Preview &amp; Deploy</p>
              <p>Tinjau di sandbox iframe, ekspor ZIP, atau deploy ke CF Pages/S3</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}