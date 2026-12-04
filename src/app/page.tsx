"use client";

import { useState } from "react";
import {
  Link as LinkIcon,
  RefreshCw,
  ShieldAlert,
  Search,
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
}

const MOCK_DOMAINS: DomainRow[] = [
  {
    id: "1",
    domain_name: "finledgerweekly.com",
    total_score: 89,
    pipeline_stage: "DISCOVERED",
    availability_status: "AVAILABLE",
    source_type: "csv",
    domain_age_years: 9,
    snapshots_count: 42,
    referring_domains: 128,
    clean_score: 94,
    risk_flags: [],
    ai_topic: "Finance",
  },
  {
    id: "2",
    domain_name: "techstartup.io",
    total_score: 72,
    pipeline_stage: "SHORTLISTED",
    availability_status: "AVAILABLE",
    purchase_price_usd: 12,
    source_type: "csv",
    domain_age_years: 4,
    snapshots_count: 18,
    referring_domains: 56,
    clean_score: 88,
    risk_flags: [],
    ai_topic: "Technology",
  },
  {
    id: "3",
    domain_name: "healthhub.org",
    total_score: 91,
    pipeline_stage: "APPROVED",
    availability_status: "AVAILABLE",
    source_type: "manual",
    domain_age_years: 12,
    snapshots_count: 67,
    referring_domains: 203,
    clean_score: 91,
    risk_flags: [],
    ai_topic: "Health",
  },
  {
    id: "4",
    domain_name: "casinonight.net",
    total_score: 0,
    pipeline_stage: "FLAGGED",
    availability_status: "FLAGGED",
    source_type: "csv",
    domain_age_years: 6,
    snapshots_count: 24,
    referring_domains: 89,
    clean_score: 12,
    risk_flags: ["GAMBLING"],
    ai_topic: "Gambling",
  },
  {
    id: "5",
    domain_name: "traveldeals.co",
    total_score: 78,
    pipeline_stage: "PURCHASED",
    availability_status: "PURCHASED",
    purchase_price_usd: 10,
    source_type: "csv",
    domain_age_years: 5,
    snapshots_count: 31,
    referring_domains: 71,
    clean_score: 85,
    risk_flags: [],
    ai_topic: "Travel",
  },
  {
    id: "6",
    domain_name: "cryptobuzz.ai",
    total_score: 83,
    pipeline_stage: "SHORTLISTED",
    availability_status: "AVAILABLE",
    source_type: "scraper",
    domain_age_years: 3,
    snapshots_count: 15,
    referring_domains: 44,
    clean_score: 79,
    risk_flags: [],
    ai_topic: "Crypto",
  },
  {
    id: "7",
    domain_name: "gourmetrecipes.me",
    total_score: 55,
    pipeline_stage: "DISCOVERED",
    availability_status: "AVAILABLE",
    source_type: "csv",
    domain_age_years: 2,
    snapshots_count: 8,
    referring_domains: 12,
    clean_score: 66,
    risk_flags: [],
    ai_topic: "Food",
  },
  {
    id: "8",
    domain_name: "startuplab.dev",
    total_score: 87,
    pipeline_stage: "APPROVED",
    availability_status: "AVAILABLE",
    source_type: "manual",
    domain_age_years: 7,
    snapshots_count: 39,
    referring_domains: 95,
    clean_score: 82,
    risk_flags: [],
    ai_topic: "Technology",
  },
  {
    id: "9",
    domain_name: "fitnesspro.app",
    total_score: 71,
    pipeline_stage: "SHORTLISTED",
    availability_status: "AVAILABLE",
    source_type: "csv",
    domain_age_years: 4,
    snapshots_count: 22,
    referring_domains: 38,
    clean_score: 74,
    risk_flags: [],
    ai_topic: "Fitness",
  },
];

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

export default function Dashboard() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDomains = MOCK_DOMAINS.filter((d) => {
    if (searchQuery && !d.domain_name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (activeFilter === "shortlist") return d.total_score >= 75 && !d.risk_flags?.length;
    if (activeFilter === "flagged") return d.risk_flags && d.risk_flags.length > 0;
    return true;
  });

  const stats = {
    discovered: MOCK_DOMAINS.length,
    available: MOCK_DOMAINS.filter((d) => d.availability_status === "AVAILABLE").length,
    shortlisted: MOCK_DOMAINS.filter((d) => d.pipeline_stage === "SHORTLISTED").length,
    restored: MOCK_DOMAINS.filter((d) => d.pipeline_stage === "PURCHASED").length,
    hosting: "$45.00",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
            Candidates
          </h1>
          <p className="text-[13px] text-[#737373] mt-1">
            Validasi, AI Audit & Approval kandidat domain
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
        {filteredDomains.length === 0 ? (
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
                    {domain.ai_topic} · {domain.domain_age_years}thn · {domain.snapshots_count} snapshots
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