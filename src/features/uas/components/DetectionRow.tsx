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
  return (
    <div
      className={`rounded-xl ring-1 p-3 bg-white ${isSelected ? "ring-slate-400" : "ring-slate-200"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <button onClick={onSelect} className="text-left flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeSeverity(d.severity)}`}
            >
              {severityLabel(d.severity)}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeStatus(d.status)}`}
            >
              {d.status}
            </span>
          </div>

          <div className="mt-2 text-sm font-semibold text-slate-900">
            {d.uasModel}{" "}
            <span className="text-slate-500 font-medium">{d.uasSerial}</span>
          </div>

          <div className="mt-1 text-xs text-slate-600">
            {formatTime(d.ts)} • Alt {d.altitudeFt} ft • Spd {d.speedKts} kts •
            Hdg {d.headingDeg}°
          </div>

          <div className="mt-1 text-xs text-slate-500">
            Zones: {d.zoneIds.length ? d.zoneIds.join(", ") : "None"} • Operator
            conf {d.operator.confidence}%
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
