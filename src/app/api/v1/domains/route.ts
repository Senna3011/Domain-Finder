import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") ?? "1", 10);
    const limit = parseInt(searchParams.get("limit") ?? "20", 10);
    const stage = searchParams.get("stage");
    const source = searchParams.get("source");
    const availability = searchParams.get("availability");
    const minScore = searchParams.get("minScore");
    const maxScore = searchParams.get("maxScore");
    const hasRiskFlags = searchParams.get("hasRiskFlags");
    const sortBy = searchParams.get("sortBy") ?? "total_score";
    const sortOrder = searchParams.get("sortOrder") ?? "desc";

    const supabase = createClientService();

    let query = supabase
      .from("domains")
      .select(
        `
        id,
        domain_name,
        pipeline_stage,
        total_score,
        availability_status,
        purchase_price_usd,
        source_type,
        domain_age_years,
        created_at,
        ai_assessments (
          id,
          clean_score,
          risk_flags,
          topic
        ),
        snapshots (
          id
        )
      `
      )
      .order(sortBy, { ascending: sortOrder === "asc" })
      .range((page - 1) * limit, page * limit - 1);

    if (stage) query = query.eq("pipeline_stage", stage);
    if (source) query = query.eq("source_type", source);
    if (availability) query = query.eq("availability_status", availability);
    if (minScore) query = query.gte("total_score", parseInt(minScore, 10));
    if (maxScore) query = query.lte("total_score", parseInt(maxScore, 10));
    if (hasRiskFlags === "true") query = query.not("ai_assessments.risk_flags", "is", "{}");

    const { data, error, count } = await query;

    if (error) throw error;

    // Transform data to include computed fields
    const transformedData = (data ?? []).map((domain: {
      id: string;
      domain_name: string;
      pipeline_stage: string;
      total_score: number;
      availability_status: string;
      purchase_price_usd?: number;
      source_type?: string;
      domain_age_years?: number;
      referring_domains?: number;
      created_at: string;
      ai_assessments?: Array<{ id: string; clean_score: number; risk_flags: string[]; topic: string }>;
      snapshots?: Array<{ id: string }>;
    }) => ({
      ...domain,
      snapshots_count: domain.snapshots?.length ?? 0,
      referring_domains: domain.referring_domains ?? 0,
      clean_score: domain.ai_assessments?.[0]?.clean_score ?? 0,
      risk_flags: domain.ai_assessments?.[0]?.risk_flags ?? [],
      ai_topic: domain.ai_assessments?.[0]?.topic ?? null,
    }));

    return NextResponse.json({
      data: transformedData,
      pagination: {
        page,
        limit,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  } catch (error) {
    console.error("[api/v1/domains] GET error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar domain" },
      { status: 500 }
    );
  }
}