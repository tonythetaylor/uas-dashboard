import React from "react";
import { Alert } from "../types";
import { badgeSeverity, severityLabel } from "./UasBadges";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function AlertRow({ a }: { a: Alert }) {
  return (
    <div className="rounded-xl bg-white ring-1 ring-slate-200 p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeSeverity(a.severity)}`}>
              {severityLabel(a.severity)}
            </span>
            <div className="text-sm font-semibold text-slate-900">{a.title}</div>
          </div>
          <div className="mt-1 text-xs text-slate-600">{a.message}</div>
        </div>
        <div className="text-xs text-slate-500 whitespace-nowrap">{formatTime(a.ts)}</div>
      </div>
    </div>
  );
}