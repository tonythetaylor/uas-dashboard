import React, { useMemo, useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { DashboardShell } from "../components/DashboardShell";
import { StatCard } from "../components/StatCard";
import { MapPanel } from "../components/MapPanel";
import { FiltersBar } from "../components/FiltersBar";
import { DetectionsList } from "../components/DetectionsList";
import { AlertsList } from "../components/AlertsList";
import { SelectedPanel } from "../components/SelectedPanel";
import { LeftNav } from "../../../nav/LeftNav";

import { Severity } from "../types";
import { useUasStream } from "../hooks/useUasStream";
import { buildNavGroups } from "../../../nav/navConfig";

// ✅ IMPORTANT: fix this path to match your project
// Likely: src/nav/navConfig.tsx -> "../nav/navConfig"

type DrawerTab = "detections" | "alerts" | "filters";
type SheetState = "closed" | "peek" | "full";

const DRAWER_W = 420; // px
const SHEET_PEEK = 180; // px
const SHEET_FULL = 420; // px

// Local storage keys (persist shell UX)
const LS = {
  navCollapsed: "uas.navCollapsed",
  drawerOpen: "uas.drawerOpen",
  drawerTab: "uas.drawerTab",
  sheetState: "uas.sheetState",
};

// small class join helper
function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

// storage helpers (safe)
function readBool(key: string, fallback: boolean) {
  try {
    const v = localStorage.getItem(key);
    if (v == null) return fallback;
    return v === "true";
  } catch {
    return fallback;
  }
}
function readStr<T extends string>(key: string, fallback: T) {
  try {
    const v = localStorage.getItem(key);
    return (v as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function TabButton({
  active,
  onClick,
  children,
  title,
  size = "sm",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
  size?: "sm" | "xs";
}) {
  const base =
    size === "xs"
      ? "rounded-xl px-3 py-2 text-[11px] font-semibold ring-1 shadow-sm"
      : "rounded-xl px-3 py-2 text-xs font-semibold ring-1";

  return (
    <button
      onClick={onClick}
      title={title}
      className={cx(
        base,
        "transition",
        active
          ? "bg-slate-900 text-white ring-slate-900"
          : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
      )}
      type="button"
    >
      {children}
    </button>
  );
}

function ConsoleTabs({
  tab,
  setTab,
  counts,
  variant,
}: {
  tab: DrawerTab;
  setTab: (t: DrawerTab) => void;
  counts: { tracks: number; alerts: number };
  variant: "hud" | "panel";
}) {
  const isHud = variant === "hud";
  const size = isHud ? "xs" : "sm";

  return (
    <div className="grid grid-cols-3 gap-2">
      <TabButton
        size={size}
        active={tab === "detections"}
        onClick={() => setTab("detections")}
        title={isHud ? "Tracks (T)" : undefined}
      >
        Tracks{" "}
        {!isHud ? (
          <span className="ml-1 text-[11px] opacity-80">({counts.tracks})</span>
        ) : null}
      </TabButton>

      <TabButton
        size={size}
        active={tab === "alerts"}
        onClick={() => setTab("alerts")}
        title={isHud ? "Alerts (A)" : undefined}
      >
        Alerts{" "}
        {!isHud ? (
          <span className="ml-1 text-[11px] opacity-80">({counts.alerts})</span>
        ) : null}
      </TabButton>

      <TabButton
        size={size}
        active={tab === "filters"}
        onClick={() => setTab("filters")}
        title={isHud ? "Filters (F)" : undefined}
      >
        Filters
      </TabButton>
    </div>
  );
}

function PanelHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-slate-900 truncate">
          {title}
        </div>
        {subtitle ? (
          <div className="text-xs text-slate-500 truncate">{subtitle}</div>
        ) : null}
      </div>
      {right}
    </div>
  );
}

export default function UasDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();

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

  // -------------------------
  // Persisted shell state
  // -------------------------
  const [navCollapsed, setNavCollapsed] = useState(() =>
    readBool(LS.navCollapsed, false),
  );
  const [drawerOpen, setDrawerOpen] = useState(() =>
    readBool(LS.drawerOpen, true),
  );
  const [drawerTab, setDrawerTab] = useState<DrawerTab>(() =>
    readStr(LS.drawerTab, "detections"),
  );
  const [sheetState, setSheetState] = useState<SheetState>(() =>
    readStr(LS.sheetState, "closed"),
  );

  useEffect(() => {
    try {
      localStorage.setItem(LS.navCollapsed, String(navCollapsed));
      localStorage.setItem(LS.drawerOpen, String(drawerOpen));
      localStorage.setItem(LS.drawerTab, String(drawerTab));
      localStorage.setItem(LS.sheetState, String(sheetState));
    } catch {
      // ignore storage errors
    }
  }, [navCollapsed, drawerOpen, drawerTab, sheetState]);

  // -------------------------
  // Selection + filters state
  // -------------------------
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [showWhitelisted, setShowWhitelisted] = useState(true);
  const [minSeverity, setMinSeverity] = useState<Severity>("info");

  // -------------------------
  // Derived state
  // -------------------------
  const filtered = useMemo(
    () => filterDetections({ search, showWhitelisted, minSeverity }),
    [filterDetections, search, showWhitelisted, minSeverity],
  );

  const selected = useMemo(
    () => filtered.find((d) => d.id === selectedId) ?? null,
    [filtered, selectedId],
  );

  // If selection disappears (filters changed, stream changed), auto-close
  useEffect(() => {
    if (selectedId && !selected) {
      setSelectedId(null);
      setSheetState("closed");
    }
  }, [selectedId, selected]);

  const drawerWidth = drawerOpen ? DRAWER_W : 0;

  const sheetHeight =
    sheetState === "closed"
      ? 0
      : sheetState === "peek"
        ? SHEET_PEEK
        : SHEET_FULL;

  const isSelectedPanelOpen = selected != null && sheetState !== "closed";

  // Example: treat high/critical alerts as “open incidents” for now
  const openIncidentsCount = useMemo(() => {
    return alerts.filter(
      (a) => a.severity === "high" || a.severity === "critical",
    ).length;
  }, [alerts]);
  const [followSelected, setFollowSelected] = useState(false);
  // -------------------------
  // Active nav based on URL
  // -------------------------
  const activeNav = useMemo(() => {
    const p = location.pathname;
    if (p.startsWith("/uas/activity")) return "activity";
    if (p.startsWith("/uas/map")) return "map";
    if (p.startsWith("/uas")) return "uas";
    if (p.startsWith("/incidents")) return "incidents";
    if (p.startsWith("/alerts")) return "alerts";
    if (p.startsWith("/reports")) return "reports";
    if (p.startsWith("/filters")) return "rules";
    if (p.startsWith("/settings")) return "settings";
    return "uas";
  }, [location.pathname]);

  const navGroups = useMemo(() => {
    return buildNavGroups({
      alertsCount: alerts.length,
      openIncidentsCount,
      highCriticalCount: stats.highCritical,
    });
  }, [alerts.length, openIncidentsCount, stats.highCritical]);

  // -------------------------
  // Actions
  // -------------------------
  const openDrawer = useCallback((tab?: DrawerTab) => {
    if (tab) setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  const toggleDrawer = useCallback(() => {
    setDrawerOpen((v) => !v);
  }, []);

  const openSelectedPeek = useCallback((id?: string) => {
    if (!id) return;
    setSelectedId(id);
    setSheetState("peek");
  }, []);

  const openSelectedFull = useCallback((id?: string) => {
    if (!id) return;
    setSelectedId(id);
    setSheetState("full");
  }, []);

  const closeSelected = useCallback(() => {
    setSheetState("closed");
    setSelectedId(null);
  }, []);

  // -------------------------
  // Keyboard shortcuts
  // -------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        (t as any)?.isContentEditable
      )
        return;

      if (e.key === "Escape") {
        if (sheetState !== "closed" || selectedId) closeSelected();
        else if (drawerOpen) setDrawerOpen(false);
        return;
      }

      const k = e.key.toLowerCase();
      if (k === "c") toggleDrawer();
      if (k === "t") openDrawer("detections");
      if (k === "a") openDrawer("alerts");
      if (k === "f") openDrawer("filters");
      if (k === "s" && selectedId)
        setSheetState((s) => (s === "peek" ? "full" : "peek"));
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    drawerOpen,
    sheetState,
    selectedId,
    closeSelected,
    openDrawer,
    toggleDrawer,
  ]);

  // -------------------------
  // Header right controls
  // -------------------------
  const headerRight = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setIsLive(!isLive)}
        className={cx(
          "rounded-xl px-3 py-2 text-xs font-semibold ring-1",
          isLive
            ? "bg-emerald-600/10 text-emerald-700 ring-emerald-600/20"
            : "bg-slate-100 text-slate-700 ring-slate-200",
        )}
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

  const counts = useMemo(
    () => ({ tracks: filtered.length, alerts: alerts.length }),
    [filtered.length, alerts.length],
  );

  const drawerBody = useMemo(() => {
    if (drawerTab === "filters") {
      return (
        <FiltersBar
          search={search}
          setSearch={setSearch}
          minSeverity={minSeverity}
          setMinSeverity={setMinSeverity}
          showWhitelisted={showWhitelisted}
          setShowWhitelisted={setShowWhitelisted}
        />
      );
    }

    if (drawerTab === "detections") {
      return (
        <DetectionsList
          items={filtered}
          selectedId={selectedId}
          onSelect={(id) => openSelectedFull(id)}
          onToggleWhitelist={toggleWhitelist}
        />
      );
    }

    return <AlertsList items={alerts} />;
  }, [
    drawerTab,
    search,
    minSeverity,
    showWhitelisted,
    filtered,
    selectedId,
    openSelectedFull,
    toggleWhitelist,
    alerts,
  ]);

  // -------------------------
  // Render
  // -------------------------
  return (
    <DashboardShell
      title="UAS Detection & Analysis Dashboard"
      subtitle="KSC Mock Ops View • Live stream simulation • Mobile-first + Desktop"
      right={headerRight}
      left={
        <LeftNav
          collapsed={navCollapsed}
          setCollapsed={setNavCollapsed}
          activeId={activeNav}
          groups={navGroups}
          onNavigate={(href) => navigate(href)}
          onChangeActive={() => {
            // optional: if you want LeftNav to control active state explicitly,
            // keep this; otherwise activeNav is derived from route.
          }}
        />
      }
    >
      <div className="flex h-full min-h-0 flex-col">
        {/* Stats row */}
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

        {/* Work area */}
        <section className="mt-4 flex-1 min-h-0">
          <div className="rounded-2xl ring-1 ring-slate-200 bg-white overflow-hidden h-[calc(100dvh-220px)] flex min-h-0 flex-col">
            <div className="flex min-h-0 flex-1">
              {/* MAP column */}
              <div className="min-w-0 flex-1 min-h-0">
                <div className="flex min-h-0 h-full flex-col">
                  {/* Map area */}
                  <div className="min-h-0 flex-1 relative">
                    <MapPanel
                      zones={zones}
                      detections={filtered.slice(0, 24)}
                      selectedId={selectedId}
                      onSelect={(id) => openSelectedPeek(id)}
                      resizeDeps={[navCollapsed, drawerOpen, sheetState]}
                      followSelected={followSelected}
                      fill
                      hideHeaderOnDesktop
                    />

                    {/* Map HUD */}
                    <div className="absolute right-3 top-3 z-[20] flex flex-col gap-2">
                      <ConsoleTabs
                        variant="hud"
                        tab={drawerTab}
                        setTab={(t) => openDrawer(t)}
                        counts={counts}
                      />
                    </div>
                  </div>

                  {/* Bottom selected (push) — only when selected exists */}
                  {selected ? (
                    <div
                      className="border-t border-slate-200 bg-white"
                      style={{
                        height: sheetHeight,
                        transition: "height 220ms ease",
                        overflow: "hidden",
                      }}
                    >
                      <PanelHeader
                        title="Selected"
                        subtitle="Telemetry • ID • Zones • Operator estimate"
                        right={
                          isSelectedPanelOpen ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setSheetState((s) =>
                                    s === "peek" ? "full" : "peek",
                                  )
                                }
                                className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                                title="Toggle size (S)"
                              >
                                {sheetState === "full" ? "Peek" : "Expand"}
                              </button>

                              <button
                                type="button"
                                onClick={closeSelected}
                                className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                                title="Close (Esc)"
                              >
                                Close
                              </button>
                            </div>
                          ) : null
                        }
                      />

                      <div className="px-4 pb-4 h-[calc(100%-56px)] overflow-auto">
                        <SelectedPanel selected={selected} />
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Right console (push) */}
              <aside
                className="border-l border-slate-200 bg-white"
                style={{
                  width: drawerWidth,
                  transition: "width 220ms ease",
                  overflow: "hidden",
                }}
              >
                <div className="h-full flex flex-col min-h-0">
                  <PanelHeader
                    title="Ops Console"
                    subtitle="Tracks • Alerts • Filters"
                    right={
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                        title="Close (Esc)"
                      >
                        Close
                      </button>
                    }
                  />

                  <div className="p-3">
                    <ConsoleTabs
                      variant="panel"
                      tab={drawerTab}
                      setTab={setDrawerTab}
                      counts={counts}
                    />
                  </div>

                  <div className="px-3 pb-3 flex-1 min-h-0 overflow-auto">
                    {drawerBody}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
