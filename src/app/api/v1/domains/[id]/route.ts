import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createClientService();

    const { data, error } = await supabase
      .from("domains")
      .select(
        `
        *,
        ai_assessments (*),
        snapshots (*),
        purchases (*),
        deployments (*)
      `
      )
      .eq("id", id)
      .single();

    if (error) throw error;

    if (!data) {
      return NextResponse.json({ error: "Domain tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat detail domain" },
      { status: 500 }
    );
  }
}