/**
 * Shared date helpers for pure, deterministic age calculations across all domains.
 * Defaults to the snapshot date the seed datasets were anchored against so
 * zero-argument getAttentionItems() calls remain pure and reproducible.
 */
export const DEFAULT_AS_OF_DATE = "2026-12-19";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcMidnight(dateInput) {
  if (typeof dateInput === "string") {
    const [year, month, day] = dateInput.slice(0, 10).split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  }
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/**
 * Signed whole-day difference: toDate - fromDate.
 * Positive when toDate is after fromDate.
 */
export function daysBetween(fromDate, toDate = DEFAULT_AS_OF_DATE) {
  return Math.round((toUtcMidnight(toDate) - toUtcMidnight(fromDate)) / MS_PER_DAY);
}

/**
 * Format a numeric amount with currency symbol and no decimals.
 */
export function formatCurrency(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
