import React from "react";
import { Alert } from "../types";
import { AlertRow } from "./AlertRow";

export function AlertsList({ items }: { items: Alert[] }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-900">Alerts</div>
          <div className="text-xs text-slate-500">Auto-generated from zone + severity rules</div>
        </div>
        <span className="text-xs text-slate-600">{items.length}</span>
      </div>

      <div className="mt-3 space-y-3 max-h-[34vh] overflow-auto pr-1">
        {items.map((a) => <AlertRow key={a.id} a={a} />)}
        {!items.length ? <div className="text-sm text-slate-600">No alerts yet.</div> : null}
      </div>
    </div>
  );
}