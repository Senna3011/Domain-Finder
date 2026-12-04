import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";
import { WaybackDownloader } from "@/services/restore/waydownloader";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { snapshotId } = await request.json() as { snapshotId?: string };

    const supabase = createClientService();

    // Get domain
    const { data: domain, error: domainError } = await supabase
      .from("domains")
      .select("id, domain_name")
      .eq("id", id)
      .single();

    if (domainError || !domain) {
      return NextResponse.json(
        { error: "Domain tidak ditemukan" },
        { status: 404 }
      );
    }

    // If no snapshotId provided, get the latest successful snapshot
    let snapshot = snapshotId;
    if (!snapshot) {
      const { data: snapshots } = await supabase
        .from("snapshots")
        .select("timestamp")
        .eq("domain_id", id)
        .eq("status_code", "200")
        .order("timestamp", { ascending: false })
        .limit(1);

      if (snapshots && snapshots.length > 0) {
        snapshot = snapshots[0].timestamp;
      }
    }

    if (!snapshot) {
      return NextResponse.json(
        { error: "Tidak ada snapshot valid untuk direstorasi" },
        { status: 400 }
      );
    }

    // Create downloader
    const downloader = new WaybackDownloader(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Download and sanitize
    const result = await downloader.downloadAndSanitize(
      domain.domain_name,
      snapshot
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Restorasi gagal" },
        { status: 500 }
      );
    }

    // Update snapshot with storage path
    await supabase
      .from("snapshots")
      .update({ storage_path: result.storagePath })
      .eq("domain_id", id)
      .eq("timestamp", snapshot);

    // Update domain stage to RESTORE
    await supabase
      .from("domains")
      .update({ pipeline_stage: "RESTORE" })
      .eq("id", id);

    return NextResponse.json({
      success: true,
      data: {
        storagePath: result.storagePath,
        assets: result.assets,
      },
    });
  } catch (error) {
    console.error("Restore error:", error);
    return NextResponse.json(
      { error: "Restorasi gagal" },
      { status: 500 }
    );
  }
}