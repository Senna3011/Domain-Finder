"use client";

import { useState, useEffect } from "react";

export default function CostsPage() {
  const [costs, setCosts] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/costs")
      .then((res) => res.json())
      .then((data) => {
        setCosts(data.costs);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20 text-[#737373]">Memuat...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
          Biaya & Monitoring
        </h1>
        <p className="text-[13px] text-[#737373] mt-1">
          Ringkasan biaya operasional platform
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider mb-1">AI Assessments</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em]">
            {String(costs?.aiAssessments ?? 0)}
          </div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider mb-1">Purchases</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em]">
            {String(costs?.purchases ?? 0)}
          </div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider mb-1">Deployments</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em]">
            {String(costs?.deployments ?? 0)}
          </div>
        </div>
        <div className="bg-white border border-[#DC2626]/20 rounded-[12px] p-4 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
          <div className="text-[11px] font-mono font-medium text-[#DC2626] uppercase tracking-wider mb-1">Total</div>
          <div className="text-[26px] font-mono font-semibold text-[#DC2626] tracking-[-0.04em]">
            {String(costs?.total ?? 0)}
          </div>
        </div>
      </div>
    </div>
  );
}