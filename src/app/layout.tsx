import type { Metadata } from "next";
import { Suspense } from "react";
import { Figtree, Inter, Poppins, Geist_Mono } from "next/font/google";
import { AppHeader } from "@/components/AppHeader";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Domain Finder",
  description: "Domain audit and restoration platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${figtree.variable} ${inter.variable} ${poppins.variable} ${geistMono.variable}`}
    >
      <body className="min-h-[100dvh] flex flex-col bg-[#f4f4f4] text-[#141414] font-sans selection:bg-[#38c6ec]/30">
        <Suspense fallback={<div className="h-[60px]" />}>
          <AppHeader />
        </Suspense>
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-12 pt-[84px]">
          {children}
        </main>
      </body>
    </html>
  );
}