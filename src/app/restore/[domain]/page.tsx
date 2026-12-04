"use client";

import { useState, useEffect } from "react";
import { ArchiveRestore, Download, CloudUpload, Globe } from "lucide-react";
import RestoreDrawer from "@/components/drawer/restore-drawer";

interface Snapshot {
  timestamp: string;
  original: string;
  statuscode: string;
}

export default function RestorePage({
  searchParams,
}: {
  searchParams: { domain?: string };
}) {
  const domain = searchParams.domain ?? "";
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<Snapshot | null>(null);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!domain) return;
    let mounted = true;
    const fetchSnapshots = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/v1/snapshots?domain=${domain}&limit=50&collapse=timestamp:6`
        );
        const data = await res.json();
        if (mounted) {
          setSnapshots(data.snapshots || []);
          setLoading(false);
        }
      } catch {
        if (mounted) setLoading(false);
      }
    };
    fetchSnapshots();
    return () => { mounted = false; };
  }, [domain]);

  const handlePreview = () => {
    if (!selectedSnapshot) return;
    const url = `/api/v1/preview?domain=${domain}&snapshotId=${selectedSnapshot.timestamp}`;
    setPreviewUrl(url);
    setShowPreview(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
            Wayback Restore
          </h1>
          <p className="text-[13px] text-[#737373] mt-1">
            {domain ? `Restore snapshot untuk ${domain}` : "Pilih domain untuk direstorasi"}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-[#737373]">Memuat snapshot...</div>
      ) : snapshots.length === 0 ? (
        <div className="text-center py-20">
          <ArchiveRestore className="w-10 h-10 text-[#737373] mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-[#737373]">Tidak ada snapshot Wayback ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-4">
          {/* Left Panel: Snapshot List */}
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 space-y-2 max-h-[600px] overflow-y-auto">
            <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider mb-2">
              Snapshots ({snapshots.length})
            </div>
            {snapshots.map((snap) => {
              const isSelected = selectedSnapshot?.timestamp === snap.timestamp;
              return (
                <button
                  key={snap.timestamp}
                  onClick={() => setSelectedSnapshot(snap)}
                  className={`w-full text-left p-3 rounded-[8px] border transition-colors ${
                    isSelected
                      ? "border-[#141414] bg-[#F9FAFB]"
                      : "border-[#E5E7EB] hover:border-[#767676]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-mono text-[#737373]">{snap.timestamp}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[4px] bg-[#DCFCE7] text-[#16A34A]">
                      {snap.statuscode}
                    </span>
                  </div>
                  <div className="text-[12px] font-mono text-[#141414] truncate">{snap.original}</div>
                </button>
              );
            })}
          </div>

          {/* Right Panel: Browser Frame Preview */}
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
            {/* Browser Chrome */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#E5E7EB] bg-[#F9FAFB]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#E5E7EB]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#E5E7EB]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#E5E7EB]" />
              </div>
              <div className="flex-1 flex items-center gap-2 px-3 py-1 rounded-[4px] bg-white border border-[#E5E7EB]">
                <Globe className="w-3 h-3 text-[#737373]" strokeWidth={1.5} />
                <span className="text-[11px] font-mono text-[#737373]">
                  {selectedSnapshot ? `sandbox://preview/${domain}/index.html` : "Pilih snapshot untuk preview"}
                </span>
              </div>
            </div>

            {/* Preview Area */}
            <div className="h-[500px] flex items-center justify-center bg-[#F4F4F4]">
              {showPreview && previewUrl ? (
                <iframe
                  src={previewUrl}
                  className="w-full h-full"
                  title="Preview"
                  sandbox="allow-same-origin"
                />
              ) : (
                <div className="text-center">
                  <ArchiveRestore className="w-12 h-12 text-[#737373] mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-[13px] text-[#737373]">
                    {selectedSnapshot
                      ? "Klik Preview untuk melihat snapshot"
                      : "Pilih snapshot dari daftar di kiri"}
                  </p>
                </div>
              )}
            </div>

            {/* Action Bar */}
            {selectedSnapshot && (
              <div className="flex items-center gap-2 px-4 py-3 border-t border-[#E5E7EB] bg-white">
                <button
                  onClick={handlePreview}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium hover:bg-[#2e2e2e] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Preview
                </button>
                <button
                  onClick={() => setOpenDrawer(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#141414] hover:bg-[#f2f2f2] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Export ZIP
                </button>
                <button
                  onClick={() => setOpenDrawer(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#141414] hover:bg-[#f2f2f2] transition-colors"
                >
                  <CloudUpload className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Deploy
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {openDrawer && (
        <RestoreDrawer
          domain={{
            id: "restore",
            domain_name: domain,
            total_score: 0,
            pipeline_stage: "RESTORE",
            availability_status: "AVAILABLE",
          }}
          onClose={() => setOpenDrawer(false)}
          onApprove={() => setOpenDrawer(false)}
          onPurchase={() => setOpenDrawer(false)}
        />
      )}
    </div>
  );
}