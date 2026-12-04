import { NextResponse } from "next/server";
import { WaybackCdxService } from "@/services/sourcing/wayback-cdx";

const cdx = new WaybackCdxService();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get("domain");
    const limit = parseInt(searchParams.get("limit") ?? "100", 10);
    const offset = parseInt(searchParams.get("offset") ?? "0", 10);
    const collapse = searchParams.get("collapse") ?? "timestamp:6";

    if (!domain) {
      return NextResponse.json(
        { error: "Parameter domain diperlukan" },
        { status: 400 }
      );
    }

    const result = await cdx.getSnapshots(domain, {
      limit,
      offset,
      collapse,
    });

    return NextResponse.json({
      success: true,
      domain,
      snapshots: result.snapshots,
      total: result.total,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat snapshot Wayback" },
      { status: 500 }
    );
  }
}