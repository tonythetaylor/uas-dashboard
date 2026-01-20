import React from "react";
import { Severity } from "../types";

export function FiltersBar({
  search,
  setSearch,
  minSeverity,
  setMinSeverity,
  showWhitelisted,
  setShowWhitelisted,
}: {
  search: string;
  setSearch: (v: string) => void;
  minSeverity: Severity;
  setMinSeverity: (v: Severity) => void;
  showWhitelisted: boolean;
  setShowWhitelisted: (v: boolean) => void;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
      <div className="text-sm font-semibold text-slate-900">Filters</div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search serial/model/status…"
          className="
            w-full rounded-xl px-3 py-2 text-sm
            text-slate-900 placeholder:text-slate-400
            ring-1 ring-slate-200 bg-white
            focus:outline-none focus:ring-slate-300
          "
        />

        <select
          value={minSeverity}
          onChange={(e) => setMinSeverity(e.target.value as Severity)}
          className="
            w-full rounded-xl px-3 py-2 text-sm
            text-slate-900
            ring-1 ring-slate-200 bg-white
            focus:outline-none focus:ring-slate-300
          "
        >
          <option value="info">Min severity: Info</option>
          <option value="low">Min severity: Low</option>
          <option value="medium">Min severity: Medium</option>
          <option value="high">Min severity: High</option>
          <option value="critical">Min severity: Critical</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-slate-900 select-none">
          <input
            type="checkbox"
            checked={showWhitelisted}
            onChange={(e) => setShowWhitelisted(e.target.checked)}
            className="
              h-4 w-4 rounded border-slate-300
              accent-slate-700
              focus:ring-slate-400
            "
          />
          Show whitelisted
        </label>
      </div>
    </div>
  );
}