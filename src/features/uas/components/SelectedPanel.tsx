import React from "react";
import { Detection } from "../types";
import { badgeSeverity, badgeStatus, severityLabel } from "./UasBadges";

export function SelectedPanel({ selected }: { selected: Detection | null }) {
  return (
    <div className="mt-4 rounded-2xl bg-white shadow-sm border border-slate-200 p-4 relative z-10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Selected Track</div>
          <div className="text-xs text-slate-500">
            Operator estimate, speed, direction, zones
          </div>
        </div>

        {selected ? (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeSeverity(
              selected.severity
            )}`}
          >
            {severityLabel(selected.severity)}
          </span>
        ) : (
          <span className="text-xs text-slate-600">None</span>
        )}
      </div>

      {selected ? (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <Tile label="UAS" main={selected.uasModel} sub={selected.uasSerial} />
          <Tile
            label="Position"
            main={`${selected.lat.toFixed(4)}, ${selected.lon.toFixed(4)}`}
            sub={`Alt ${selected.altitudeFt} ft`}
          />
          <Tile
            label="Motion"
            main={`${selected.speedKts} kts`}
            sub={`Heading ${selected.headingDeg}°`}
          />
          <Tile
            label="Operator"
            main={`${selected.operator.lat.toFixed(4)}, ${selected.operator.lon.toFixed(4)}`}
            sub={`Confidence ${selected.operator.confidence}%`}
          />

          <div className="col-span-2 sm:col-span-4 rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="text-slate-500">Zones</div>
            <div className="mt-1 font-semibold text-slate-900">
              {selected.zoneIds.length ? selected.zoneIds.join(", ") : "None"}
            </div>

            <div className="mt-1 text-slate-600">
              Status:{" "}
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ml-1 ${badgeStatus(
                  selected.status
                )}`}
              >
                {selected.status}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 text-sm text-slate-600">
          Select a track from the map or list.
        </div>
      )}
    </div>
  );
}

function Tile({ label, main, sub }: { label: string; main: string; sub?: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
      <div className="text-slate-500">{label}</div>
      <div className="mt-1 font-semibold text-slate-900">{main}</div>
      {sub ? <div className="text-slate-600">{sub}</div> : null}
    </div>
  );
}