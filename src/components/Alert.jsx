import { Icon } from "./Icons.jsx";

const ALERT_ICONS = {
  info: "info",
  warning: "warning",
  danger: "danger",
  success: "success",
};

export function Alert({
  variant = "info",
  title,
  children,
  action,
  onDismiss,
  className = "",
}) {
  const role =
    variant === "danger" || variant === "warning" ? "alert" : "status";
  const classes = ["oh-alert", `oh-alert--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} role={role}>
      <Icon
        name={ALERT_ICONS[variant] ?? "info"}
        size="md"
        className="oh-alert__icon"
      />
      <div className="oh-alert__content">
        {title ? <div className="oh-alert__title">{title}</div> : null}
        {children ? <div className="oh-alert__description">{children}</div> : null}
        {action ? <div className="oh-alert__action">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          className="oh-alert__dismiss"
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          <Icon name="close" size="sm" />
        </button>
      ) : null}
    </div>
  );
}
