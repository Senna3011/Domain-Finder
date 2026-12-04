"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UploadCloud, ArchiveRestore, BarChart2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/app/candidates", label: "Kandidat", icon: LayoutDashboard },
  { href: "/app/discovery", label: "Discovery", icon: UploadCloud },
  { href: "/app/restore", label: "Restore", icon: ArchiveRestore },
  { href: "/app/portfolio", label: "Portfolio", icon: BarChart2 },
];

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E5E7EB]">
        <div className="h-full max-w-[1400px] mx-auto px-4 flex items-center justify-between">
          {/* Brand */}
          <Link href="/app/candidates" className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="1" y="1" width="26" height="26" rx="6" fill="#FFFFFF" stroke="#141414" strokeWidth="1.75"/>
              <path d="M5 8V5H8" stroke="#141414" strokeWidth="1.25" strokeLinecap="square"/>
              <path d="M23 20V23H20" stroke="#141414" strokeWidth="1.25" strokeLinecap="square"/>
              <path d="M10 8.5H14.5C17.5376 8.5 20 10.9624 20 14C20 17.0376 17.5376 19.5 14.5 19.5H10" stroke="#141414" strokeWidth="2" strokeLinecap="square"/>
              <path d="M10 8.5V12" stroke="#141414" strokeWidth="2" strokeLinecap="square"/>
              <path d="M10 16V19.5" stroke="#141414" strokeWidth="2" strokeLinecap="square"/>
              <circle cx="14.25" cy="14" r="2" fill="#16A34A"/>
            </svg>
            <span className="font-semibold text-[15px] text-[#141414] hidden sm:block">DomainFinder</span>
          </Link>

          {/* Tab Navigation */}
          <nav className="flex items-center gap-1 px-2" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-[8px] text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-[#141414] text-white"
                      : "text-[#737373] hover:bg-[#F4F4F4] hover:text-[#141414]"
                  }`}
                >
                  <Icon width={16} height={16} strokeWidth={2} />
                  <span className="hidden md:block">{item.label}</span>
                </Link>
              );
            })}
          </nav>

            {/* User Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] text-[12px] font-medium text-[#737373] hover:bg-[#F4F4F4] hover:text-[#141414] transition-colors"
              >
                <LogOut width={14} height={14} strokeWidth={2} />
                <span className="hidden sm:block">Keluar</span>
              </button>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1400px] mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}