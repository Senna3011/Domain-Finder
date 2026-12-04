import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";
import { createDeployAdapter } from "@/adapters/deploy/factory";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { adapter = "local_zip" } = await request.json() as { adapter?: string };

    const supabase = createClientService();

    // Get domain with latest approved snapshot
    const { data: domain, error: domainError } = await supabase
      .from("domains")
      .select(
        `
        id,
        domain_name,
        snapshots!inner (
          id,
          timestamp,
          storage_path,
          status_code
        )
      `
      )
      .eq("id", id)
      .eq("pipeline_stage", "APPROVED")
      .single();

    if (domainError || !domain) {
      return NextResponse.json(
        { error: "Domain tidak ditemukan atau belum di-approve" },
        { status: 404 }
      );
    }

    // Get the latest successful snapshot
    const snapshots = domain.snapshots
      .filter((s: { status_code: string }) => s.status_code === "200")
      .sort((a: { timestamp: string }, b: { timestamp: string }) =>
        b.timestamp.localeCompare(a.timestamp)
      );

    if (snapshots.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada snapshot valid untuk di-deploy" },
        { status: 400 }
      );
    }

    const snapshot = snapshots[0];

    // Create deploy adapter
    const deployAdapter = createDeployAdapter({ adapter: adapter as "cloudflare_pages" | "aws_s3" | "local_zip", domain: domain.domain_name, snapshotId: snapshot.id });

    // Deploy
    const result = await deployAdapter.deploy(domain.domain_name, snapshot.id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Deploy gagal" },
        { status: 500 }
      );
    }

    // Save deployment record
    const { data: deployment, error: deployError } = await supabase
      .from("deployments")
      .insert({
        domain_id: domain.id,
        adapter: adapter.toUpperCase(),
        deploy_url: result.url,
        status: "LIVE",
        uptime_status: "UP",
        checked_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (deployError) {
      console.error("Failed to save deployment:", deployError);
    }

    // Update domain stage
    await supabase
      .from("domains")
      .update({ pipeline_stage: "PURCHASED" })
      .eq("id", id);

    return NextResponse.json({
      success: true,
      data: {
        deployment,
        url: result.url,
      },
    });
  } catch (error) {
    console.error("Deploy error:", error);
    return NextResponse.json(
      { error: "Deploy gagal" },
      { status: 500 }
    );
  }
}