export function Card({
  title,
  subtitle,
  action,
  footer,
  padding = "md",
  subtle = false,
  interactive = false,
  className = "",
  children,
  ...props
}) {
  const classes = [
    "oh-card",
    `oh-card--pad-${padding}`,
    subtle ? "oh-card--subtle" : "",
    interactive ? "oh-card--interactive" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const hasHeader = title || subtitle || action;

  return (
    <div className={classes} {...props}>
      {hasHeader ? (
        <div className="oh-card__header">
          <div>
            {title ? <h3 className="oh-card__title">{title}</h3> : null}
            {subtitle ? <p className="oh-card__subtitle">{subtitle}</p> : null}
          </div>
          {action ? <div className="oh-card__action">{action}</div> : null}
        </div>
      ) : null}
      <div className="oh-card__body">{children}</div>
      {footer ? <div className="oh-card__footer">{footer}</div> : null}
    </div>
  );
}
