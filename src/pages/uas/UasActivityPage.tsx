import React, { useMemo } from "react";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { useMockUas } from "../../mock/mockUas";

function fmt(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function UasActivityPage() {
  const { detections, alerts, simulateTick } = useMockUas();

  const events = useMemo(() => {
    const a = (alerts ?? []).map((x) => ({
      type: "ALERT" as const,
      ts: x.ts, // number
      title: x.title,
      detail: x.message, // ✅ current Alert shape
    }));

    const d = (detections ?? []).map((x) => {
      const lastTs = x.history?.at(-1)?.ts ?? x.ts; // ✅ always a number
      return {
        type: "TRACK" as const,
        ts: lastTs,
        title: `${x.id} • ${x.uasModel}`,
        detail: `${x.severity.toUpperCase()} • ${x.status} • ${x.lat.toFixed(
          4,
        )}, ${x.lon.toFixed(4)}`,
      };
    });

    return [...a, ...d].sort((x, y) => y.ts - x.ts).slice(0, 30);
  }, [alerts, detections]);

  return (
    <ConsoleLayout
      title="Event Log"
      subtitle="Unified activity feed • Alerts + tracking updates"
      right={
        <button
          type="button"
          onClick={simulateTick}
          className="rounded-xl px-3 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
        >
          Simulate Tick
        </button>
      }
    >
      <div className="rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="text-sm font-semibold text-slate-900">Recent Events</div>
          <div className="text-xs text-slate-500">
            Walkthrough feed showing how operators scan what just happened.
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {events.map((e, idx) => (
            <div
              key={`${e.type}-${e.ts}-${idx}`}
              className="p-4 flex items-start justify-between gap-4 relative isolate translate-z-0 antialiased"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {e.title}
                </div>
                <div className="mt-1 text-sm text-slate-600">{e.detail}</div>
                <div className="mt-2 text-[11px] font-semibold text-slate-500">
                  {e.type}
                </div>
              </div>

              <div className="shrink-0 text-xs text-slate-500 tabular-nums">
                {fmt(e.ts)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </ConsoleLayout>
  );
}