"use client";

import { useState, useEffect } from "react";
import {
  Link as LinkIcon,
  RefreshCw,
  ShieldAlert,
  Search,
  Loader2,
} from "lucide-react";

interface DomainRow {
  id: string;
  domain_name: string;
  total_score: number;
  pipeline_stage: string;
  availability_status: string;
  purchase_price_usd?: number;
  source_type?: string;
  domain_age_years?: number;
  snapshots_count?: number;
  referring_domains?: number;
  clean_score?: number;
  risk_flags?: string[];
  ai_topic?: string;
  ai_assessments?: {
    risk_flags?: string[];
    clean_score?: number;
  };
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

interface Stats {
  discovered: number;
  available: number;
  shortlisted: number;
  restored: number;
  hosting: string;
}

const FILTER_PILLS = [
  { key: "all", label: "All Candidates" },
  { key: "shortlist", label: "Shortlist >= 75" },
  { key: "flagged", label: "Flagged / Spam" },
];

function StatusDot({ status }: { status: string }) {
  const variants: Record<string, string> = {
    AVAILABLE: "#16A34A",
    PURCHASED: "#141414",
    FLAGGED: "#DC2626",
    UNKNOWN: "#D97706",
  };
  return (
    <span
      className="inline-block w-[15px] h-[15px] rounded-full border border-white/60"
      style={{ backgroundColor: variants[status] || variants.UNKNOWN }}
    />
  );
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

export default function CandidatesPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [domains, setDomains] = useState<DomainRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    discovered: 0,
    available: 0,
    shortlisted: 0,
    restored: 0,
    hosting: "$45.00",
  });

  useEffect(() => {
    async function fetchDomains() {
      setLoading(true);
      try {
        const res = await fetch("/api/v1/domains?limit=100");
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

  const filteredDomains = domains.filter((d) => {
    if (searchQuery && !d.domain_name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (activeFilter === "shortlist") return d.total_score >= 75 && !d.risk_flags?.length;
    if (activeFilter === "flagged") return d.risk_flags && d.risk_flags.length > 0;
    return true;
  });

  useEffect(() => {
    setStats({
      discovered: domains.length,
      available: domains.filter((d) => d.availability_status === "AVAILABLE").length,
      shortlisted: domains.filter((d) => d.pipeline_stage === "SHORTLISTED").length,
      restored: domains.filter((d) => d.pipeline_stage === "PURCHASED").length,
      hosting: "$45.00",
    });
  }, [domains]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
            Kandidat Domain
          </h1>
          <p className="text-[13px] text-[#737373] mt-1">
            Validasi, AI Audit &amp; Approval kandidat domain
          </p>
        </div>
      </div>

      {/* 5-Column Stat Numeral Strip */}
      <div className="grid grid-cols-5 border border-[#E5E7EB] rounded-[12px] bg-white shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08),0_4px_8px_0px_rgba(36,36,36,0.04)]">
        <div className="p-4 border-r border-[#E5E7EB]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Discovered</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em] leading-[1.1]">{stats.discovered}</div>
        </div>
        <div className="p-4 border-r border-[#E5E7EB]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Available (RDAP)</div>
          <div className="text-[26px] font-mono font-semibold text-[#16A34A] tracking-[-0.04em] leading-[1.1]">{stats.available}</div>
        </div>
        <div className="p-4 border-r border-[#E5E7EB]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Shortlisted</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em] leading-[1.1]">{stats.shortlisted}</div>
        </div>
        <div className="p-4 border-r border-[#E5E7EB]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Restored &amp; Live</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em] leading-[1.1]">{stats.restored}</div>
        </div>
        <div className="p-4">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Est. Hosting / Mo</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em] leading-[1.1]">{stats.hosting}</div>
        </div>
      </div>

      {/* Toolbar: Filter Pills + Search + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Filter Pills */}
        <div className="flex gap-2">
          {FILTER_PILLS.map((pill) => {
            const isActive = activeFilter === pill.key;
            return (
              <button
                key={pill.key}
                onClick={() => setActiveFilter(pill.key)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[12.5px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#141414] text-white"
                    : "border border-[#E5E7EB] text-[#737373] hover:bg-[#f2f2f2]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1" />

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#737373]" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Cari domain..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-[240px] pl-9 pr-3 py-1.5 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-mono text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#141414] hover:bg-[#f2f2f2] transition-colors">
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
            Batch RDAP Check
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium hover:bg-[#2e2e2e] transition-colors">
            <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />
            Run AI Audit
          </button>
        </div>
      </div>

      {/* Candidate Row Cards */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#3C81F5] animate-spin" strokeWidth={2} />
          </div>
        ) : filteredDomains.length === 0 ? (
          <div className="text-center py-20 text-[#737373]">
            Tidak ada domain ditemukan untuk filter ini.
          </div>
        ) : (
          filteredDomains.map((domain) => {
            const isFlagged = domain.risk_flags && domain.risk_flags.length > 0;
            return (
              <div
                key={domain.id}
                className={`flex items-center justify-between border border-[#E5E7EB] rounded-[8px] bg-white p-4 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)] hover:shadow-[0_4px_8px_0px_rgba(36,36,36,0.04)] transition-shadow cursor-pointer ${
                  isFlagged ? "opacity-60" : ""
                }`}
              >
                {/* Kiri: Status + Nama Domain */}
                <div className="flex items-center gap-3">
                  <StatusDot status={domain.availability_status} />
                  <div>
                    <div
                      className={`font-mono text-[13.5px] font-semibold text-[#141414] ${
                        isFlagged ? "line-through" : ""
                      }`}
                    >
                      {domain.domain_name}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <StatusBadge status={domain.availability_status} />
                      {domain.purchase_price_usd !== undefined && (
                        <span className="text-[10px] font-mono text-[#737373]">
                          ${domain.purchase_price_usd}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tengah: Skor + Meta */}
                <div className="flex-1 flex items-center gap-4 px-4">
                  <div className="flex flex-col items-center gap-1 w-[80px]">
                    <div className="text-[10px] font-mono text-[#737373]">SCORE</div>
                    <div
                      className={`text-[18px] font-mono font-semibold ${
                        isFlagged ? "text-[#DC2626]" : "text-[#141414]"
                      }`}
                    >
                      {domain.total_score}
                    </div>
                    <div className="w-full bg-[#E5E7EB] h-[6px] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#38c6ec] rounded-full"
                        style={{ width: `${domain.total_score}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-[13px] font-mono text-[#737373] hidden md:block">
                    {domain.ai_topic} &middot; {domain.domain_age_years}thn &middot; {domain.snapshots_count} snapshots
                  </div>
                  <div className="flex-1" />
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 text-[#737373] hover:text-[#141414] transition-colors" title="Inspect">
                      <LinkIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    {isFlagged ? (
                      <button
                        className="px-2.5 py-1 rounded-[4px] text-[10px] font-medium text-[#DC2626] bg-[#FEE2E2] border border-[#DC2626]/20"
                        disabled
                      >
                        Disqualified
                      </button>
                    ) : domain.pipeline_stage === "APPROVED" ? (
                      <button className="px-2.5 py-1 rounded-[4px] text-[10px] font-medium text-[#16A34A] bg-[#DCFCE7] border border-[#16A34A]/20">
                        Approved
                      </button>
                    ) : (
                      <button className="px-3 py-1 rounded-[8px] bg-[#141414] text-white text-[12px] font-medium hover:bg-[#2e2e2e] transition-colors">
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}