import { load } from "cheerio";

const TRACKER_DOMAINS = [
  "google-analytics.com",
  "googletagmanager.com",
  "facebook.com",
  "connect.facebook.net",
  "adsense.google.com",
  "doubleclick.net",
  "googleadservices.com",
];

export interface SanitizeResult {
  html: string;
  removedTrackers: number;
  removedToolbar: boolean;
}

export class HtmlSanitizer {
  sanitize(html: string, domain: string): SanitizeResult {
    const $ = load(html);

    let removedTrackers = 0;
    let removedToolbar = false;

    // Remove Wayback Machine toolbar
    $("div#wm-ipp, div#wm-ipp-cancel, div#wm-ipp-close, a.wm-ipp-close, .wm-ipp").remove();
    removedToolbar = true;

    // Remove tracker scripts and iframes
    $("script, iframe, img").each((_, el) => {
      const src = $(el).attr("src") || "";
      if (TRACKER_DOMAINS.some((d) => src.includes(d))) {
        $(el).remove();
        removedTrackers++;
      }
    });

    // Remove tracker links
    $("a").each((_, el) => {
      const href = $(el).attr("href") || "";
      if (TRACKER_DOMAINS.some((d) => href.includes(d))) {
        $(el).remove();
        removedTrackers++;
      }
    });

    // Rewrite relative URLs to absolute
    $("a, link, script, img").each((_, el) => {
      const attr = $(el).is("a, link") ? "href" : "src";
      const val = $(el).attr(attr);
      if (val && !val.startsWith("http") && !val.startsWith("#") && !val.startsWith("data:")) {
        $(el).attr(attr, `https://${domain}${val}`);
      }
    });

    // Remove Wayback-specific attributes and comments
    $("*").each((_, el) => {
      const $el = $(el);
      $el.removeAttr("data-wmq").removeAttr("data-wm").removeAttr("web.archive.org");
    });

    return {
      html: $.html(),
      removedTrackers,
      removedToolbar,
    };
  }
}