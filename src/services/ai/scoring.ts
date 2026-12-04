export interface ScoreFactors {
  referringDomains: number;
  cleanScore: number;
  snapshotsCount: number;
  firstSeenYear?: number;
  domainAgeYears: number;
  purchasePriceUsd?: number;
  riskFlags: string[];
}

export interface ScoreResult {
  subScores: {
    backlink: number;
    cleanliness: number;
    wayback: number;
    age: number;
    cost: number;
  };
  totalScore: number;
  autoDisqualified: boolean;
  autoShortlisted: boolean;
  shortlistThreshold: number;
}

export class ScoringService {
  private readonly defaultThreshold = 75;

  calculateScore(
    factors: ScoreFactors,
    shortlistThreshold: number = this.defaultThreshold
  ): ScoreResult {
    const {
      referringDomains,
      cleanScore,
      snapshotsCount,
      firstSeenYear,
      domainAgeYears,
      purchasePriceUsd,
      riskFlags,
    } = factors;

    const heavyFlags = ["MALWARE", "GAMBLING", "ADULT", "PBN_SPAM"];
    const hasHeavyFlag = riskFlags.some((f) =>
      heavyFlags.includes(f)
    );

    let autoDisqualified = false;
    let autoShortlisted = false;

    if (hasHeavyFlag) {
      autoDisqualified = true;
    }

    const backlink = Math.min(
      100,
      (100 * Math.log10(1 + referringDomains)) / Math.log10(1 + 500)
    );

    const cleanliness = Math.max(0, Math.min(100, cleanScore));

    const firstSeenScore = firstSeenYear
      ? new Date().getFullYear() - firstSeenYear > 10
        ? 100
        : Math.min(100, (new Date().getFullYear() - firstSeenYear) / 10 * 100)
      : 0;
    const wayback = Math.min(
      100,
      (snapshotsCount / 5) * 20 + firstSeenScore
    );

    const age = Math.min(100, (domainAgeYears / 15) * 100);

    let cost = 100;
    if (purchasePriceUsd !== undefined) {
      if (purchasePriceUsd <= 12) {
        cost = 100;
      } else if (purchasePriceUsd >= 30) {
        cost = 0;
      } else {
        cost = 100 - ((purchasePriceUsd - 12) / 18) * 100;
      }
    }

    const weights = {
      backlink: 30,
      cleanliness: 25,
      wayback: 20,
      age: 15,
      cost: 10,
    };

    const totalScore = Math.round(
      backlink * (weights.backlink / 100) +
        cleanliness * (weights.cleanliness / 100) +
        wayback * (weights.wayback / 100) +
        age * (weights.age / 100) +
        cost * (weights.cost / 100)
    );

    if (!autoDisqualified) {
      const available = factors.riskFlags.length === 0;
      if (available && totalScore >= shortlistThreshold) {
        autoShortlisted = true;
      }
    }

    return {
      subScores: { backlink, cleanliness, wayback, age, cost },
      totalScore,
      autoDisqualified,
      autoShortlisted,
      shortlistThreshold,
    };
  }
}