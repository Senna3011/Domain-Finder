import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";
import { ScoringService } from "@/services/ai/scoring";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createClientService();

    // Get domain with related data
    const { data: domain, error: domainError } = await supabase
      .from("domains")
      .select(
        `
        id,
        domain_name,
        pipeline_stage,
        total_score,
        availability_status,
        purchase_price_usd,
        domain_age_years,
        referring_domains,
        ai_assessments (
          id,
          clean_score,
          risk_flags,
          topic
        ),
        snapshots (
          id,
          timestamp
        )
      `
      )
      .eq("id", id)
      .single();

    if (domainError || !domain) {
      return NextResponse.json(
        { error: "Domain tidak ditemukan" },
        { status: 404 }
      );
    }

    // Get system settings for shortlist threshold
    const { data: settings } = await supabase
      .from("system_settings")
      .select("shortlist_threshold")
      .single();

    const shortlistThreshold = settings?.shortlist_threshold ?? 75;

    // Get latest AI assessment
    const latestAssessment = domain.ai_assessments?.[0];
    const cleanScore = latestAssessment?.clean_score ?? 0;
    const riskFlags = latestAssessment?.risk_flags ?? [];

    // Get first seen year from snapshots
    const snapshots = domain.snapshots || [];
    const firstSeenYear = snapshots.length > 0
      ? parseInt(snapshots[0]?.timestamp?.substring(0, 4) ?? "0", 10)
      : null;

    // Calculate score
    const scoringService = new ScoringService();
    const scoreResult = scoringService.calculateScore({
      referringDomains: domain.referring_domains ?? 0,
      cleanScore,
      snapshotsCount: snapshots.length,
      firstSeenYear: firstSeenYear ?? undefined,
      domainAgeYears: domain.domain_age_years ?? 0,
      purchasePriceUsd: domain.purchase_price_usd ?? undefined,
      riskFlags,
    }, shortlistThreshold);

    // Update domain with new score
    const { data: updatedDomain, error: updateError } = await supabase
      .from("domains")
      .update({
        total_score: scoreResult.totalScore,
        pipeline_stage: scoreResult.autoDisqualified
          ? "FLAGGED"
          : scoreResult.autoShortlisted
            ? "SHORTLISTED"
            : domain.pipeline_stage,
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      console.error("Failed to update domain score:", updateError);
    }

    return NextResponse.json({
      success: true,
      data: {
        ...scoreResult,
        domain: updatedDomain ?? domain,
      },
    });
  } catch (error) {
    console.error("Scoring error:", error);
    return NextResponse.json(
      { error: "Scoring gagal" },
      { status: 500 }
    );
  }
}