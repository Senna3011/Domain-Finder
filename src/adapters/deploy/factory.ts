import { DeployAdapter, DeployConfig } from "./types";
import { CloudflarePagesAdapter } from "./cloudflare-pages";
import { AwsS3Adapter } from "./aws-s3";
import { LocalZipAdapter } from "./local-zip";

export function createDeployAdapter(config: DeployConfig): DeployAdapter {
  switch (config.adapter) {
    case "cloudflare_pages":
      return new CloudflarePagesAdapter(
        process.env.CLOUDFLARE_ACCOUNT_ID!,
        process.env.CLOUDFLARE_API_TOKEN!
      );
    case "aws_s3":
      return new AwsS3Adapter({
        region: process.env.AWS_REGION!,
        bucket: process.env.AWS_S3_BUCKET!,
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        distributionId: process.env.AWS_CLOUDFRONT_DISTRIBUTION_ID,
        domainName: process.env.AWS_S3_CUSTOM_DOMAIN,
      });
    case "local_zip":
    default:
      return new LocalZipAdapter(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );
  }
}