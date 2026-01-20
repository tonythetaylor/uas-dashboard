import React from "react";

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
}) {
  return (
    <div
      className="
        rounded-2xl bg-white shadow-sm ring-1 ring-slate-200
        p-4 select-none
        transition-colors
      "
    >
      <div className="text-xs font-medium text-slate-700">
        {label}
      </div>

      <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
        {value}
      </div>

      {sub ? (
        <div className="mt-1 text-xs text-slate-500 truncate">
          {sub}
        </div>
      ) : null}
    </div>
  );
}