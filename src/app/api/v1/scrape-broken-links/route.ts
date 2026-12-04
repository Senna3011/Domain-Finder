import { NextResponse } from "next/server";
import { BrokenLinkScraper } from "@/services/sourcing/broken-link-scraper";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const scraper = new BrokenLinkScraper();

export async function POST(request: Request) {
  try {
    // S-03: Rate-limit scraping (30 req/menit per IP)
    const ip = getClientIp(request);
    const rl = rateLimit(`scrape:${ip}`, { limit: 30 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit tercapai. Coba lagi dalam beberapa saat." },
        { status: 429 }
      );
    }

    const { domain } = await request.json() as { domain?: string };

    if (!domain) {
      return NextResponse.json(
        { error: "Domain diperlukan" },
        { status: 400 }
      );
    }

    const result = await scraper.scrape(domain);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch {
    return NextResponse.json(
      { error: "Scraping gagal" },
      { status: 500 }
    );
  }
}