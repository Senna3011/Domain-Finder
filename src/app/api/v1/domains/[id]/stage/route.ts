import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { stage } = await request.json() as { stage: string };

    if (!stage) {
      return NextResponse.json(
        { error: "Stage diperlukan" },
        { status: 400 }
      );
    }

    const supabase = createClientService();

    const { data: domain, error } = await supabase
      .from("domains")
      .update({ pipeline_stage: stage })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    if (!domain) {
      return NextResponse.json({ error: "Domain tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: domain });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengupdate stage" },
      { status: 500 }
    );
  }
}