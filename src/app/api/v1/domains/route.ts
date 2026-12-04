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
        created_at,
        ai_assessments (
          risk_flags,
          clean_score
        )
      `
      )
      .order(sortBy, { ascending: sortOrder === "asc" })
      .range((page - 1) * limit, page * limit - 1);

    if (stage) query = query.eq("pipeline_stage", stage);
    if (source) query = query.eq("source_type", source);
    if (availability) query = query.eq("availability_status", availability);

    const { data, error, count } = await query;

    if (error) throw error;

    return NextResponse.json({
      data: data ?? [],
      pagination: {
        page,
        limit,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar domain" },
      { status: 500 }
    );
  }
}