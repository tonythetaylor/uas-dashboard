import React, { useMemo, useState } from "react";
import { DashboardShell } from "../components/DashboardShell";
import { StatCard } from "../components/StatCard";
import { MapPanel } from "../components/MapPanel";
import { FiltersBar } from "../components/FiltersBar";
import { DetectionsList } from "../components/DetectionsList";
import { AlertsList } from "../components/AlertsList";
import { SelectedPanel } from "../components/SelectedPanel";
import { Severity } from "../types";
import { useUasStream } from "../hooks/useUasStream";

export default function UasDashboardPage() {
  const {
    zones,
    alerts,
    stats,
    isLive,
    setIsLive,
    tickMs,
    setTickMs,
    toggleWhitelist,
    filterDetections,
  } = useUasStream();

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [showWhitelisted, setShowWhitelisted] = useState(true);
  const [minSeverity, setMinSeverity] = useState<Severity>("info");

  const filtered = useMemo(
    () => filterDetections({ search, showWhitelisted, minSeverity }),
    [filterDetections, search, showWhitelisted, minSeverity],
  );

  const selected = useMemo(
    () => filtered.find((d) => d.id === selectedId) ?? null,
    [filtered, selectedId],
  );

  const headerRight = (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setIsLive(!isLive)}
        className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 ${
          isLive
            ? "bg-emerald-600/10 text-emerald-700 ring-emerald-600/20"
            : "bg-slate-100 text-slate-700 ring-slate-200"
        }`}
      >
        {isLive ? "Live: ON" : "Live: OFF"}
      </button>

      <select
        value={tickMs}
        onChange={(e) => setTickMs(parseInt(e.target.value, 10))}
        className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900"
      >
        <option value={700}>Fast (0.7s)</option>
        <option value={1200}>Normal (1.2s)</option>
        <option value={2000}>Slow (2.0s)</option>
      </select>
    </div>
  );

  return (
    <DashboardShell
      title="UAS Detection & Analysis Dashboard"
      subtitle="KSC Mock Ops View • Live stream simulation • Mobile-first + Desktop"
      right={headerRight}
    >
      {/* This wrapper + min-h-0 is the key to “fit in viewport” layouts */}
      <div className="flex flex-col min-h-0 h-full">
        {/* Stats row: fixed height */}
        <section className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Active Tracks"
            value={stats.total}
            sub="UAS currently tracked"
          />
          <StatCard
            label="Unknown"
            value={stats.unknown}
            sub="Requires attention"
          />
          <StatCard
            label="High/Critical"
            value={stats.highCritical}
            sub="Escalate per SOP"
          />
          <StatCard
            label="In Zones"
            value={stats.inZones}
            sub="Inside configured regions"
          />
        </section>

        {/* Work area: takes remaining height on desktop, normal flow on mobile */}
        <section className="mt-4 grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1 min-h-0">
          {/* LEFT: map + selected (never overlap; map is fixed height already) */}
          <div className="xl:col-span-8 flex flex-col min-h-0">
            {/* Map is fixed-height inside MapPanel, so this stays shrink-safe */}
            <div className="shrink-0">
              <MapPanel
                zones={zones}
                detections={filtered.slice(0, 24)}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>

            {/* Selected should never overlap the map; just sits below.
                On desktop we allow it to shrink a bit if space is tight. */}
            <div className="mt-3 shrink-0">
              <SelectedPanel selected={selected} />
            </div>
          </div>

          {/* RIGHT: filters + lists share remaining height (lists scroll internally) */}
          <div className="xl:col-span-4 flex flex-col min-h-0">
            <div className="shrink-0">
              <FiltersBar
                search={search}
                setSearch={setSearch}
                minSeverity={minSeverity}
                setMinSeverity={setMinSeverity}
                showWhitelisted={showWhitelisted}
                setShowWhitelisted={setShowWhitelisted}
              />
            </div>

            {/* IMPORTANT: lists area must be min-h-0 so overflow works */}
            <div className="mt-3 flex-1 min-h-0 grid grid-rows-2 gap-3">
              <div className="min-h-0 overflow-auto">
                <DetectionsList
                  items={filtered}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onToggleWhitelist={toggleWhitelist}
                />
              </div>

              <div className="min-h-0 overflow-auto">
                <AlertsList items={alerts} />
              </div>
            </div>
          </div>
        </section>

        {/* Footer: keep on mobile; on desktop it causes viewport clipping */}
        <footer className="mt-4 text-xs text-slate-500 xl:hidden">
          Frontend-only mock stream. Swap the hook to SSE/WebSocket later without
          changing components.
        </footer>
      </div>
    </DashboardShell>
  );
}