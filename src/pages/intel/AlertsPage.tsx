import { useMemo, useState } from "react";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { useMockUas } from "../../mock/mockUas";
import type { Severity } from "../../features/uas/types";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function sevMeta(sev: Severity) {
  switch (sev) {
    case "critical":
      return { ring: "ring-red-500/30", bg: "bg-red-500/10", text: "text-red-700", label: "CRIT" };
    case "high":
      return { ring: "ring-orange-500/30", bg: "bg-orange-500/10", text: "text-orange-700", label: "HIGH" };
    case "medium":
      return { ring: "ring-yellow-500/30", bg: "bg-yellow-500/10", text: "text-yellow-700", label: "MED" };
    case "low":
      return { ring: "ring-blue-500/30", bg: "bg-blue-500/10", text: "text-blue-700", label: "LOW" };
    default:
      return { ring: "ring-slate-300", bg: "bg-slate-100", text: "text-slate-700", label: "INFO" };
  }
}

function SeverityPill({ sev }: { sev: Severity }) {
  const m = sevMeta(sev);
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
        m.bg,
        m.ring,
        m.text,
      )}
      title={`Severity: ${sev}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {m.label}
    </span>
  );
}

function fmtTs(ts: number) {
  const d = new Date(ts);
  return d.toLocaleString([], {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function AlertsPage() {
  const { alerts } = useMockUas();

  const [selectedId, setSelectedId] = useState<string | null>(alerts[0]?.id ?? null);
  const selected = useMemo(() => alerts.find((a) => a.id === selectedId) ?? null, [alerts, selectedId]);

  // “Queue feel”: newest first
  const queue = useMemo(() => [...alerts].sort((a, b) => b.ts - a.ts), [alerts]);

  return (
    <ConsoleLayout title="Alerts" subtitle="Queue for triage • acknowledge, assign, resolve">
      <div className="h-[calc(100dvh-140px)] min-h-0 grid grid-cols-12 gap-3">
        {/* LEFT: Queue */}
        <section className="col-span-12 lg:col-span-7 min-h-0 rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">Alert Queue</div>
                <div className="text-xs text-slate-500">Mock alerts with severity + track linkage</div>
              </div>
              <span className="text-[11px] font-semibold rounded-full px-2.5 py-1 ring-1 ring-slate-200 bg-slate-50 text-slate-700">
                {queue.length} in queue
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-auto divide-y divide-slate-200">
            {queue.map((a) => {
              const active = a.id === selectedId;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedId(a.id)}
                  className={cx(
                    "w-full text-left p-4 flex items-start justify-between gap-4 transition",
                    active ? "bg-slate-900 text-white" : "bg-white hover:bg-slate-50",
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className={cx("text-sm font-semibold truncate", active ? "text-white" : "text-slate-900")}>
                        {a.title}
                      </div>
                      <SeverityPill sev={a.severity} />
                    </div>

                    <div className={cx("mt-1 text-sm", active ? "text-white/80" : "text-slate-600")}>
                      {a.message}
                    </div>

                    <div className={cx("mt-2 flex flex-wrap gap-2 text-[11px]", active ? "text-white/80" : "text-slate-600")}>
                      <span className={cx("rounded-full px-2 py-0.5 ring-1", active ? "ring-white/20 bg-white/10" : "ring-slate-200 bg-slate-50")}>
                        ID: {a.id}
                      </span>

                      <span className={cx("rounded-full px-2 py-0.5 ring-1", active ? "ring-white/20 bg-white/10" : "ring-slate-200 bg-slate-50")}>
                        Track: {a.detectionId}
                      </span>

                      {a.zoneName ? (
                        <span className={cx("rounded-full px-2 py-0.5 ring-1", active ? "ring-white/20 bg-white/10" : "ring-slate-200 bg-slate-50")}>
                          Zone: {a.zoneName}
                        </span>
                      ) : null}

                      {a.rule ? (
                        <span className={cx("rounded-full px-2 py-0.5 ring-1", active ? "ring-white/20 bg-white/10" : "ring-slate-200 bg-slate-50")}>
                          Rule: {a.rule}
                        </span>
                      ) : null}

                      {typeof a.latencyMs === "number" ? (
                        <span className={cx("rounded-full px-2 py-0.5 ring-1", active ? "ring-white/20 bg-white/10" : "ring-slate-200 bg-slate-50")}>
                          Latency: {a.latencyMs}ms
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className={cx("text-xs", active ? "text-white/70" : "text-slate-500")}>{fmtTs(a.ts)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* RIGHT: Triage panel */}
        <aside className="col-span-12 lg:col-span-5 min-h-0 rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200">
            <div className="text-sm font-semibold text-slate-900">Triage</div>
            <div className="text-xs text-slate-500">Actions are mock right now (wire to real API later)</div>
          </div>

          <div className="p-4 flex-1 min-h-0 overflow-auto">
            {selected ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-lg font-semibold text-slate-900">{selected.title}</div>
                      <div className="mt-1 text-sm text-slate-600">{selected.message}</div>
                      <div className="mt-2 text-[11px] text-slate-500">
                        {fmtTs(selected.ts)} • {selected.id}
                      </div>
                    </div>
                    <SeverityPill sev={selected.severity} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                    onClick={() => alert("Mock: acknowledge")}
                  >
                    Acknowledge
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                    onClick={() => alert("Mock: assign")}
                  >
                    Assign
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                    onClick={() => alert("Mock: create incident")}
                  >
                    Create Incident
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-3 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
                    onClick={() => alert("Mock: resolve")}
                  >
                    Resolve
                  </button>
                </div>

                <div className="rounded-2xl ring-1 ring-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Linkage</div>
                  <div className="mt-2 text-sm text-slate-700">
                    Detection ID: <span className="font-semibold">{selected.detectionId}</span>
                  </div>
                  {selected.zoneName ? (
                    <div className="mt-1 text-sm text-slate-700">
                      Zone: <span className="font-semibold">{selected.zoneName}</span>
                    </div>
                  ) : null}
                  {selected.rule ? (
                    <div className="mt-1 text-sm text-slate-700">
                      Rule: <span className="font-semibold">{selected.rule}</span>
                    </div>
                  ) : null}
                  {selected.source ? (
                    <div className="mt-1 text-sm text-slate-700">
                      Source: <span className="font-semibold">{selected.source}</span>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                  Next: wire these buttons to your backend and persist ack/assign/resolve states. For now, the UI is shaped
                  like the real thing.
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                Select an alert from the queue.
              </div>
            )}
          </div>
        </aside>
      </div>
    </ConsoleLayout>
  );
}