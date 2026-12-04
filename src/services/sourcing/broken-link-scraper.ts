export interface BrokenLinkResult {
  domain: string;
  totalLinks: number;
  brokenLinks: number;
  links: Array<{
    url: string;
    status: number;
    broken: boolean;
  }>;
}

export class BrokenLinkScraper {
  async scrape(domain: string): Promise<BrokenLinkResult> {
    try {
      const res = await fetch(`https://${domain}`, {
        signal: AbortSignal.timeout(15000),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; DomainFinder/1.0)",
        },
      });

      if (!res.ok) {
        return {
          domain,
          totalLinks: 0,
          brokenLinks: 0,
          links: [],
        };
      }

      const html = await res.text();
      const links = this.extractLinks(html, domain);
      const checked = await this.checkLinks(links);

      return {
        domain,
        totalLinks: checked.length,
        brokenLinks: checked.filter((l) => l.broken).length,
        links: checked,
      };
    } catch {
      return {
        domain,
        totalLinks: 0,
        brokenLinks: 0,
        links: [],
      };
    }
  }

  private extractLinks(html: string, domain: string): string[] {
    const linkRegex = /<a\s+[^>]*href=["']([^"']+)["']/gi;
    const links: string[] = [];
    let match;

    while ((match = linkRegex.exec(html)) !== null) {
      let href = match[1];
      if (href.startsWith("//")) href = `https:${href}`;
      else if (href.startsWith("/")) href = `https://${domain}${href}`;
      else if (!href.startsWith("http")) continue;
      links.push(href);
    }

    return [...new Set(links)].slice(0, 50);
  }

  private async checkLinks(links: string[]): Promise<BrokenLinkResult["links"]> {
    const results = await Promise.all(
      links.map(async (url) => {
        try {
          const res = await fetch(url, {
            method: "HEAD",
            signal: AbortSignal.timeout(8000),
            redirect: "manual",
          });
          return {
            url,
            status: res.status,
            broken: res.status >= 400 || res.status === 0,
          };
        } catch {
          return { url, status: 0, broken: true };
        }
      })
    );

    return results;
  }
}