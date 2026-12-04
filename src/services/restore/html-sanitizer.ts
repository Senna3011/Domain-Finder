import { load } from "cheerio";
type CheerioAPI = ReturnType<typeof load>;
type CheerioElement = unknown; // Cheerio element type

export interface SanitizeOptions {
  removeTrackingScripts?: boolean;
  removeWaybackToolbar?: boolean;
  rewriteAssetLinks?: boolean;
  inlineCriticalCSS?: boolean;
  preserveSemanticHTML?: boolean;
}

export interface SanitizeResult {
  html: string;
  assets: AssetReference[];
}

export interface AssetReference {
  originalUrl: string;
  localPath: string;
  type: "css" | "js" | "image" | "font" | "other";
}

const TRACKING_PATTERNS = [
  /google-analytics\.com/,
  /googletagmanager\.com/,
  /facebook\.net\/tr/,
  /connect\.facebook\.net/,
  /ads\.google\.com/,
  /doubleclick\.net/,
  /googlesyndication\.com/,
  /pagead2\.googlesyndication\.com/,
  /adsystem\.amazon\.com/,
  /scorecardresearch\.com/,
  /quantserve\.com/,
  /hotjar\.com/,
  /mixpanel\.com/,
  /segment\.com/,
  /intercom\.io/,
  /crisp\.chat/,
  /zendesk\.com/,
];

const WAYBACK_TOOLBAR_SELECTORS = [
  "#wm-ipp",
  "#wm-ipp-base",
  ".wm-toolbar",
  "#wm-toolbar",
  "[id^='wm-']",
  "[class*='wayback']",
  "iframe[src*='web.archive.org']",
];

export class HtmlSanitizer {
  private $: CheerioAPI;

  constructor(html: string) {
    this.$ = load(html, { decodeEntities: false });
  }

  sanitize(options: SanitizeOptions = {}): SanitizeResult {
    const {
      removeTrackingScripts = true,
      removeWaybackToolbar = true,
      rewriteAssetLinks = true,
      inlineCriticalCSS = false,
    } = options;

    const assets: AssetReference[] = [];

    if (removeWaybackToolbar) {
      this.removeWaybackToolbar();
    }

    if (removeTrackingScripts) {
      this.removeTrackingScripts(assets);
    }

    if (rewriteAssetLinks) {
      this.rewriteAssetLinks(assets);
    }

    if (inlineCriticalCSS) {
      this.inlineCriticalCSS();
    }

    // Clean up empty elements
    this.cleanup();

    return {
      html: this.$.html(),
      assets,
    };
  }

  private removeWaybackToolbar(): void {
    for (const selector of WAYBACK_TOOLBAR_SELECTORS) {
      this.$(selector).remove();
    }

    // Remove inline styles that hide content
    this.$("style").each((_index: number, el: CheerioElement) => {
      const content = this.$(el).html() ?? "";
      if (content.includes("wayback") || content.includes("wm-")) {
        this.$(el).remove();
      }
    });
  }

  private removeTrackingScripts(assets: AssetReference[]): void {
    // Remove script tags with tracking patterns
    this.$("script[src]").each((_index: number, el: CheerioElement) => {
      const src = this.$(el).attr("src") ?? "";
      if (TRACKING_PATTERNS.some((pattern) => pattern.test(src))) {
        this.$(el).remove();
      } else {
        assets.push({
          originalUrl: src,
          localPath: this.getLocalPath(src),
          type: "js",
        });
      }
    });

    // Remove inline scripts that contain tracking
    this.$("script:not([src])").each((_index: number, el: CheerioElement) => {
      const content = this.$(el).html() ?? "";
      if (
        TRACKING_PATTERNS.some((pattern) => pattern.test(content)) ||
        content.includes("ga(") ||
        content.includes("gtag(") ||
        content.includes("fbq(") ||
        content.includes("_gaq")
      ) {
        this.$(el).remove();
      }
    });

    // Remove noscript tracking pixels
    this.$("noscript img").each((_index: number, el: CheerioElement) => {
      const src = this.$(el).attr("src") ?? "";
      if (TRACKING_PATTERNS.some((pattern) => pattern.test(src))) {
        this.$(el).parent().remove();
      }
    });
  }

