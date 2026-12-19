import { useId } from "react";
import { Icon } from "./Icons.jsx";

export function Input({
  id,
  label,
  hint,
  error,
  size = "md",
  leadingIcon,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  const inputClasses = [
    "oh-input",
    `oh-input--${size}`,
    leadingIcon ? "oh-input--with-icon" : "",
    error ? "oh-input--error" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="oh-field">
      {label ? (
        <label className="oh-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <div className="oh-input-wrap">
        {leadingIcon ? (
          <span className="oh-input-wrap__icon">
            <Icon name={leadingIcon} size="md" />
          </span>
        ) : null}
        <input
          id={inputId}
          className={inputClasses}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          {...props}
        />
      </div>
      {error ? (
        <span id={errorId} className="oh-field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={hintId} className="oh-field__hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
