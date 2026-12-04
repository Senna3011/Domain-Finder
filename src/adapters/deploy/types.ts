export interface DeployAdapter {
  deploy(domain: string, snapshotId: string): Promise<DeployResult>;
}

export interface DeployResult {
  success: boolean;
  url?: string;
  adapter: string;
  error?: string;
}

export interface DeployConfig {
  adapter: "cloudflare_pages" | "aws_s3" | "local_zip";
  domain: string;
  snapshotId: string;
}