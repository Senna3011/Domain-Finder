import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Domain Finder",
  description: "Domain audit and restoration platform",
};

export default function AuthLayout({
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