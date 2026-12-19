import rawRequisitions from "./hiringRequisitions.json";

export const DOMAIN = "hiring";

export function getAll() {
  return rawRequisitions;
}

/**
 * Returns raw hiring requisitions tied to a single client.
 */
export function getByClient(clientId) {
  return rawRequisitions.filter((req) => req.clientId === clientId);
}

/**
 * Attention mapping rules for the Hiring domain.
 *
 * Included records:
 * - "closed" requisitions are excluded.
 * - "offer" requisitions always require attention (time-sensitive close).
 * - "interviewing" requisitions are included when urgent === true OR stalled
 *   for >= 5 days in stage.
 * - "sourcing" requisitions are included when urgent === true OR stalled for
 *   >= 10 days in stage.
 *
 * waitingOn reasoning:
 * - "client": "offer" stage requisitions — the offer is extended outside our
 *   recruiting team, awaiting external client/candidate sign-off.
 * - "us": "sourcing" and "interviewing" requisitions — our team owes candidate
 *   pipeline sourcing, interview scheduling, or panel feedback.
 *
 * urgency reasoning:
 * - "high": (urgent && ("offer" || daysInStage >= 7)), OR ("offer" &&
 *   daysInStage >= 7), OR any active requisition stalled >= 18 days.
 * - "medium": remaining urgent requisitions; remaining "offer" stage;
 *   "interviewing" >= 8 days; "sourcing" >= 14 days.
 * - "low": non-urgent "interviewing" (5–7d) and "sourcing" (10–13d).
 */
export function getAttentionItems({ records = rawRequisitions } = {}) {
  return records
    .map((req) => {
      if (req.stage === "closed") {
        return null;
      }

      const needsAttention =
        req.stage === "offer" ||
        (req.stage === "interviewing" && (req.urgent || req.daysInStage >= 5)) ||
        (req.stage === "sourcing" && (req.urgent || req.daysInStage >= 10));

      if (!needsAttention) {
        return null;
      }

      const ageInDays = Math.max(0, req.daysInStage);
      const waitingOn = req.stage === "offer" ? "client" : "us";

      let urgency = "low";
      if (
        (req.urgent && (req.stage === "offer" || ageInDays >= 7)) ||
        (req.stage === "offer" && ageInDays >= 7) ||
        ageInDays >= 18
      ) {
        urgency = "high";
      } else if (
        req.urgent ||
        req.stage === "offer" ||
        (req.stage === "interviewing" && ageInDays >= 8) ||
        (req.stage === "sourcing" && ageInDays >= 14)
      ) {
        urgency = "medium";
      }

      let title;
      if (req.stage === "offer") {
        title = `Offer pending: ${req.role} (${req.candidateName ?? "candidate"})`;
      } else if (req.stage === "interviewing") {
        title = `Interview stalled: ${req.role} (${req.candidateName ?? "pipeline"})`;
      } else {
        title = req.candidateName
          ? `Sourcing needed: ${req.role} (${req.candidateName})`
          : `Sourcing needed: ${req.role}`;
      }

      return {
        id: req.id,
        domain: DOMAIN,
        clientId: req.clientId,
        title,
        waitingOn,
        urgency,
        ageInDays,
      };
    })
    .filter(Boolean);
}
