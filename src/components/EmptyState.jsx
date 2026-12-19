import { Icon } from "./Icons.jsx";

export function EmptyState({
  icon = "inbox",
  title,
  description,
  action,
  compact = false,
  className = "",
}) {
  const classes = ["oh-empty", compact ? "oh-empty--compact" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <div className="oh-empty__icon">
        <Icon name={icon} size="lg" />
      </div>
      <h3 className="oh-empty__title">{title}</h3>
      {description ? (
        <p className="oh-empty__description">{description}</p>
      ) : null}
      {action ? <div className="oh-empty__action">{action}</div> : null}
    </div>
  );
}
