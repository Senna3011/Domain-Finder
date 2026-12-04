import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get("domain");
    const snapshotId = searchParams.get("snapshotId");

    if (!domain || !snapshotId) {
      return NextResponse.json(
        { error: "domain dan snapshotId diperlukan" },
        { status: 400 }
      );
    }

    const supabase = createClientService();

    const { data, error } = await supabase.storage
      .from("snapshots")
      .download(`${domain}/${snapshotId}/bundle.zip`);

    if (error || !data) {
      return NextResponse.json(
        { error: "Bundle ZIP tidak ditemukan" },
        { status: 404 }
      );
    }

    return new NextResponse(data.stream(), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${domain}-${snapshotId}.zip"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengekspor ZIP" },
      { status: 500 }
    );
  }
}