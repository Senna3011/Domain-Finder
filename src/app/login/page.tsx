"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error("Login failed");
      const data = await res.json();
      if (data.user) {
        router.push("/app/candidates");
        router.refresh();
      } else {
        setError(data.message ?? "Login failed");
      }
    } catch {
      setError("Login failed");
    }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 py-6 overflow-hidden">
      <div className="w-full max-w-[420px] bg-white border border-[#767676] rounded-[12px] p-6 md:p-8 shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08),0_0px_0px_1px_rgba(34,42,53,0.08)]">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="font-display font-semibold text-[22px] md:text-[24px] text-[#141414] tracking-[-0.008em] mb-1.5">
            Masuk ke Domain Finder
          </h2>
          <p className="text-[13px] md:text-[14px] text-[#737373]">
            Masukkan kredensial untuk melanjutkan
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
          <div>
            <label className="block text-[13px] md:text-[14px] font-medium text-[#141414] mb-1.5">
              Email
            </label>
            <input
              className="w-full px-4 py-3 rounded-[8px] border border-[#767676] bg-white text-[14px] md:text-[15px] text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5] focus:border-[#3C81F5] transition-colors"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="p@t.com"
            />
          </div>
          <div>
            <label className="block text-[13px] md:text-[14px] font-medium text-[#141414] mb-1.5">
              Kata Sandi
            </label>
            <input
              className="w-full px-4 py-3 rounded-[8px] border border-[#767676] bg-white text-[14px] md:text-[15px] text-[#141414] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#3C81F5] focus:border-[#3C81F5] transition-colors"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="test1234"
            />
          </div>
          {error && (
            <div className="px-3 md:px-4 py-2.5 md:py-3 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/20 text-[#DC2626] text-[12px] md:text-[13px]">
              {error}
            </div>
          )}
          <button
            className="w-full py-3 md:py-3.5 rounded-[8px] bg-[#141414] text-white text-[14px] md:text-[15px] font-medium hover:bg-[#2e2e2e] transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#3C81F5] focus:ring-offset-2"
            type="submit"
            disabled={!email || !password}
          >
            Masuk
          </button>
        </form>
      </div>
    </div>
  );
}