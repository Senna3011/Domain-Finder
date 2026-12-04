import { NextResponse } from "next/server";
import { RdapValidatorService } from "@/services/validation/rdap-validator";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const validator = new RdapValidatorService();

export async function POST(request: Request) {
  try {
    // S-03: Rate-limit RDAP batch (60 req/menit per IP)
    const ip = getClientIp(request);
    const rl = rateLimit(`rdap:${ip}`, { limit: 60 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit tercapai. Coba lagi dalam beberapa saat." },
        { status: 429 }
      );
    }

    const { domains } = await request.json() as { domains?: string[] };

    if (!domains || !Array.isArray(domains) || domains.length === 0) {
      return NextResponse.json(
        { error: "Daftar domain diperlukan" },
        { status: 400 }
      );
    }

    if (domains.length > 100) {
      return NextResponse.json(
        { error: "Maksimal 100 domain per batch" },
        { status: 400 }
      );
    }

    const results = await validator.validateBatch(domains);

    return NextResponse.json({
      success: true,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: "Validasi RDAP gagal" },
      { status: 500 }
    );
  }
}