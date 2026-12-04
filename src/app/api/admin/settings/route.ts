import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET() {
  try {
    const supabase = createClientService();

    const { data, error } = await supabase
      .from("system_settings")
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat pengaturan" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = createClientService();
    const updates = await request.json();

    const { data, error } = await supabase
      .from("system_settings")
      .update(updates)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengupdate pengaturan" },
      { status: 500 }
    );
  }
}