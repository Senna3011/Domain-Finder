export interface AiAuditResult {
  domainId: string;
  snapshotId?: string;
  cleanScore: number;
  riskFlags: string[];
  summary: string;
  isDeepAnalysis: boolean;
  tokensUsed: number;
  costUsd: number;
}

export class AiAuditService {
  private readonly routerUrl =
    process.env.PESAT_ROUTER_URL ?? "https://router.pesat.ai/v1";
  private readonly apiKey = process.env.PESAT_ROUTER_API_KEY ?? "";

  async auditDomain(
    domainId: string,
    domainName: string,
    snapshotId?: string,
    htmlContent?: string
  ): Promise<AiAuditResult> {
    try {
      const res = await fetch(`${this.routerUrl}/audit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          domain: domainName,
          domainId,
          snapshotId,
          html: htmlContent,
          deepAnalysis: !!snapshotId,
        }),
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) {
        throw new Error(`AI audit failed: ${res.status}`);
      }

      const data = await res.json();

      return {
        domainId,
        snapshotId: data.snapshot_id ?? snapshotId,
        cleanScore: data.clean_score ?? 0,
        riskFlags: data.risk_flags ?? [],
        summary: data.summary ?? "",
        isDeepAnalysis: data.is_deep_analysis ?? false,
        tokensUsed: data.tokens_used ?? 0,
        costUsd: data.cost_usd ?? 0,
      };
    } catch {
      return {
        domainId,
        snapshotId,
        cleanScore: 0,
        riskFlags: ["AI_UNAVAILABLE"],
        summary: "AI audit service unavailable",
        isDeepAnalysis: false,
        tokensUsed: 0,
        costUsd: 0,
      };
    }
  }

  async checkBudget(dailyBudgetUsd: number, spentUsd: number): Promise<boolean> {
    return spentUsd < dailyBudgetUsd;
  }
}