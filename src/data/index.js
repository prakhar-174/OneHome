import * as clients from "./clients.js";
import * as finance from "./finance.js";
import * as hiring from "./hiring.js";
import * as projects from "./projects.js";
import * as sales from "./sales.js";
import { DEFAULT_AS_OF_DATE } from "./dateUtils.js";

export { clients, finance, hiring, projects, sales, DEFAULT_AS_OF_DATE };

export const DOMAINS = [
  { key: "clients", label: "Clients", module: clients },
  { key: "projects", label: "Projects", module: projects },
  { key: "finance", label: "Finance", module: finance },
  { key: "hiring", label: "Hiring", module: hiring },
  { key: "sales", label: "Sales", module: sales },
];

const URGENCY_RANK = { high: 0, medium: 1, low: 2 };

/**
 * Unified Home feed: collects attention items across all 5 domains and sorts
 * strictly by urgency then ageInDays descending (never grouped by domain).
 */
export function getAllAttentionItems({ asOfDate = DEFAULT_AS_OF_DATE } = {}) {
  return DOMAINS.flatMap(({ module }) =>
    module.getAttentionItems({ asOfDate })
  ).sort((a, b) => {
    const urgencyDiff = URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency];
    if (urgencyDiff !== 0) {
      return urgencyDiff;
    }
    return b.ageInDays - a.ageInDays;
  });
}

/**
 * Unified Client Call snapshot: gathers raw records for one client across
 * all 5 domains without digging.
 */
export function getClientSnapshot(clientId) {
  return {
    client: clients.getClientById(clientId),
    projects: projects.getByClient(clientId),
    finance: finance.getByClient(clientId),
    hiring: hiring.getByClient(clientId),
    sales: sales.getByClient(clientId),
  };
}
