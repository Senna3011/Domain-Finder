import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function GET() {
  try {
    const supabase = createClientService();

    const [aiResult, purchaseResult, deployResult] = await Promise.all([
      supabase.from("ai_assessments").select("cost_usd, tokens_used"),
      supabase.from("purchases").select("purchase_price_usd"),
      supabase.from("deployments").select("cost_usd"),
    ]);

    const aiCost = (aiResult.data ?? []).reduce(
      (sum, r) => sum + (r.cost_usd ?? 0),
      0
    );
    const purchaseCost = (purchaseResult.data ?? []).reduce(
      (sum, r) => sum + (r.purchase_price_usd ?? 0),
      0
    );
    const deployCost = (deployResult.data ?? []).reduce(
      (sum, r) => sum + (r.cost_usd ?? 0),
      0
    );

    const totalCost = aiCost + purchaseCost + deployCost;

    return NextResponse.json({
      success: true,
      costs: {
        aiAssessments: aiCost,
        purchases: purchaseCost,
        deployments: deployCost,
        total: totalCost,
      },
    });
  } catch {
    return NextResponse.json({ error: "Gagal memuat biaya" }, { status: 500 });
  }
}