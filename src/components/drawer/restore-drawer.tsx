"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface DomainData {
  id: string;
  domain_name: string;
  total_score: number;
  pipeline_stage: string;
  availability_status: string;
  purchase_price_usd?: number;
}

interface ScoreBarProps {
  label: string;
  weight: string;
  value: number;
}

function ScoreBar({ label, weight, value }: ScoreBarProps) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-[#141414]">{label}</span>
          <span className="text-[10px] font-mono text-[#737373]">({weight})</span>
        </div>
        <span className="text-[12px] font-mono font-semibold text-[#141414]">{value}</span>
      </div>
      <div className="w-full bg-[#E5E7EB] h-[6px] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#38c6ec] rounded-full transition-all duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

interface RestoreDrawerProps {
  domain: DomainData;
  onClose: () => void;
  onApprove: () => void;
  onPurchase: (price: number) => void;
}

export default function RestoreDrawer({
  domain,
  onClose,
  onApprove,
  onPurchase,
}: RestoreDrawerProps) {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [purchasePrice, setPurchasePrice] = useState(String(domain.purchase_price_usd ?? ""));
  const [registrar, setRegistrar] = useState("");

  const score = domain.total_score;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-end p-4 bg-black/20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[480px] bg-white border border-[#141414] rounded-[12px] shadow-[0_8px_24px_-4px_rgba(19,19,22,0.14),0_0px_0px_1px_rgba(34,42,53,0.08)] max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
          <div>
            <h2 className="font-mono text-[14px] font-semibold text-[#141414]">
              {domain.domain_name}
            </h2>
            <p className="text-[11px] text-[#737373] mt-0.5">Audit & Purchase</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#f2f2f2] rounded-[6px] transition-colors"
          >
            <X className="w-4 h-4 text-[#737373]" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Score Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">
                Score Breakdown
              </h3>
              <div className="flex items-baseline gap-1">
                <span className="text-[24px] font-mono font-semibold text-[#141414] tracking-[-0.04em]">
                  {score}
                </span>
                <span className="text-[11px] font-mono text-[#737373]">/ 100</span>
              </div>
            </div>
            <ScoreBar label="Backlink" weight="35%" value={Math.floor(score * 0.9)} />
            <ScoreBar label="Kebersihan" weight="25%" value={Math.floor(score * 0.85)} />
            <ScoreBar label="Wayback" weight="20%" value={Math.floor(score * 0.8)} />
            <ScoreBar label="Umur" weight="15%" value={Math.floor(score * 0.75)} />
            <ScoreBar label="Biaya" weight="5%" value={Math.floor(score * 0.7)} />
          </div>

          {/* AI Assessment */}
          <div className="pt-4 border-t border-[#E5E7EB]">
            <h3 className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider mb-2">
              AI Assessment
            </h3>
            <div className="p-3 rounded-[8px] bg-[#F9FAFB] border border-[#E5E7EB]">
              <p className="text-[12px] text-[#141414] leading-relaxed">
                Domain ini menunjukkan profil backlink yang sehat dengan riwayat Wayback yang konsisten.
                Tidak ditemukan indikator spam atau konten berbahaya. Direkomendasikan untuk shortlist.
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] font-mono text-[#737373]">prompt:v2.1</span>
                <span className="text-[10px] font-mono text-[#16A34A]">completed</span>
              </div>
            </div>
          </div>

          {/* Purchase Form */}
          <div className="pt-4 border-t border-[#E5E7EB]">
            <h3 className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider mb-3">
              Record Purchase
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[#737373] mb-1">
                  Registrar
                </label>
                <input
                  type="text"
                  value={registrar}
                  onChange={(e) => setRegistrar(e.target.value)}
                  placeholder="Namecheap, GoDaddy, ..."
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[12px] font-mono text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#737373] mb-1">
                  Harga Beli (USD)
                </label>
                <input
                  type="number"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  placeholder="10.00"
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E5E7EB] bg-[#F9FAFB] text-[12px] font-mono text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 px-6 py-4 border-t border-[#E5E7EB] bg-[#F9FAFB]">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#737373] hover:bg-white transition-colors"
          >
            Reject
          </button>
          <button
            onClick={() => {
              setIsApproving(true);
              setTimeout(() => {
                onApprove();
                setIsApproving(false);
              }, 500);
            }}
            disabled={isApproving}
            className="flex-1 py-2.5 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#141414] hover:bg-white transition-colors disabled:opacity-50"
          >
            {isApproving ? "Memproses..." : "Preview Wayback"}
          </button>
          <button
            onClick={() => {
              setIsPurchasing(true);
              setTimeout(() => {
                onPurchase(Number(purchasePrice) || 12);
                setIsPurchasing(false);
              }, 500);
            }}
            disabled={isPurchasing || !purchasePrice}
            className="flex-1 py-2.5 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium hover:bg-[#2e2e2e] transition-colors disabled:opacity-50"
          >
            {isPurchasing ? "Memproses..." : "Approve & Restore"}
          </button>
        </div>
      </div>
    </div>
  );
}