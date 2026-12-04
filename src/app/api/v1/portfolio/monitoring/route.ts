import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET() {
  try {
    const supabase = createClientService();

    const { data: domains, error } = await supabase
      .from("domains")
      .select("id, domain_name, availability_status, pipeline_stage, deployments(*)");

    if (error) throw error;

    const monitoring = (domains ?? []).map((d) => ({
      domainId: d.id,
      domainName: d.domain_name,
      status: d.availability_status,
      stage: d.pipeline_stage,
      uptime: d.deployments?.[0]?.uptime_status ?? "UNKNOWN",
      lastChecked: d.deployments?.[0]?.checked_at ?? null,
    }));

    return NextResponse.json({
      success: true,
      monitoring,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat monitoring portfolio" },
      { status: 500 }
    );
  }
}