  private rewriteAssetLinks(assets: AssetReference[]): void {
    // Rewrite CSS links
    this.$("link[rel='stylesheet'], link[rel='preload'][as='style']").each(
      (_index: number, el: CheerioElement) => {
        const href = this.$(el).attr("href");
        if (href) {
          assets.push({
            originalUrl: href,
            localPath: this.getLocalPath(href),
            type: "css",
          });
          this.$(el).attr("href", this.getLocalPath(href));
        }
      }
    );

    // Rewrite script sources
    this.$("script[src]").each((_index: number, el: CheerioElement) => {
      const src = this.$(el).attr("src");
      if (src && !TRACKING_PATTERNS.some((p) => p.test(src))) {
        assets.push({
          originalUrl: src,
          localPath: this.getLocalPath(src),
          type: "js",
        });
        this.$(el).attr("src", this.getLocalPath(src));
      }
    });

    // Rewrite image sources
    this.$("img[src], source[srcset], picture source[srcset]").each(
      (_index: number, el: CheerioElement) => {
        const src = this.$(el).attr("src") ?? this.$(el).attr("srcset");
        if (src) {
          const urls = src.split(",").map(      (s: string) => s.trim().split(" ")[0]);
          for (const url of urls) {
            assets.push({
              originalUrl: url,
              localPath: this.getLocalPath(url),
              type: "image",
            });
          }
          // Use first URL as primary
          this.$(el).attr("src", this.getLocalPath(urls[0]));
        }
      }
    );

    // Rewrite link hrefs (for navigation)
    this.$("a[href]").each((_index: number, el: CheerioElement) => {
      const href = this.$(el).attr("href");
      if (href && !href.startsWith("#") && !href.startsWith("javascript:")) {
        try {
          const url = new URL(href, "http://example.com");
          // Keep internal links relative
          if (url.hostname === "example.com") {
            this.$(el).attr("href", url.pathname + url.search + url.hash);
          }
        } catch {
          // Invalid URL, keep as is
        }
      }
    });

    // Rewrite form actions
    this.$("form[action]").each((_index: number, el: CheerioElement) => {
      const action = this.$(el).attr("action");
      if (action) {
        try {
          const url = new URL(action, "http://example.com");
          if (url.hostname === "example.com") {
            this.$(el).attr("action", url.pathname + url.search);
          }
        } catch {
          // Invalid URL, keep as is
        }
      }
    });
  }

  private inlineCriticalCSS(): void {
    // Find critical CSS (above-the-fold)
    const criticalCss: string[] = [];

    this.$("link[rel='stylesheet']").each((_index: number, el: CheerioElement) => {
      const href = this.$(el).attr("href");
      if (href && !href.includes("print")) {
        criticalCss.push(`@import url("${this.getLocalPath(href)}");`);
        this.$(el).remove();
      }
    });

    if (criticalCss.length > 0) {
      const style = this.$("<style>").text(criticalCss.join("\n"));
      this.$("head").prepend(style);
    }
  }

  private cleanup(): void {
    // Remove empty elements
    this.$("div:empty, span:empty, p:empty, section:empty, article:empty")
      .each((_index: number, el: CheerioElement) => {
        if (!this.$(el).attr("class") && !this.$(el).attr("id")) {
          this.$(el).remove();
        }
      });

    // Remove comments
    this.$("*").contents().each((_index: number, node: CheerioElement) => {
      const n = node as { type?: string };
      if (n.type === "comment") {
        this.$(node).remove();
      }
    });
  }

  private getLocalPath(url: string): string {
    try {
      const parsed = new URL(url, "http://example.com");
      const pathname = parsed.pathname.replace(/^\//, "");
      return `assets/${pathname || "index.html"}`;
    } catch {
      return `assets/${url.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    }
  }
}