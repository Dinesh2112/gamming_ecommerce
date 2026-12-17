import React from "react";
import "./AstryxPrimitives.css";

export default function SegmentedControl({
  items,
  value,
  onChange,
  ariaLabel = "Filter options",
  className = "",
}) {
  return (
    <div
      className={`astryx-segmented no-scrollbar ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        const Icon = item.icon;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={`astryx-seg-btn ${isActive ? "is-active" : ""}`}
          >
            {Icon && <Icon size={15} strokeWidth={1.6} aria-hidden="true" />}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
