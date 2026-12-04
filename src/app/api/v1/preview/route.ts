import { NextResponse } from "next/server";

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

    // Preview serves from Supabase Storage via iframe sandbox
    const previewUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/snapshots/${domain}/${snapshotId}/index.html`;

    return NextResponse.json({
      success: true,
      previewUrl,
      domain,
      snapshotId,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat preview" },
      { status: 500 }
    );
  }
}