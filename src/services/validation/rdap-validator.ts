export interface RdapResult {
  domain: string;
  available: boolean;
  registrar?: string;
  expiryDate?: string;
  creationDate?: string;
  error?: string;
}

export class RdapValidatorService {
  private readonly bootstrapServers = [
    "https://rdap.org",
    "https://rdap.verisign-grs.com",
    "https://rdap.nic.id",
  ];

  async validateBatch(domains: string[]): Promise<RdapResult[]> {
    const results: RdapResult[] = [];

    for (const domain of domains) {
      try {
        const result = await this.validateSingle(domain);
        results.push(result);
      } catch {
        results.push({
          domain,
          available: false,
          error: "RDAP lookup failed",
        });
      }
    }

    return results;
  }

  private async validateSingle(domain: string): Promise<RdapResult> {
    const rdapUrl = `https://rdap.org/domain/${encodeURIComponent(domain)}`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const res = await fetch(rdapUrl, {
        signal: controller.signal,
        headers: { Accept: "application/rdap+json" },
      });

      clearTimeout(timeout);

      if (!res.ok) {
        if (res.status === 404) {
          return { domain, available: true };
        }
        return { domain, available: false, error: `HTTP ${res.status}` };
      }

      const data = (await res.json()) as Record<string, unknown>;
      const events = data.events as Array<Record<string, unknown>> | undefined;
      const entities = data.entities as Array<Record<string, unknown>> | undefined;

      let registrar: string | undefined;
      if (entities && entities.length > 0) {
        const vcardArray = entities[0].vcardArray as unknown[] | undefined;
        const vcardItems = Array.isArray(vcardArray) ? vcardArray[1] : undefined;
        const vcardProps = Array.isArray(vcardItems) ? vcardItems[0] : undefined;
        registrar =
          vcardProps && typeof vcardProps === "object"
            ? (vcardProps as Record<string, unknown>).fn as string
            : undefined;
      }

      let expiryDate: string | undefined;
      let creationDate: string | undefined;
      if (events) {
        for (const ev of events) {
          if (ev.eventAction === "expiration") {
            expiryDate = ev.eventDate as string;
          }
          if (ev.eventAction === "registration") {
            creationDate = ev.eventDate as string;
          }
        }
      }

      return {
        domain,
        available: false,
        registrar,
        expiryDate,
        creationDate,
      };
    } catch {
      return { domain, available: false, error: "Timeout or network error" };
    }
  }
}