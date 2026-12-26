import type { CSSProperties } from "react";

interface StatsBarProps {
  value: number;
  max: number;
}

export function StatsBar({ value, max }: StatsBarProps) {
  const share = max > 0 ? value / max : 0;
  return (
    <span
      aria-hidden
      className="stats-bar"
      style={{ "--share": share } as CSSProperties}
    />
  );
}
