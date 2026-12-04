import { NextResponse } from "next/server";
import { AiAuditService } from "@/services/ai/ai-audit";
import { createClientService } from "@/lib/supabase/client";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const aiAudit = new AiAuditService();

export async function POST(request: Request) {
  try {
    const {
      domainId,
      domainName,
      snapshotId,
      htmlContent,
    } = await request.json() as {
      domainId: string;
      domainName: string;
      snapshotId?: string;
      htmlContent?: string;
    };

    if (!domainId || !domainName) {
      return NextResponse.json(
        { error: "domainId dan domainName diperlukan" },
        { status: 400 }
      );
    }

    // S-03: Rate-limit AI audit (20 req/menit per IP)
    const ip = getClientIp(request);
    const rl = rateLimit(`ai-audit:${ip}`, { limit: 20 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit tercapai. Coba lagi dalam beberapa saat." },
        { status: 429 }
      );
    }

    // QA-04: Guardrail daily_ai_budget_usd
    const supabase = createClientService();

    const { data: settings } = await supabase
      .from("system_settings")
      .select("daily_ai_budget_usd")
      .single();

    const dailyBudget = settings?.daily_ai_budget_usd ?? 0;

    if (dailyBudget > 0) {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

      const { data: assessments } = await supabase
        .from("ai_assessments")
        .select("cost_usd")
        .gte("created_at", today.toISOString())
        .lt("created_at", tomorrow.toISOString());

      const spentToday = (assessments ?? []).reduce(
        (sum, r) => sum + (r.cost_usd ?? 0),
        0
      );

      if (spentToday >= dailyBudget) {
        return NextResponse.json(
          {
            error: "Guardrail AI: budget harian tercapai",
            spentToday,
            dailyBudget,
          },
          { status: 429 }
        );
      }
    }

    const result = await aiAudit.auditDomain(
      domainId,
      domainName,
      snapshotId,
      htmlContent
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch {
    return NextResponse.json(
      { error: "AI audit gagal" },
      { status: 500 }
    );
  }
}