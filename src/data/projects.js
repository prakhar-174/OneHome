import rawProjects from "./projects.json";
import { DEFAULT_AS_OF_DATE, daysBetween } from "./dateUtils.js";

export const DOMAIN = "projects";

const CLIENT_ACTOR_RE = /\b(client|customer|stakeholder)\b/i;
const CLIENT_DEPENDENCY_RE =
  /\b(approval|sign-off|assets|access|credentials|feedback|content|review|confirmation|vpn|api key)\b/i;

function isBlockedOnClient(blockedReason = "") {
  return (
    CLIENT_ACTOR_RE.test(blockedReason) &&
    CLIENT_DEPENDENCY_RE.test(blockedReason)
  );
}

export function getAll() {
  return rawProjects;
}

/**
 * Returns raw project records tied to a single client.
 */
export function getByClient(clientId) {
  return rawProjects.filter((project) => project.clientId === clientId);
}

/**
 * Attention mapping rules for the Projects domain.
 *
 * Included records:
 * - "done" projects are excluded.
 * - "blocked" and "at-risk" projects always require attention.
 * - "on-track" projects are included only when overdue (dueDate < asOfDate) or
 *   due within 3 days so final handoff or slip checks surface in time.
 *
 * waitingOn reasoning:
 * - "client": A "blocked" project whose blockedReason explicitly names a
 *   client-side dependency (approval, sign-off, assets, credentials, access,
 *   feedback, review, etc.) — progress cannot resume until the client responds.
 * - "us": Internal "blocked" projects (engineering, infra, or team blockers
 *   where we owe the next step), all "at-risk" projects (delivery risk is ours
 *   to mitigate), and any overdue or due-soon "on-track" projects.
 *
 * ageInDays reasoning:
 * - If past dueDate, age is days overdue (asOfDate - dueDate).
 * - If still ahead of dueDate (e.g. a blocked or at-risk project flagged early),
 *   age is days elapsed in the current status (asOfDate - statusSince) so
 *   pre-deadline blockers still sort meaningfully by age instead of collapsing to 0.
 *
 * urgency reasoning:
 * - "high": overdue AND ("blocked", "at-risk", or >= 5d overdue); OR "blocked"
 *   for >= 10 days even before the due date.
 * - "medium": remaining "blocked" or "at-risk" projects; "on-track" 1–4d overdue.
 * - "low": "on-track" projects due in 0–3 days.
 */
export function getAttentionItems({
  records = rawProjects,
  asOfDate = DEFAULT_AS_OF_DATE,
} = {}) {
  return records
    .map((project) => {
      if (project.status === "done") {
        return null;
      }

      const daysPastDue = daysBetween(project.dueDate, asOfDate);
      const daysUntilDue = -daysPastDue;
      const isOverdue = daysPastDue > 0;

      if (project.status === "on-track" && daysUntilDue > 3) {
        return null;
      }

      const statusAge = Math.max(
        0,
        daysBetween(project.statusSince ?? project.dueDate, asOfDate)
      );
      const ageInDays = isOverdue ? daysPastDue : statusAge;

      const waitingOn =
        project.status === "blocked" && isBlockedOnClient(project.blockedReason)
          ? "client"
          : "us";

      let urgency = "low";
      if (
        (isOverdue &&
          (project.status === "blocked" ||
            project.status === "at-risk" ||
            daysPastDue >= 5)) ||
        (project.status === "blocked" && ageInDays >= 10)
      ) {
        urgency = "high";
      } else if (
        project.status === "blocked" ||
        project.status === "at-risk" ||
        (project.status === "on-track" && isOverdue)
      ) {
        urgency = "medium";
      }

      let title;
      if (project.status === "blocked") {
        title = `${project.name} — blocked: ${project.blockedReason}`;
      } else if (project.status === "at-risk") {
        title = `${project.name} — at risk (${project.progressPct}% complete)`;
      } else if (isOverdue) {
        title = `${project.name} — past due date (${project.progressPct}% complete)`;
      } else {
        title = `${project.name} — due in ${daysUntilDue}d (${project.progressPct}% complete)`;
      }

      return {
        id: project.id,
        domain: DOMAIN,
        clientId: project.clientId,
        title,
        waitingOn,
        urgency,
        ageInDays,
      };
    })
    .filter(Boolean);
}
