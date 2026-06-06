"use client";

import type { ReactNode } from "react";

type BarListProps = {
  entries: Array<[string, number] | [string, number, ReactNode]>;
  total: number;
};

export function BarList({ entries, total }: BarListProps) {
  if (entries.length === 0) {
    return <p className="emptyText">No data yet. Complete a session to draw this chart.</p>;
  }

  const safeTotal = Math.max(1, total);

  return (
    <div className="barList">
      {entries.map(([label, value, icon]) => (
        <div className="barRow" key={label}>
          <span>{icon && <>{icon}</>}{label}</span>
          <div>
            <span
              className="barFill"
              style={{ width: `${Math.max(8, (value / safeTotal) * 100)}%` }}
            />
          </div>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
