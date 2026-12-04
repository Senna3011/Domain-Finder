import { DeployAdapter, DeployResult } from "./types";
import { createClient } from "@supabase/supabase-js";

export class LocalZipAdapter implements DeployAdapter {
  private supabaseUrl: string;
  private supabaseKey: string;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseKey = supabaseKey;
  }

  async deploy(domain: string, snapshotId: string): Promise<DeployResult> {
    try {
      const supabase = createClient(this.supabaseUrl, this.supabaseKey);

      const { data, error } = await supabase.storage
        .from("snapshots")
        .download(`${domain}/${snapshotId}/bundle.zip`);

      if (error || !data) {
        return {
          success: false,
          adapter: "local_zip",
          error: "Bundle ZIP not found",
        };
      }

      // In a real implementation, this would save the file locally
      // For now, we return the download URL
      const downloadUrl = `${this.supabaseUrl}/storage/v1/object/public/snapshots/${domain}/${snapshotId}/bundle.zip`;

      return {
        success: true,
        url: downloadUrl,
        adapter: "local_zip",
      };
    } catch (error) {
      return {
        success: false,
        adapter: "local_zip",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}