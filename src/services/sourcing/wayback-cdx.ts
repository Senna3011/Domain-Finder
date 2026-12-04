export interface CdxSnapshot {
  timestamp: string;
  original: string;
  statuscode: string;
  mimetype: string;
  digest: string;
}

export class WaybackCdxService {
  private readonly baseUrl = "https://web.archive.org/cdx/search/cdx";

  async getSnapshots(
    domain: string,
    options?: {
      limit?: number;
      offset?: number;
      from?: string;
      to?: string;
      collapse?: string;
    }
  ): Promise<{ snapshots: CdxSnapshot[]; total: number }> {
    const params = new URLSearchParams();
    params.set("url", domain);
    params.set("output", "json");
    params.set("fl", "timestamp,original,statuscode,mimetype,digest");
    params.set("filter", "statuscode:200");
    params.set("limit", String(options?.limit ?? 100));
    params.set("offset", String(options?.offset ?? 0));

    if (options?.from) params.set("from", options.from);
    if (options?.to) params.set("to", options.to);
    if (options?.collapse) params.set("collapse", options.collapse);

    try {
      const res = await fetch(`${this.baseUrl}?${params}`, {
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        return { snapshots: [], total: 0 };
      }

      const data = (await res.json()) as unknown[][];

      if (!data || data.length < 2) {
        return { snapshots: [], total: 0 };
      }

      const rows = data.slice(1) as unknown[][];

      const snapshots = rows.map((row) => ({
        timestamp: String(row[0] ?? ""),
        original: String(row[1] ?? ""),
        statuscode: String(row[2] ?? ""),
        mimetype: String(row[3] ?? ""),
        digest: String(row[4] ?? ""),
      }));

      return { snapshots, total: snapshots.length };
    } catch {
      return { snapshots: [], total: 0 };
    }
  }
}