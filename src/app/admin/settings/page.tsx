"use client";

import { useState, useEffect } from "react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        setSettings(data.data);
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
  };

  if (loading) return <div className="text-center py-20 text-[#737373]">Memuat...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
          Admin Settings
        </h1>
        <p className="text-[13px] text-[#737373] mt-1">
          Konfigurasi sistem dan batasan operasional
        </p>
      </div>
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-6 space-y-4 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
        <div>
          <label className="block text-[12px] font-medium text-[#737373] mb-1.5">
            Daily AI Budget (USD)
          </label>
          <input
            type="number"
            className="w-full px-3 py-2.5 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#3C81F5]"
            value={String(settings?.daily_ai_budget_usd ?? "")}
            onChange={(e) =>
              setSettings({ ...settings, daily_ai_budget_usd: e.target.value })
            }
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#737373] mb-1.5">
            Shortlist Threshold
          </label>
          <input
            type="number"
            className="w-full px-3 py-2.5 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#3C81F5]"
            value={String(settings?.shortlist_threshold ?? "")}
            onChange={(e) =>
              setSettings({
                ...settings,
                shortlist_threshold: e.target.value,
              })
            }
          />
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-2.5 rounded-[8px] bg-[#141414] text-white text-[13px] font-medium hover:bg-[#2e2e2e] transition-colors disabled:opacity-50"
        >
          Simpan
        </button>
      </div>
    </div>
  );
}