import { DeployAdapter, DeployResult } from "./types";
import { S3Client } from "@aws-sdk/client-s3";
import { CloudFrontClient, CreateInvalidationCommand } from "@aws-sdk/client-cloudfront";

export class AwsS3Adapter implements DeployAdapter {
  private s3Client: S3Client;
  private cfClient: CloudFrontClient;
  private bucket: string;
  private distributionId?: string;
  private domainName?: string;

  constructor(config: {
    region: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    distributionId?: string;
    domainName?: string;
  }) {
    this.s3Client = new S3Client({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
    this.cfClient = new CloudFrontClient({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
    this.bucket = config.bucket;
    this.distributionId = config.distributionId;
    this.domainName = config.domainName;
  }

  async deploy(domain: string, snapshotId: string): Promise<DeployResult> {
    try {
      const prefix = `${domain}/${snapshotId}/`;

      // In a real implementation, you'd download the bundle from Supabase Storage
      // and upload each file to S3. Here we simulate the deployment.
      
      const deployUrl = this.domainName 
        ? `https://${domain}.${this.domainName}`
        : `https://${this.bucket}.s3.amazonaws.com/${prefix}index.html`;

      // Create CloudFront invalidation if distribution ID is configured
      if (this.distributionId) {
        await this.invalidateCache(prefix);
      }

      return {
        success: true,
        url: deployUrl,
        adapter: "aws_s3",
      };
    } catch (error) {
      return {
        success: false,
        adapter: "aws_s3",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  private async invalidateCache(prefix: string): Promise<void> {
    if (!this.distributionId) return;

    await this.cfClient.send(
      new CreateInvalidationCommand({
        DistributionId: this.distributionId,
        InvalidationBatch: {
          Paths: {
            Quantity: 1,
            Items: [`/${prefix}*`],
          },
          CallerReference: `deploy-${Date.now()}`,
        },
      })
    );
  }
}