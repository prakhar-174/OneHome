import rawClients from "./clients.json";
import { DEFAULT_AS_OF_DATE, daysBetween } from "./dateUtils.js";

export const DOMAIN = "clients";

export function getAll() {
  return rawClients;
}

/**
 * Returns raw client records matching clientId (0 or 1 items) so every
 * domain exposes an identical array-returning getByClient(clientId) contract.
 */
export function getByClient(clientId) {
  return rawClients.filter((client) => client.id === clientId);
}

/**
 * Convenience lookup returning the single anchor client object or null.
 */
export function getClientById(clientId) {
  return rawClients.find((client) => client.id === clientId) ?? null;
}

/**
 * Attention mapping rules for the Clients domain.
 *
 * Included records:
 * - "at-risk" and "dormant" accounts always require attention.
 * - "active" accounts are included only when the client sent the last message
 *   and we have not responded for >= 2 days, OR when our last touchpoint is
 *   stale (>= 14 days with no reply). Healthy recently-contacted accounts stay
 *   out of the feed.
 *
 * waitingOn reasoning:
 * - "us": Any "at-risk" account (we own recovery outreach regardless of who
 *   wrote last), or any account where lastContact.by === "client" (they reached
 *   out and are waiting on our reply).
 * - "client": A "dormant" or stale "active" account where lastContact.by === "us"
 *   (we sent the last check-in and are waiting on the client to re-engage).
 *
 * urgency reasoning:
 * - "high": "at-risk" with age >= 7d or an unanswered client message; OR any
 *   account with an unanswered client message aged >= 10d.
 * - "medium": remaining "at-risk" accounts; "dormant" aged >= 30d; unanswered
 *   client messages aged 5–9d; stale "active" accounts aged >= 21d.
 * - "low": remaining "dormant" (< 30d), stale "active" (14–20d), and fresh
 *   unanswered client messages (2–4d).
 */
export function getAttentionItems({
  records = rawClients,
  asOfDate = DEFAULT_AS_OF_DATE,
} = {}) {
  return records
    .map((client) => {
      const ageInDays = Math.max(0, daysBetween(client.lastContact.date, asOfDate));
      const clientSpokeLast = client.lastContact.by === "client";

      const needsAttention =
        client.status === "at-risk" ||
        client.status === "dormant" ||
        (clientSpokeLast && ageInDays >= 2) ||
        ageInDays >= 14;

      if (!needsAttention) {
        return null;
      }

      const waitingOn =
        client.status === "at-risk" || clientSpokeLast ? "us" : "client";

      let urgency = "low";
      if (
        (client.status === "at-risk" && (ageInDays >= 7 || clientSpokeLast)) ||
        (clientSpokeLast && ageInDays >= 10)
      ) {
        urgency = "high";
      } else if (
        client.status === "at-risk" ||
        (client.status === "dormant" && ageInDays >= 30) ||
        (clientSpokeLast && ageInDays >= 5) ||
        (client.status === "active" && ageInDays >= 21)
      ) {
        urgency = "medium";
      }

      let title;
      if (client.status === "at-risk") {
        title = `Follow up with at-risk account: ${client.name}`;
      } else if (client.status === "dormant") {
        title =
          waitingOn === "us"
            ? `Reply to dormant account: ${client.name}`
            : `Awaiting re-engagement reply from ${client.name}`;
      } else if (waitingOn === "us") {
        title = `Reply to ${client.name} (${client.lastContact.channel})`;
      } else {
        title = `No reply from ${client.name} since last ${client.lastContact.channel}`;
      }

      return {
        id: client.id,
        domain: DOMAIN,
        clientId: client.id,
        title,
        waitingOn,
        urgency,
        ageInDays,
      };
    })
    .filter(Boolean);
}
