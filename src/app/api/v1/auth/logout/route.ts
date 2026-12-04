import { NextResponse } from "next/server";
import { createClientServer } from "@/lib/supabase/client";

export async function POST() {
  try {
    const supabase = await createClientServer();

    const { error } = await supabase.auth.signOut();

    if (error) {
      return NextResponse.json({ error: "Logout gagal" }, { status: 500 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.delete("sb-access-token");
    response.cookies.delete("sb-refresh-token");

    return response;
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}