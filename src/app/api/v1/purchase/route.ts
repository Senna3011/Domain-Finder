import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function POST(request: Request) {
  try {
    const {
      domainId,
      purchasePriceUsd,
      purchaseDate,
    } = await request.json() as {
      domainId: string;
      purchasePriceUsd: number;
      purchaseDate?: string;
    };

    if (!domainId || !purchasePriceUsd) {
      return NextResponse.json(
        { error: "domainId dan purchasePriceUsd diperlukan" },
        { status: 400 }
      );
    }

    const supabase = createClientService();

    const { data, error } = await supabase
      .from("purchases")
      .insert({
        domain_id: domainId,
        purchase_price_usd: purchasePriceUsd,
        purchase_date: purchaseDate ?? new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from("domains")
      .update({
        availability_status: "PURCHASED",
        pipeline_stage: "PURCHASED",
        purchase_price_usd: purchasePriceUsd,
      })
      .eq("id", domainId);

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { error: "Gagal mencatat pembelian" },
      { status: 500 }
    );
  }
}