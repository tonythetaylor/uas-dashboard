import React, { useMemo } from "react";
import { Detection } from "../types";
import { badgeSeverity, badgeStatus, severityLabel } from "./UasBadges";

function fmtLatLon(lat?: number, lon?: number) {
  if (lat == null || lon == null) return "N/A";
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function fmtAge(ts: number, now: number) {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s ago`;
}

export function SelectedPanel({
  selected,
  compact = false,
}: {
  selected: Detection; // ✅ non-null
  compact?: boolean;
}) {
  const now = Date.now();
  const op = selected.operator;

  const historyCount = selected.history?.length ?? 0;

  const zonesLabel = useMemo(() => {
    return selected.zoneIds.length ? selected.zoneIds.join(", ") : "None";
  }, [selected.zoneIds]);

  return (
    <div className="rounded-2xl bg-white shadow-sm border border-slate-200 p-3 relative z-10">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 truncate">
            {selected.uasModel}
          </div>
          <div className="text-xs text-slate-600 truncate">
            {selected.uasSerial ?? "Serial: N/A"}
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeSeverity(
              selected.severity,
            )}`}
          >
            {severityLabel(selected.severity)}
          </span>

          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeStatus(
              selected.status,
            )}`}
          >
            {selected.status}
          </span>
        </div>
      </div>

      <div className={compact ? "mt-2 space-y-2" : "mt-3 space-y-3"}>
        {/* Tiles grid */}
        <div
          className={
            compact
              ? "grid grid-cols-2 gap-2 text-xs"
              : "grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs"
          }
        >
          <Tile
            label="UAS"
            main={selected.uasModel}
            sub={selected.uasSerial ?? "Serial: N/A"}
          />

          <Tile
            label="UAS Position"
            main={fmtLatLon(selected.lat, selected.lon)}
            sub={`Rng ${selected.rangeNm} nm • Alt ${selected.altitudeFt} ft`}
          />

          <Tile
            label="Motion"
            main={`${selected.speedKts} kts`}
            sub={`Hdg ${selected.headingDeg}° • VSpd ${selected.verticalSpeedFpm} fpm`}
          />

          <Tile
            label="Operator"
            main={fmtLatLon(op?.lat, op?.lon)}
            sub={op ? `Confidence ${op.confidence}%` : "Operator est: N/A"}
          />

          <Tile
            label="Last Update"
            main={fmtTime(selected.ts)}
            sub={fmtAge(selected.ts, now)}
          />

          <Tile
            label="First Seen"
            main={fmtTime(selected.firstSeenTs)}
            sub={fmtAge(selected.firstSeenTs, now)}
          />

          <Tile
            label="Identification"
            main={selected.idLevel}
            sub={[
              selected.protocol ? `Proto ${selected.protocol}` : "Proto: N/A",
              selected.source ? `Src ${selected.source}` : "Src: N/A",
            ].join(" • ")}
          />

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-slate-500 text-[11px]">Status</div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeStatus(
                  selected.status,
                )}`}
              >
                {selected.status}
              </span>

              <span className="text-slate-600 text-xs">
                {selected.cooperative === "cooperative"
                  ? "Cooperative"
                  : selected.cooperative === "non_cooperative"
                  ? "Non-coop"
                  : "Coop: unknown"}
              </span>
            </div>

            <div className="mt-1 text-slate-600">
              History:{" "}
              <span className="font-semibold text-slate-900">
                {historyCount}
              </span>{" "}
              pts
            </div>
          </div>
        </div>

        {/* Zones + badges */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs">
          <div className="text-slate-500 text-[11px]">Zones</div>

          <div className="mt-0.5 font-semibold text-slate-900">
            {zonesLabel}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-slate-600">Severity</span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeSeverity(
                selected.severity,
              )}`}
            >
              {severityLabel(selected.severity)}
            </span>

            <span className="text-slate-600 ml-1">Track</span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeStatus(
                selected.status,
              )}`}
            >
              {selected.status}
            </span>
          </div>

          {selected.lastAlertTs ? (
            <div className="mt-1.5 text-slate-600">
              Last alert: {fmtTime(selected.lastAlertTs)} (
              {fmtAge(selected.lastAlertTs, now)})
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Tile({ label, main, sub }: { label: string; main: string; sub?: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 min-w-0">
      <div className="text-slate-500 text-[11px]">{label}</div>
      <div className="mt-0.5 font-semibold text-slate-900 truncate">{main}</div>
      {sub ? <div className="text-slate-600 truncate">{sub}</div> : null}
    </div>
  );
}