// MobileTabs.tsx
import React from "react";

export type MobileTab = "tracks" | "alerts" | "filters" | "selected";

export function MobileTabs({
  active,
  onChange,
  counts,
}: {
  active: MobileTab;
  onChange: (t: MobileTab) => void;
  counts: { tracks: number; alerts: number };
}) {
  const Btn = ({
    id,
    label,
    badge,
  }: {
    id: MobileTab;
    label: string;
    badge?: number;
  }) => (
    <button
      type="button"
      onClick={() => onChange(id)}
      className={[
        "flex-1 rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition",
        active === id
          ? "bg-slate-900 text-white ring-slate-900"
          : "bg-white text-slate-700 ring-slate-200",
      ].join(" ")}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {label}
        {typeof badge === "number" ? (
          <span
            className={[
              "inline-flex min-w-6 items-center justify-center rounded-full px-2 py-0.5 text-[11px]",
              active === id ? "bg-white/20" : "bg-slate-100",
            ].join(" ")}
          >
            {badge}
          </span>
        ) : null}
      </span>
    </button>
  );

  return (
    <div className="grid grid-cols-4 gap-2">
      <Btn id="tracks" label="Tracks" badge={counts.tracks} />
      <Btn id="alerts" label="Alerts" badge={counts.alerts} />
      <Btn id="filters" label="Filters" />
      <Btn id="selected" label="Selected" />
    </div>
  );
}