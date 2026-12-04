import { createClient } from "@supabase/supabase-js";
import { HtmlSanitizer } from "./html-sanitizer";

export interface DownloadResult {
  success: boolean;
  storagePath?: string;
  error?: string;
  assets?: Array<{ originalUrl: string; localPath: string; type: string }>;
}

export class WaybackDownloader {
  private supabaseUrl: string;
  private supabaseKey: string;
  private bucket = "domain-bundles";

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseKey = supabaseKey;
  }

  async downloadAndSanitize(
    domain: string,
    snapshotTimestamp: string
  ): Promise<DownloadResult> {
    try {
      const waybackUrl = `https://web.archive.org/web/${snapshotTimestamp}/${domain}`;

      const response = await fetch(waybackUrl, {
        signal: AbortSignal.timeout(30000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; DomainFinder/1.0; +https://domainfinder.pesat.ai)",
        },
      });

      if (!response.ok) {
        return {
          success: false,
          error: `Failed to download snapshot: HTTP ${response.status}`,
        };
      }

      const html = await response.text();

      // Sanitize HTML
      const sanitizer = new HtmlSanitizer(html);
      const { html: sanitizedHtml, assets } = sanitizer.sanitize({
        removeTrackingScripts: true,
        removeWaybackToolbar: true,
        rewriteAssetLinks: true,
        inlineCriticalCSS: true,
        preserveSemanticHTML: true,
      });

      // Create bundle structure
      const storagePath = `${domain}/${snapshotTimestamp}`;

      const supabase = createClient(this.supabaseUrl, this.supabaseKey);

      // Upload main HTML
      const { error: htmlError } = await supabase.storage
        .from(this.bucket)
        .upload(`${storagePath}/index.html`, sanitizedHtml, {
          contentType: "text/html",
          upsert: true,
        });

      if (htmlError) {
        return { success: false, error: htmlError.message };
      }

      // Create and upload ZIP bundle
      const zipResult = await this.createZipBundle(
        domain,
        snapshotTimestamp,
        sanitizedHtml
      );

      if (!zipResult.success) {
        return zipResult;
      }

      return {
        success: true,
        storagePath,
        assets,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Download failed",
      };
    }
  }

  private async createZipBundle(
    domain: string,
    timestamp: string,
    html: string
  ): Promise<DownloadResult> {
    try {
      // For now, we'll just create a simple ZIP with the HTML
      // In production, you'd use a library like 'archiver' or 'jszip'
      // to create a proper ZIP with all assets

      const storagePath = `${domain}/${timestamp}`;

      const supabase = createClient(this.supabaseUrl, this.supabaseKey);

      // Create a simple bundle.zip with just the HTML for now
      // In production, download and include all assets
      const bundleContent = html;

      const { error } = await supabase.storage
        .from(this.bucket)
        .upload(`${storagePath}/bundle.zip`, bundleContent, {
          contentType: "application/zip",
          upsert: true,
        });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "ZIP creation failed",
      };
    }
  }

  async downloadAssets(
    domain: string,
    timestamp: string,
    assets: Array<{ originalUrl: string; localPath: string; type: string }>
  ): Promise<void> {
    const supabase = createClient(this.supabaseUrl, this.supabaseKey);
    const storagePath = `${domain}/${timestamp}`;

    for (const asset of assets) {
      try {
        const response = await fetch(asset.originalUrl, {
          signal: AbortSignal.timeout(15000),
        });

        if (!response.ok) continue;

        const buffer = await response.arrayBuffer();
        const contentType = response.headers.get("content-type") ?? this.getContentType(asset.type);

        await supabase.storage
          .from(this.bucket)
          .upload(`${storagePath}/${asset.localPath}`, buffer, {
            contentType,
            upsert: true,
          });
      } catch {
        // Skip failed assets
      }
    }
  }

  private getContentType(type: string): string {
    switch (type) {
      case "css":
        return "text/css";
      case "js":
        return "application/javascript";
      case "image":
        return "image/*";
      case "font":
        return "font/*";
      default:
        return "application/octet-stream";
    }
  }
}