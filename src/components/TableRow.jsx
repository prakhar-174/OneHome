/**
 * Unified table container + row primitive shared across Home and Client Call.
 * Domain chrome never varies — pass neutral DomainLabel inside cells when needed.
 */
export function Table({ columns, caption, className = "", children }) {
  return (
    <div className={`oh-table-wrap${className ? ` ${className}` : ""}`}>
      <table className="oh-table">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        {columns ? (
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={col.align === "right" ? "oh-table__cell--numeric" : ""}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function TableRow({
  compact = false,
  interactive = false,
  selected = false,
  onSelect,
  className = "",
  children,
  ...props
}) {
  const isInteractive = interactive || Boolean(onSelect);
  const classes = [
    "oh-row",
    compact ? "oh-row--compact" : "",
    isInteractive ? "oh-row--interactive" : "",
    selected ? "oh-row--selected" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleKeyDown = (event) => {
    if (!onSelect) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <tr
      className={classes}
      tabIndex={isInteractive ? 0 : undefined}
      aria-selected={selected || undefined}
      onClick={onSelect}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      {...props}
    >
      {children}
    </tr>
  );
}
