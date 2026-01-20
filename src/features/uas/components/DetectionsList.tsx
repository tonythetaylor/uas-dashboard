import React from "react";
import { Detection } from "../types";
import { DetectionRow } from "./DetectionRow";

export function DetectionsList({
  items,
  selectedId,
  onSelect,
  onToggleWhitelist,
}: {
  items: Detection[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleWhitelist: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-900">Active Detections</div>
          <div className="text-xs text-slate-500">Tap an item to focus</div>
        </div>
        <span className="text-xs text-slate-600">{items.length} shown</span>
      </div>

      <div className="mt-3 space-y-3 max-h-[42vh] lg:max-h-[38vh] overflow-auto pr-1">
        {items.slice(0, 20).map((d) => (
          <DetectionRow
            key={d.id}
            d={d}
            isSelected={d.id === selectedId}
            onSelect={() => onSelect(d.id)}
            onToggleWhitelist={() => onToggleWhitelist(d.id)}
          />
        ))}
        {!items.length ? <div className="text-sm text-slate-600">No detections match filters.</div> : null}
      </div>
    </div>
  );
}