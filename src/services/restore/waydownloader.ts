export interface DownloadResult {
  snapshotId: string;
  html: string;
  assets: Array<{ url: string; path: string; size: number }>;
  storagePath: string;
}

export class WaybackDownloader {
  async downloadSnapshot(
    snapshotUrl: string,
    domain: string
  ): Promise<DownloadResult> {
    try {
      const res = await fetch(snapshotUrl, {
        signal: AbortSignal.timeout(30000),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; DomainFinder/1.0)",
        },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch snapshot: ${res.status}`);
      }

      const html = await res.text();

      // In a real implementation, this would upload to Supabase Storage
      // and return the storage path. For now, we return a mock result.
      const snapshotId = `snap-${Date.now()}`;

      return {
        snapshotId,
        html,
        assets: [],
        storagePath: `snapshots/${domain}/${snapshotId}/index.html`,
      };
    } catch {
      throw new Error("Download failed");
    }
  }
}