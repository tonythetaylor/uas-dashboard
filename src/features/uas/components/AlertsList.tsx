import React from "react";
import { Alert } from "../types";
import { AlertRow } from "./AlertRow";

export function AlertsList({
  items,
  title = "Alerts",
  subtitle = "Auto-generated from zone + severity rules",
}: {
  items: Alert[];
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          <div className="text-xs text-slate-500">{subtitle}</div>
        </div>
        <span className="text-xs text-slate-600">{items.length}</span>
      </div>

      {/* Rows (NO max-height, NO internal scrolling) */}
      <div className="mt-3 space-y-3 min-h-0">
        {items.map((a) => (
          <AlertRow key={a.id} a={a} />
        ))}

        {!items.length ? (
          <div className="text-sm text-slate-600">No alerts yet.</div>
        ) : null}
      </div>
    </div>
  );
}