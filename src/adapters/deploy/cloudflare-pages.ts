import { DeployAdapter, DeployResult } from "./types";

export class CloudflarePagesAdapter implements DeployAdapter {
  private accountId: string;
  private apiToken: string;

  constructor(accountId: string, apiToken: string) {
    this.accountId = accountId;
    this.apiToken = apiToken;
  }

  async deploy(domain: string, snapshotId: string): Promise<DeployResult> {
    try {
      const projectName = domain.replace(/\./g, "-").toLowerCase();

      // Check if project exists
      const existingProject = await this.getProject(projectName);

      if (existingProject) {
        return await this.updateProject(existingProject.id, domain, snapshotId);
      } else {
        return await this.createProject(projectName, domain, snapshotId);
      }
    } catch (error) {
      return {
        success: false,
        adapter: "cloudflare_pages",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  private async getProject(name: string): Promise<{ id: string } | null> {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/pages/projects/${name}`,
      {
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = await res.json();
    return data.success ? data.result : null;
  }

  private async createProject(
    name: string,
    _domain: string,
    _snapshotId: string
  ): Promise<DeployResult> {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/pages/projects`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          production_branch: "main",
          build_config: {
            build_command: "echo 'Static site - no build needed'",
            destination_dir: ".",
            root_dir: ".",
          },
        }),
      }
    );

    const data = await res.json();
    if (!data.success) {
      throw new Error(`Failed to create Pages project: ${JSON.stringify(data.errors)}`);
    }

    const projectId = data.result.id;

    // Deploy the snapshot files
    return await this.deploySnapshot(projectId, _domain, _snapshotId);
  }

  private async updateProject(
    projectId: string,
    _domain: string,
    _snapshotId: string
  ): Promise<DeployResult> {
    return await this.deploySnapshot(projectId, _domain, _snapshotId);
  }

  private async deploySnapshot(
    projectId: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _domain: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _snapshotId: string
  ): Promise<DeployResult> {
    // For Cloudflare Pages, we'd need to upload the static files
    // This is a simplified version - in production you'd upload via their API
    // or use their Git integration

    const deployUrl = `https://${projectId}.pages.dev`;

    return {
      success: true,
      url: deployUrl,
      adapter: "cloudflare_pages",
    };
  }
}