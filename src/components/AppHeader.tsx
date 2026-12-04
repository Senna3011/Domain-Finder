"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus as PlusIcon, Search, Layers, ArchiveRestore, Globe, LogOut, User } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";
import { createClientBrowser } from "@/lib/supabase/browser-client";
import { UserRole } from "@/lib/auth/rbac";

const MODULES = [
  { key: "", label: "Candidates", icon: Layers },
  { key: "import", label: "Discovery", icon: Search },
  { key: "restore", label: "Wayback Restore", icon: ArchiveRestore },
  { key: "portfolio", label: "Live Portfolio", icon: Globe },
];

const AUTH_PATHS = ["/", "/login", "/unauthorized"];

const ROLE_LABELS: Record<UserRole, string> = {
  PENELITI: "Peneliti",
  OPERATOR: "Operator",
  ADMIN: "Admin",
};

const ROLE_COLORS: Record<UserRole, { bg: string; text: string; border: string }> = {
  ADMIN: { bg: 'bg-[#3C81F5]/10', text: 'text-[#3C81F5]', border: 'border-[#3C81F5]/20' },
  OPERATOR: { bg: 'bg-[#D97706]/10', text: 'text-[#D97706]', border: 'border-[#D97706]/20' },
  PENELITI: { bg: 'bg-[#16A34A]/10', text: 'text-[#16A34A]', border: 'border-[#16A34A]/20' },
};

export function AppHeader() {
  const pathname = usePathname();
  const { role, loading } = useUserRole();
  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));

  if (isAuthPage || loading) return null;

  const isPeneliti = role === "PENELITI";
  const isOperator = role === "OPERATOR";
  const isAdmin = role === "ADMIN";
  const roleColors = role ? ROLE_COLORS[role] : ROLE_COLORS.PENELITI;
  const roleLabel = role ? ROLE_LABELS[role] : "Peneliti";

  const handleLogout = async () => {
    const supabase = createClientBrowser();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <>
      {/* Architectural App Frame */}
      <div className="fixed inset-3.5 border border-[#141414] pointer-events-none z-40">
        <PlusIcon className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 text-[#141414] opacity-65" strokeWidth={1.5} />
        <PlusIcon className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 text-[#141414] opacity-65" strokeWidth={1.5} />
        <PlusIcon className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 text-[#141414] opacity-65" strokeWidth={1.5} />
        <PlusIcon className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 text-[#141414] opacity-65" strokeWidth={1.5} />
      </div>

      {/* Sticky Topbar */}
      <header className="fixed top-0 left-0 right-0 h-[60px] bg-white border-b border-[#767676] z-50 flex items-center justify-between px-6">
        {/* Kiri: Monogram + Wordmark */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-[26px] h-[26px] rounded-[6px] border-[1.5px] border-[#141414] flex items-center justify-center">
            <PlusIcon className="w-3.5 h-3.5 text-[#141414]" strokeWidth={1.5} />
          </div>
          <span className="font-display font-semibold text-[#141414] tracking-[-0.008em] text-[17px]">
            DomainFinder
          </span>
          <span className="text-[10.5px] font-[783] text-white bg-[#141414] px-1 py-0.5 rounded">
            AI
          </span>
        </Link>

        {/* Tengah: Navigasi Modul */}
        <nav className="flex items-center gap-1">
          {MODULES.map((mod) => (
            <Link
              key={mod.key}
              href={mod.key ? `/${mod.key}` : "/"}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-medium text-[#737373] hover:bg-[#f2f2f2] hover:text-[#141414] transition-colors"
            >
              <mod.icon className="w-3.5 h-3.5 stroke-current" strokeWidth={1.5} />
              {mod.label}
            </Link>
          ))}
        </nav>

        {/* Kanan: Budget + Role Badge + Logout + Admin + CTA */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e5e7eb] bg-[#f9fafb] text-[11px] font-mono text-[#737373]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
            AI Budget: <span className="text-[#141414]">$0.14 / $1.00</span>
          </div>

          {/* Role Badge dengan nama lengkap */}
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-medium uppercase tracking-tighter ${roleColors.bg} ${roleColors.text} ${roleColors.border}`}>
            {roleLabel}
          </span>

          {/* Logout Button - Terlihat Jelas */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#DC2626]/30 bg-[#FEF2F2] text-[#DC2626] text-[12.5px] font-medium hover:bg-[#FEE2E2] hover:border-[#DC2626] transition-colors"
            title="Keluar"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
            Keluar
          </button>

          {/* Admin link - hanya ADMIN */}
          {isAdmin && (
            <Link
              href="/admin/settings"
              className="px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-[12.5px] font-medium text-[#737373] hover:bg-[#f2f2f2] hover:text-[#141414] transition-colors"
            >
              Admin
            </Link>
          )}

          {/* + Add Domains - PENELITI & OPERATOR & ADMIN (semua bisa import) */}
          <Link
            href="/import"
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium hover:bg-[#2e2e2e] transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
            Add Domains
          </Link>
        </div>
      </header>
    </>
  );
}