/**
 * Shared StatusTag — STRICTLY TWO states across all 5 domains:
 *   waitingOn="us"     -> "waiting on us"
 *   waitingOn="client" -> "waiting on client"
 *
 * Per projectcontext.md: never introduce domain-flavored variants
 * (no separate "Overdue", "Blocked", or "Stalled" tag styles).
 */
const STATUS_CONFIG = {
  us: {
    label: "waiting on us",
    className: "oh-status--us",
  },
  client: {
    label: "waiting on client",
    className: "oh-status--client",
  },
};

export function StatusTag({ waitingOn, className = "" }) {
  const config = STATUS_CONFIG[waitingOn] ?? STATUS_CONFIG.us;
  const classes = ["oh-status", config.className, className]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      <span className="oh-status__dot" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
