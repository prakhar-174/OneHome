import rawFinanceRecords from "./financeRecords.json";
import { DEFAULT_AS_OF_DATE, daysBetween, formatCurrency } from "./dateUtils.js";

export const DOMAIN = "finance";

export function getAll() {
  return rawFinanceRecords;
}

/**
 * Returns raw finance records (invoices and payments) tied to a single client.
 */
export function getByClient(clientId) {
  return rawFinanceRecords.filter((record) => record.clientId === clientId);
}

/**
 * Attention mapping rules for the Finance domain.
 *
 * Included records:
 * - "paid" records are excluded (settled).
 * - "overdue" and "draft" records always require attention.
 * - "pending" payments are always included (unreconciled/in-flight funds), and
 *   "pending" invoices are included when due within 5 days (upcoming collection).
 *   Future-dated pending invoices (> 5 days away) stay out of the feed.
 *
 * waitingOn reasoning:
 * - "client": An "overdue" invoice or a due-soon "pending" invoice — the invoice
 *   has already been issued and we are waiting on the client to remit payment.
 * - "us": Any "draft" record (we still need to finalize and send/post it), or
 *   any "overdue"/"pending" payment record (our finance team needs to release,
 *   clear, or reconcile the payment entry).
 *
 * ageInDays reasoning:
 * - "overdue": uses daysOverdue (falling back to asOfDate - dueDate).
 * - "draft" / "pending": uses days since issuedDate (falling back to 0 when
 *   not yet due) so unsent drafts and open invoices reflect their true age.
 *
 * urgency reasoning:
 * - "high": "overdue" with age >= 15d OR amount >= 25,000; OR "draft" sitting
 *   unsent for >= 10d.
 * - "medium": remaining "overdue" records; "draft" aged 4–9d; "pending" payment
 *   aged >= 5d; "pending" invoice due in <= 2d.
 * - "low": fresh "draft" (< 4d) and remaining "pending" records.
 */
export function getAttentionItems({
  records = rawFinanceRecords,
  asOfDate = DEFAULT_AS_OF_DATE,
} = {}) {
  return records
    .map((record) => {
      if (record.status === "paid") {
        return null;
      }

      const daysUntilDue = daysBetween(asOfDate, record.dueDate);
      if (
        record.status === "pending" &&
        record.type === "invoice" &&
        daysUntilDue > 5
      ) {
        return null;
      }

      const ageInDays =
        record.status === "overdue"
          ? (record.daysOverdue ?? Math.max(0, daysBetween(record.dueDate, asOfDate)))
          : Math.max(0, daysBetween(record.issuedDate ?? asOfDate, asOfDate));

      const waitingOn = record.status === "draft" || record.type === "payment"
        ? "us"
        : "client";

      let urgency = "low";
      if (
        (record.status === "overdue" &&
          (ageInDays >= 15 || record.amount >= 25000)) ||
        (record.status === "draft" && ageInDays >= 10)
      ) {
        urgency = "high";
      } else if (
        record.status === "overdue" ||
        (record.status === "draft" && ageInDays >= 4) ||
        (record.status === "pending" &&
          record.type === "payment" &&
          ageInDays >= 5) ||
        (record.status === "pending" &&
          record.type === "invoice" &&
          daysUntilDue <= 2)
      ) {
        urgency = "medium";
      }

      const label = record.reference ?? record.id.toUpperCase();
      const amountLabel = formatCurrency(record.amount, record.currency);

      let title;
      if (record.status === "overdue") {
        title =
          record.type === "invoice"
            ? `Overdue invoice ${label} (${amountLabel})`
            : `Overdue payment reconciliation ${label} (${amountLabel})`;
      } else if (record.status === "draft") {
        title = `Unsent draft ${record.type} ${label} (${amountLabel})`;
      } else if (record.type === "payment") {
        title = `Pending payment ${label} (${amountLabel})`;
      } else {
        title = `Invoice ${label} due in ${Math.max(0, daysUntilDue)}d (${amountLabel})`;
      }

      return {
        id: record.id,
        domain: DOMAIN,
        clientId: record.clientId,
        title,
        waitingOn,
        urgency,
        ageInDays,
      };
    })
    .filter(Boolean);
}
