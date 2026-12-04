import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tidak Diizinkan - Domain Finder",
  description: "Akses ditolak",
};

export default function UnauthorizedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-[100dvh] flex items-center justify-center px-4 py-6 w-full">
      {children}
    </main>
  );
}