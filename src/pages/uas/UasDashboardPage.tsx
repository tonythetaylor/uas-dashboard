import React, { useMemo, useState } from "react";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { useMockUas } from "../../mock/mockUas";
import type { Severity } from "../../features/uas/types";

function cx(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ");
}

function fmt(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function UasDashboardPage() {
  // NOTE: stats shape must match what useMockUas returns. This page expects:
  // stats.total, stats.unknown, stats.highCritical, stats.inZones
  const {
    zones = [],
    detections = [],
    alerts = [],
    stats = { total: 0, unknown: 0, highCritical: 0, inZones: 0 },
    filterDetections,
    toggleWhitelist,
    simulateTick,
  } = useMockUas() as any;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showWhitelisted, setShowWhitelisted] = useState(true);
  const [minSeverity, setMinSeverity] = useState<Severity>("info");

  const filtered = useMemo(() => {
    if (!filterDetections) return detections;
    return filterDetections({ search, showWhitelisted, minSeverity });
  }, [filterDetections, detections, search, showWhitelisted, minSeverity]);

  const selected = useMemo(
    () => filtered.find((d: any) => d.id === selectedId) ?? null,
    [filtered, selectedId],
  );

  const right = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={simulateTick}
        className="rounded-xl px-3 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
        title="Simulate motion + optionally generate an alert"
      >
        Simulate Tick
      </button>
    </div>
  );

  return (
    <ConsoleLayout
      title="UAS Detection & Analysis Dashboard"
      subtitle="Walkthrough mode • Mock data • Ops Console"
      right={right}
    >
      <div className="flex h-full min-h-0 flex-col">
        {/* Stats */}
        <section className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl ring-1 ring-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600">Active Tracks</div>
            <div className="text-2xl font-semibold text-slate-900">
              {stats.total ?? stats.tracksTotal ?? detections.length}
            </div>
            <div className="text-xs text-slate-500">UAS currently tracked</div>
          </div>

          <div className="rounded-2xl ring-1 ring-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600">Unknown</div>
            <div className="text-2xl font-semibold text-slate-900">
              {stats.unknown ??
                stats.tracksUnknown ??
                detections.filter((d: any) => d.status === "unknown").length}
            </div>
            <div className="text-xs text-slate-500">Requires attention</div>
          </div>

          <div className="rounded-2xl ring-1 ring-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600">High/Critical</div>
            <div className="text-2xl font-semibold text-slate-900">
              {stats.highCritical ??
                stats.alertsHighCritical ??
                detections.filter(
                  (d: any) => d.severity === "high" || d.severity === "critical",
                ).length}
            </div>
            <div className="text-xs text-slate-500">Escalate per SOP</div>
          </div>

          <div className="rounded-2xl ring-1 ring-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600">In Zones</div>
            <div className="text-2xl font-semibold text-slate-900">
              {stats.inZones ??
                stats.tracksInZones ??
                detections.filter((d: any) => (d.zoneIds ?? []).length > 0).length}
            </div>
            <div className="text-xs text-slate-500">Inside configured regions</div>
          </div>
        </section>

        {/* Main */}
        <section className="mt-4 flex-1 min-h-0">
          <div className="rounded-2xl ring-1 ring-slate-200 bg-white overflow-hidden h-[calc(100dvh-220px)] flex min-h-0">
            {/* Left: list + filters */}
            <aside className="w-[360px] border-r border-slate-200 min-h-0 flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200">
                <div className="text-sm font-semibold text-slate-900">Tracks</div>
                <div className="text-xs text-slate-500">Search + severity + whitelist</div>
              </div>

              <div className="p-3 space-y-2 border-b border-slate-200">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by ID, model, serial..."
                  className="w-full rounded-xl px-3 py-2 text-sm ring-1 ring-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
                />

                <div className="flex items-center gap-2">
                  <select
                    value={minSeverity}
                    onChange={(e) => setMinSeverity(e.target.value as Severity)}
                    className="flex-1 rounded-xl px-3 py-2 text-sm ring-1 ring-slate-200 bg-white text-slate-900"
                  >
                    <option value="info">Min: info</option>
                    <option value="low">Min: low</option>
                    <option value="medium">Min: medium</option>
                    <option value="high">Min: high</option>
                    <option value="critical">Min: critical</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setShowWhitelisted((v) => !v)}
                    className={cx(
                      "rounded-xl px-3 py-2 text-sm font-semibold ring-1",
                      showWhitelisted
                        ? "bg-white ring-slate-200 text-slate-800"
                        : "bg-slate-900 ring-slate-900 text-white",
                    )}
                  >
                    {showWhitelisted ? "Show WL" : "Hide WL"}
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-auto p-2 space-y-1">
                {filtered.map((d: any) => {
                  const active = d.id === selectedId;
                  const isWhitelisted = d.status === "whitelisted";

                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedId(d.id)}
                      className={cx(
                        "w-full text-left rounded-2xl p-3 ring-1 transition",
                        active
                          ? "bg-slate-900 text-white ring-slate-900"
                          : "bg-white text-slate-800 ring-transparent hover:ring-slate-200 hover:bg-slate-50",
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{d.uasModel}</div>
                          <div
                            className={cx(
                              "text-xs truncate",
                              active ? "text-white/80" : "text-slate-500",
                            )}
                          >
                            {d.id} • {d.idLevel} • {d.status}
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <span
                            className={cx(
                              "text-[11px] font-semibold rounded-full px-2 py-1 ring-1",
                              active
                                ? "bg-white/10 text-white ring-white/10"
                                : "bg-slate-100 text-slate-700 ring-slate-200",
                            )}
                          >
                            {String(d.severity ?? "").toUpperCase()}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWhitelist?.(d.id);
                            }}
                            className={cx(
                              "text-[11px] font-semibold rounded-full px-2 py-1 ring-1",
                              isWhitelisted
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                : "bg-slate-100 text-slate-700 ring-slate-200",
                            )}
                            title="Toggle whitelist"
                          >
                            {isWhitelisted ? "WL" : "—"}
                          </button>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Center: "mock map" */}
            <div className="flex-1 min-w-0 min-h-0 flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Operational Map (Mock)
                  </div>
                  <div className="text-xs text-slate-500">
                    Click a track on the left to see details. Zones are listed for demo.
                  </div>
                </div>
                <div className="text-xs text-slate-500">{zones.length} zones</div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 gap-3 p-3 bg-slate-50">
                <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-4 overflow-auto">
                  <div className="text-xs font-semibold text-slate-500">ZONES</div>
                  <div className="mt-2 space-y-2">
                    {zones.map((z: any) => (
                      <div key={z.id} className="rounded-xl ring-1 ring-slate-200 p-3">
                        <div className="text-sm font-semibold text-slate-900">{z.name}</div>
                        <div className="text-xs text-slate-600">
                          Radius: {z.radiusM}m • Alert ≥ {z.alertThreshold}
                        </div>
                        <div className="text-xs text-slate-500">
                          Center: {z.center.lat.toFixed(4)}, {z.center.lon.toFixed(4)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-4 overflow-auto">
                  <div className="text-xs font-semibold text-slate-500">ALERTS</div>
                  <div className="mt-2 space-y-2">
                    {(alerts ?? []).map((a: any) => (
                      <div key={a.id} className="rounded-xl ring-1 ring-slate-200 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {a.title}
                          </div>
                          <span className="text-[11px] font-semibold rounded-full px-2 py-1 bg-slate-100 ring-1 ring-slate-200 text-slate-700">
                            {String(a.severity ?? "").toUpperCase()}
                          </span>
                        </div>

                        <div className="mt-1 text-xs text-slate-600">{a.message}</div>

                        <div className="mt-2 text-[11px] text-slate-500">
                          {typeof a.ts === "number" ? fmt(a.ts) : ""}
                          {a.detectionId ? ` • Track ${a.detectionId}` : ""}
                          {a.zoneName ? ` • ${a.zoneName}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Selected details */}
            <aside className="w-[420px] border-l border-slate-200 min-h-0 flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200">
                <div className="text-sm font-semibold text-slate-900">Selected Track</div>
                <div className="text-xs text-slate-500">
                  Telemetry + operator estimate + history
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-auto p-4">
                {selected ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl ring-1 ring-slate-200 p-4">
                      <div className="text-lg font-semibold text-slate-900">
                        {selected.uasModel}
                      </div>
                      <div className="text-sm text-slate-600">
                        {selected.id} • {selected.idLevel} • {selected.status}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                        <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-2">
                          Alt:{" "}
                          <span className="font-semibold">{selected.altitudeFt ?? "—"}ft</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-2">
                          Spd:{" "}
                          <span className="font-semibold">{selected.speedKts ?? "—"}kts</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-2">
                          Hdg:{" "}
                          <span className="font-semibold">{selected.headingDeg ?? "—"}°</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-2">
                          Rng:{" "}
                          <span className="font-semibold">{selected.rangeNm ?? "—"}nm</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl ring-1 ring-slate-200 p-4">
                      <div className="text-sm font-semibold text-slate-900">
                        Operator Estimate
                      </div>
                      {selected.operator ? (
                        <div className="mt-2 text-sm text-slate-700">
                          {selected.operator.lat.toFixed(4)},{" "}
                          {selected.operator.lon.toFixed(4)}
                          <div className="text-xs text-slate-500">
                            Confidence: {selected.operator.confidence}%
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 text-sm text-slate-500">N/A</div>
                      )}
                    </div>

                    <div className="rounded-2xl ring-1 ring-slate-200 p-4">
                      <div className="text-sm font-semibold text-slate-900">History</div>
                      <div className="mt-2 space-y-1 text-xs text-slate-700">
                        {selected.history?.length ? (
                          selected.history.slice(-10).map((h: any, idx: number) => (
                            <div key={idx} className="flex justify-between gap-3">
                              <span className="text-slate-500 tabular-nums">
                                {typeof h.ts === "number" ? fmt(h.ts) : ""}
                              </span>
                              <span className="tabular-nums">
                                {h.lat.toFixed(4)}, {h.lon.toFixed(4)}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="text-slate-500">No history captured.</div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                    Select a track from the left to view details.
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </ConsoleLayout>
  );
}