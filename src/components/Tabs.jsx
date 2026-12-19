import { useRef } from "react";

/**
 * Accessible Tabs with roving keyboard focus (ArrowLeft, ArrowRight, Home, End).
 */
export function Tabs({
  items,
  activeId,
  onChange,
  variant = "underline",
  ariaLabel,
  className = "",
}) {
  const tabRefs = useRef([]);

  const handleKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const next = items[nextIndex];
      onChange?.(next.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      className={`oh-tabs oh-tabs--${variant}${className ? ` ${className}` : ""}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item, index) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            className="oh-tab"
            onClick={() => onChange?.(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" ? (
              <span className="oh-tab__count">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
