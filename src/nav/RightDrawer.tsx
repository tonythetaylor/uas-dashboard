import React from "react";

export function RightDrawer({
  open,
  onClose,
  title = "Ops Console",
  children,
  widthClass = "w-[420px] max-w-[92vw]",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close drawer"
        onClick={onClose}
        className={[
          "fixed inset-0 z-[70]transition",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      {/* Drawer */}
      <aside
        className={[
          "fixed top-0 right-0 z-80 h-dvh",
          widthClass,
          "bg-white/95 backdrop-blur",
          "border-l border-slate-200 shadow-xl",
          "transition-transform duration-200 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        aria-hidden={!open}
      >
        <div className="h-full min-h-0 flex flex-col">
          <div className="shrink-0 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">{title}</div>
              <div className="text-xs text-slate-500 truncate">
                Filters • Detections • Alerts
              </div>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-auto p-4">{children}</div>
        </div>
      </aside>
    </>
  );
}