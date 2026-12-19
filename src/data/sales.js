import rawDeals from "./salesDeals.json";
import { DEFAULT_AS_OF_DATE, daysBetween, formatCurrency } from "./dateUtils.js";

export const DOMAIN = "sales";

export function getAll() {
  return rawDeals;
}

/**
 * Returns raw sales deals tied to a single client.
 */
export function getByClient(clientId) {
  return rawDeals.filter((deal) => deal.clientId === clientId);
}

/**
 * Attention mapping rules for the Sales domain.
 *
 * Included records:
 * - "won" and "lost" deals are excluded (closed outcomes).
 * - "proposal" and "negotiation" deals are included when daysInStage >= 3, past
 *   closeDate, or closing within 7 days.
 * - "prospecting" deals are included only when stalled (daysInStage >= 10) or
 *   approaching closeDate (<= 7 days).
 *
 * waitingOn reasoning:
 * - "client": "proposal" and "negotiation" deals — pricing, scope, or contract
 *   terms are with the client for review, redlines, or final signature.
 * - "us": "prospecting" deals — discovery, qualification, and follow-up
 *   outreach are owned by our sales team.
 *
 * urgency reasoning:
 * - "high": "negotiation" with daysInStage >= 10 OR past closeDate; "proposal"
 *   stalled >= 14 days; OR late-stage deals >= $100k closing within 7 days.
 * - "medium": remaining "negotiation" deals; "proposal" aged 7–13 days;
 *   "prospecting" aged >= 14 days; OR any active deal past closeDate.
 * - "low": "proposal" aged 3–6 days and remaining included "prospecting" deals.
 */
export function getAttentionItems({
  records = rawDeals,
  asOfDate = DEFAULT_AS_OF_DATE,
} = {}) {
  return records
    .map((deal) => {
      if (deal.stage === "won" || deal.stage === "lost") {
        return null;
      }

      const daysUntilClose = daysBetween(asOfDate, deal.closeDate);
      const isPastClose = daysUntilClose < 0;
      const ageInDays = Math.max(0, deal.daysInStage);

      const isLateStage =
        deal.stage === "proposal" || deal.stage === "negotiation";

      const needsAttention = isLateStage
        ? ageInDays >= 3 || isPastClose || daysUntilClose <= 7
        : ageInDays >= 10 || daysUntilClose <= 7;

      if (!needsAttention) {
        return null;
      }

      const waitingOn = isLateStage ? "client" : "us";

      let urgency = "low";
      if (
        (deal.stage === "negotiation" && (ageInDays >= 10 || isPastClose)) ||
        (deal.stage === "proposal" && ageInDays >= 14) ||
        (isLateStage && deal.value >= 100000 && daysUntilClose <= 7)
      ) {
        urgency = "high";
      } else if (
        deal.stage === "negotiation" ||
        (deal.stage === "proposal" && ageInDays >= 7) ||
        (deal.stage === "prospecting" && ageInDays >= 14) ||
        isPastClose
      ) {
        urgency = "medium";
      }

      const valueLabel = formatCurrency(deal.value, "USD");
      const dealLabel = deal.name ?? deal.id.toUpperCase();

      let title;
      if (deal.stage === "negotiation") {
        title =
          ageInDays >= 10 || isPastClose
            ? `Negotiation stalled: ${dealLabel} (${valueLabel})`
            : `Awaiting sign-off: ${dealLabel} (${valueLabel})`;
      } else if (deal.stage === "proposal") {
        title = `Proposal awaiting reply: ${dealLabel} (${valueLabel})`;
      } else {
        title = `Follow up on deal: ${dealLabel} (${valueLabel})`;
      }

      return {
        id: deal.id,
        domain: DOMAIN,
        clientId: deal.clientId,
        title,
        waitingOn,
        urgency,
        ageInDays,
      };
    })
    .filter(Boolean);
}
