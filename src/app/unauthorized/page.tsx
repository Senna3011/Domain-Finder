"use client";

import Link from "next/link";

export default function Unauthorized() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 py-6 overflow-hidden">
      <div className="w-full max-w-[420px] bg-white border border-[#767676] rounded-[12px] p-6 md:p-8 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08),0_0px_0px_1px_rgba(34,42,53,0.08)] text-center">
        <div className="w-10 md:w-12 h-10 md:h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center mx-auto mb-3 md:mb-4">
          <span className="text-[#DC2626] text-lg md:text-xl">!</span>
        </div>
        <h2 className="font-display font-semibold text-[20px] md:text-[22px] text-[#141414] tracking-[-0.008em] mb-2">
          Tidak Diizinkan
        </h2>
        <p className="text-[13px] md:text-[14px] text-[#737373] mb-4 md:mb-6">
          Anda tidak memiliki akses ke halaman ini.
        </p>
        <Link
          href="/login"
          className="inline-block px-5 py-2.5 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium hover:bg-[#2e2e2e] transition-colors"
        >
          Kembali ke Login
        </Link>
      </div>
    </div>
  );
}