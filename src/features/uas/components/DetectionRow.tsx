import React from "react";
import { Detection } from "../types";
import { badgeSeverity, badgeStatus, severityLabel } from "./UasBadges";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function fmtLatLon(lat: number, lon: number) {
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

export function DetectionRow({
  d,
  isSelected,
  onSelect,
  onToggleWhitelist,
}: {
  d: Detection;
  isSelected: boolean;
  onSelect: () => void;
  onToggleWhitelist: () => void;
}) {
  const serial = d.uasSerial ?? "N/A";
  const zones = d.zoneIds?.length ? d.zoneIds.join(", ") : "None";
  const op = d.operator ?? null;

  return (
    <div
      className={`rounded-xl ring-1 p-3 bg-white ${
        isSelected ? "ring-slate-400" : "ring-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button onClick={onSelect} className="text-left flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeSeverity(
                d.severity,
              )}`}
            >
              {severityLabel(d.severity)}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeStatus(
                d.status,
              )}`}
            >
              {d.status}
            </span>
          </div>

          <div className="mt-2 text-sm font-semibold text-slate-900 truncate">
            {d.uasModel}{" "}
            <span className="text-slate-500 font-medium">{serial}</span>
          </div>

          <div className="mt-1 text-xs text-slate-600">
            {formatTime(d.ts)} • Alt {d.altitudeFt} ft • VSpd{" "}
            {d.verticalSpeedFpm ?? "N/A"} fpm • Spd {d.speedKts} kts • Hdg{" "}
            {d.headingDeg}°
          </div>

          <div className="mt-1 text-xs text-slate-500">
            Zones: {zones} •{" "}
            {op ? (
              <>
                Operator conf {op.confidence}% • Op est {fmtLatLon(op.lat, op.lon)}
              </>
            ) : (
              <>Operator est: N/A</>
            )}
          </div>
        </button>

        <button
          onClick={onToggleWhitelist}
          className="shrink-0 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 ring-1 ring-slate-200 bg-slate-50 hover:bg-slate-100"
        >
          {d.status === "whitelisted" ? "Unwhitelist" : "Whitelist"}
        </button>
      </div>
    </div>
  );
}