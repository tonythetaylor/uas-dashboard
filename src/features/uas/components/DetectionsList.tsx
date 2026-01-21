import React from "react";
import { Detection } from "../types";
import { DetectionRow } from "./DetectionRow";

export function DetectionsList({
  items,
  selectedId,
  onSelect,
  onToggleWhitelist,
  title = "Active Detections",
  subtitle = "Tap an item to focus",
}: {
  items: Detection[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleWhitelist: (id: string) => void;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          <div className="text-xs text-slate-500">{subtitle}</div>
        </div>
        <span className="text-xs text-slate-600">{items.length} shown</span>
      </div>

      {/* Rows (NO max-height, NO internal scrolling, NO slice) */}
      <div className="mt-3 space-y-3 min-h-0">
        {items.map((d) => (
          <DetectionRow
            key={d.id}
            d={d}
            isSelected={d.id === selectedId}
            onSelect={() => onSelect(d.id)}
            onToggleWhitelist={() => onToggleWhitelist(d.id)}
          />
        ))}

        {!items.length ? (
          <div className="text-sm text-slate-600">No detections match filters.</div>
        ) : null}
      </div>
    </div>
  );
}