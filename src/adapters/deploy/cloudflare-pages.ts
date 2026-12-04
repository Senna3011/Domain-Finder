export interface DeployResult {
  success: boolean;
  url?: string;
  jobId?: string;
  error?: string;
}

export class CloudflarePagesAdapter {
  private readonly accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? "";
  private readonly apiToken = process.env.CLOUDFLARE_API_TOKEN ?? "";
  private readonly projectName = process.env.CLOUDFLARE_PROJECT_NAME ?? "domain-finder";

  async deploy(
    bundleZip: Buffer,
    domain: string
  ): Promise<DeployResult> {
    try {
      if (!this.accountId || !this.apiToken) {
        return {
          success: false,
          error: "Cloudflare credentials not configured",
        };
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);

      const formData = new FormData();
      formData.append("file", new Blob([bundleZip as unknown as BlobPart]), `${domain}.zip`);

      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/storage/kv/namespaces/deployments/values/${domain}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${this.apiToken}`,
          },
          body: formData,
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (!res.ok) {
        return {
          success: false,
          error: `Cloudflare deploy failed: ${res.status}`,
        };
      }

      return {
        success: true,
        url: `https://${domain}.pages.dev`,
        jobId: `cf-deploy-${Date.now()}`,
      };
    } catch {
      return {
        success: false,
        error: "Deploy timeout or network error",
      };
    }
  }
}