import { useEffect, useMemo, useRef, useState } from "react";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { useMockUas } from "../../mock/mockUas";
import { MapPanel } from "../../features/uas/components/MapPanel";

type Severity = "info" | "low" | "medium" | "high" | "critical";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function sevMeta(sev: Severity) {
  switch (sev) {
    case "critical":
      return { label: "CRIT", ring: "ring-red-500/30", bg: "bg-red-500/10", text: "text-red-700" };
    case "high":
      return { label: "HIGH", ring: "ring-orange-500/30", bg: "bg-orange-500/10", text: "text-orange-700" };
    case "medium":
      return { label: "MED", ring: "ring-yellow-500/30", bg: "bg-yellow-500/10", text: "text-yellow-700" };
    case "low":
      return { label: "LOW", ring: "ring-blue-500/30", bg: "bg-blue-500/10", text: "text-blue-700" };
    default:
      return { label: "INFO", ring: "ring-slate-300", bg: "bg-slate-100", text: "text-slate-700" };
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
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {m.label}
    </span>
  );
}

export default function UasMapPage() {
  const { zones, filterDetections, simulateTick } = useMockUas();

  // selection + console controls
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [followSelected, setFollowSelected] = useState(false);
  const [freeze, setFreeze] = useState(false);

  // minimal filters (so your "filtered" memo is valid)
  const [search] = useState("");
  const [showWhitelisted] = useState(true);
  const [minSeverity] = useState<Severity>("info");

  // live detections
  const liveDetections = useMemo(
    () => filterDetections({ search, showWhitelisted, minSeverity }),
    [filterDetections, search, showWhitelisted, minSeverity],
  );

  // --------------------------------------------
  // TRUE FREEZE: keep a snapshot while frozen
  // --------------------------------------------
  const frozenRef = useRef(liveDetections);

  useEffect(() => {
    if (!freeze) frozenRef.current = liveDetections;
  }, [freeze, liveDetections]);

  const detections = freeze ? frozenRef.current : liveDetections;

  // derived
  const selected = useMemo(
    () => detections.find((d) => d.id === selectedId) ?? null,
    [detections, selectedId],
  );

  const highCriticalCount = useMemo(
    () => detections.filter((d) => d.severity === "high" || d.severity === "critical").length,
    [detections],
  );

  // if selected disappears (freeze/unfreeze or data reshuffle), clear selection
  useEffect(() => {
    if (selectedId && !selected) setSelectedId(null);
  }, [selectedId, selected]);

  // --------------------------------------------
  // AUTO-SIM: make tracks move on their own
  // --------------------------------------------
  const [autoSim, setAutoSim] = useState(true);
  const [tickMs, setTickMs] = useState(900);

  useEffect(() => {
    if (!autoSim) return;
    if (freeze) return;

    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      // avoid wasting cycles when tab is hidden (optional but feels "right")
      if (document.visibilityState !== "visible") return;
      simulateTick();
    };

    // do one immediately so the page feels alive
    tick();

    const id = window.setInterval(tick, tickMs);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [autoSim, freeze, tickMs, simulateTick]);

  // --------------------------------------------
  // Real clock label (updates even if track count doesn't change)
  // --------------------------------------------
  const [nowLabel, setNowLabel] = useState(() => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date();
      setNowLabel(d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ConsoleLayout
      title="Live Map"
      subtitle="Map-first view • wall-display friendly • focus on track context and escalation"
      right={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-slate-200 bg-white text-slate-700">
            <span className={cx("h-2 w-2 rounded-full", freeze ? "bg-slate-400" : "bg-emerald-500")} />
            {freeze ? "FROZEN" : "LIVE"} • {nowLabel}
          </span>

          <button
            type="button"
            onClick={() => setFreeze((v) => !v)}
            className={cx(
              "rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition",
              freeze ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
            )}
            title="Freeze UI updates (visual stability)"
          >
            {freeze ? "Frozen" : "Freeze"}
          </button>

          <button
            type="button"
            onClick={() => setFollowSelected((v) => !v)}
            className={cx(
              "rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition",
              followSelected
                ? "bg-slate-900 text-white ring-slate-900"
                : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
            )}
            title="Follow selected track"
          >
            Follow
          </button>

          <button
            type="button"
            onClick={() => setAutoSim((v) => !v)}
            className={cx(
              "rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition",
              autoSim
                ? "bg-slate-900 text-white ring-slate-900"
                : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
            )}
            title="Auto-simulate incoming updates"
          >
            {autoSim ? "Auto: ON" : "Auto: OFF"}
          </button>

          <select
            value={tickMs}
            onChange={(e) => setTickMs(parseInt(e.target.value, 10))}
            className="hidden md:block rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900"
            title="Auto tick interval"
          >
            <option value={500}>Fast (0.5s)</option>
            <option value={900}>Normal (0.9s)</option>
            <option value={1500}>Slow (1.5s)</option>
          </select>

          <button
            type="button"
            onClick={() => {
              if (freeze) return;
              simulateTick();
            }}
            className="rounded-xl px-3 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
            title="Simulate an incoming update"
          >
            Simulate Tick
          </button>
        </div>
      }
    >
      <div className="h-[calc(100dvh-140px)] min-h-0 grid grid-cols-12 gap-3">
        {/* LEFT DOCK */}
        <aside className="col-span-12 lg:col-span-3 min-h-0 rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Tracks</div>
              <span className="text-[11px] font-semibold text-slate-600">{detections.length} total</span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-slate-200 bg-slate-50 text-slate-700">
                Escalate: {highCriticalCount}
              </span>
              <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-slate-200 bg-slate-50 text-slate-700">
                Zones: {zones.length}
              </span>
            </div>
          </div>

          <div className="p-3 flex-1 min-h-0 overflow-auto">
            <div className="space-y-2">
              {detections.map((d) => {
                const active = d.id === selectedId;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    className={cx(
                      "w-full text-left rounded-2xl ring-1 p-3 transition",
                      active
                        ? "bg-slate-900 text-white ring-slate-900"
                        : "bg-white text-slate-900 ring-slate-200 hover:bg-slate-50",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className={cx("text-sm font-semibold truncate", active && "text-white")}>
                          {d.uasModel}
                        </div>
                        <div className={cx("text-[11px] mt-0.5 opacity-80 truncate", active && "text-white/80")}>
                          {d.idLevel} • {d.status}
                        </div>
                      </div>
                      <SeverityPill sev={d.severity as Severity} />
                    </div>

                    <div className={cx("mt-2 text-[11px] opacity-80", active && "text-white/80")}>
                      {d.lat.toFixed(4)}, {d.lon.toFixed(4)} • {d.rangeNm} nm
                    </div>

                    <div className="mt-2 h-1.5 rounded-full bg-black/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-black/30"
                        style={{
                          width: `${Math.min(100, Math.max(10, d.operator?.confidence ?? 35))}%`,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-3 py-3 border-t border-slate-200 bg-white">
            <div className="text-[11px] text-slate-500">
              Tip: select a track then toggle <span className="font-semibold text-slate-700">Follow</span> to keep it centered.
            </div>
          </div>
        </aside>

        {/* MAP CANVAS */}
        <section className="col-span-12 lg:col-span-6 min-h-0 rounded-2xl ring-1 ring-slate-200 overflow-hidden bg-white flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">Operational Map</div>
                <div className="text-xs text-slate-500 truncate">
                  KSC region • click markers to select • zones are illustrative
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selected ? (
                  <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-slate-200 bg-slate-50 text-slate-700">
                    Selected: <span className="font-bold">{selected.uasModel}</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">No selection</span>
                )}
              </div>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 bg-slate-50">
            <MapPanel
              zones={zones}
              detections={detections.slice(0, 48)}
              selectedId={selectedId}
              onSelect={(id) => setSelectedId(id)}
              fill
              hideHeaderOnDesktop
              followSelected={followSelected}
              resizeDeps={[]}
            />

            {/* HUD chips */}
            <div className="absolute left-3 top-3 z-[20] flex flex-wrap gap-2">
              <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold bg-white/90 ring-1 ring-slate-200 text-slate-700">
                Mode: MAP
              </span>
              <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold bg-white/90 ring-1 ring-slate-200 text-slate-700">
                Follow: {followSelected ? "ON" : "OFF"}
              </span>
              <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold bg-white/90 ring-1 ring-slate-200 text-slate-700">
                Freeze: {freeze ? "ON" : "OFF"}
              </span>
              <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold bg-white/90 ring-1 ring-slate-200 text-slate-700">
                Auto: {autoSim ? "ON" : "OFF"}
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR */}
        <aside className="col-span-12 lg:col-span-3 min-h-0 rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200">
            <div className="text-sm font-semibold text-slate-900">Inspector</div>
            <div className="text-xs text-slate-500">Track details • escalation actions • operator estimate</div>
          </div>

          <div className="p-4 flex-1 min-h-0 overflow-auto">
            {selected ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-lg font-semibold text-slate-900">{selected.uasModel}</div>
                      <div className="text-sm text-slate-600">
                        {selected.id} • {selected.status}
                      </div>
                    </div>
                    <SeverityPill sev={selected.severity as Severity} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                      onClick={() => setFollowSelected(true)}
                      title="Center and follow this track"
                    >
                      Follow track
                    </button>
                    <button
                      type="button"
                      className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                      onClick={() => alert("Mock: create incident")}
                      title="Create an incident record (mock)"
                    >
                      Create incident
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl ring-1 ring-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Telemetry</div>
                  <div className="mt-2 text-sm text-slate-700">
                    Alt {selected.altitudeFt} ft • Spd {selected.speedKts} kts
                    <br />
                    Hdg {selected.headingDeg}° • VSpd {selected.verticalSpeedFpm} fpm
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">
                    {selected.lat.toFixed(4)}, {selected.lon.toFixed(4)} • Range {selected.rangeNm} nm
                  </div>
                </div>

                <div className="rounded-2xl ring-1 ring-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Operator estimate</div>
                  {selected.operator ? (
                    <div className="mt-2 text-sm text-slate-700">
                      {selected.operator.lat.toFixed(4)}, {selected.operator.lon.toFixed(4)}
                      <div className="mt-1 text-[11px] text-slate-500">Confidence {selected.operator.confidence}%</div>
                    </div>
                  ) : (
                    <div className="mt-2 text-sm text-slate-500">N/A</div>
                  )}
                </div>

                <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4">
                  <div className="text-sm font-semibold text-slate-900">Console notes</div>
                  <div className="mt-2 text-sm text-slate-600">
                    This area is perfect for SOP guidance, rules-hit explanation, and audit log entries.
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                Select a track from the left dock or click a marker on the map.
              </div>
            )}
          </div>
        </aside>
      </div>
    </ConsoleLayout>
  );
}