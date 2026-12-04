import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") ?? "50", 10);
    const offset = parseInt(searchParams.get("offset") ?? "0", 10);

    const supabase = createClientService();

    const { data, error, count } = await supabase
      .from("audit_logs")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: data ?? [],
      pagination: {
        limit,
        offset,
        total: count ?? 0,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat audit logs" },
      { status: 500 }
    );
  }
}