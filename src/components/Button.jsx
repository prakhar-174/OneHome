import { Icon } from "./Icons.jsx";

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  iconOnly = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  const classes = [
    "oh-btn",
    `oh-btn--${variant}`,
    `oh-btn--${size}`,
    iconOnly ? "oh-btn--icon-only" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <span className="oh-spinner" aria-hidden="true" />
      ) : leadingIcon ? (
        <Icon name={leadingIcon} size={size === "sm" ? "sm" : "md"} />
      ) : null}
      {!iconOnly && children}
      {!loading && trailingIcon && !iconOnly ? (
        <Icon name={trailingIcon} size={size === "sm" ? "sm" : "md"} />
      ) : null}
    </button>
  );
}
