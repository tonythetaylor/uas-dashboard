import React, { useEffect, useMemo, useState } from "react";

type CollapsiblePanelProps = {
  id: string; // stable key for persistence
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  right?: React.ReactNode; // optional right-side header content (badges, counts)
  children: React.ReactNode;

  // styling
  className?: string;
  collapsedWidthClass?: string; // e.g. "w-[420px]"
  expandedWidthClass?: string;  // e.g. "w-[420px]"
};

function clampBool(v: unknown, fallback: boolean) {
  if (v === "true") return true;
  if (v === "false") return false;
  return fallback;
}

export function CollapsiblePanel({
  id,
  title,
  subtitle,
  defaultOpen = true,
  right,
  children,
  className = "",
  collapsedWidthClass = "w-[420px]",
  expandedWidthClass = "w-[420px]",
}: CollapsiblePanelProps) {
  const storageKey = useMemo(() => `uas.panel.${id}.open`, [id]);
  const [open, setOpen] = useState(defaultOpen);

  // Persist open/closed state (nice for ops workflows)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved != null) setOpen(clampBool(saved, defaultOpen));
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(open));
    } catch {
      // ignore
    }
  }, [open, storageKey]);

  return (
    <div
      className={[
        "pointer-events-auto",
        open ? expandedWidthClass : collapsedWidthClass,
        className,
      ].join(" ")}
    >
      <div
        className={[
          "rounded-2xl bg-white/92 backdrop-blur",
          "ring-1 ring-slate-200 shadow-sm",
          "overflow-hidden",
        ].join(" ")}
      >
        {/* Header */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={[
            "w-full text-left",
            "px-4 py-3",
            "flex items-start justify-between gap-3",
            "hover:bg-slate-50/70",
          ].join(" ")}
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 truncate">
              {title}
            </div>
            {subtitle ? (
              <div className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                {subtitle}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {right ? <div className="pt-0.5">{right}</div> : null}

            <span
              className={[
                "inline-flex items-center justify-center",
                "h-8 w-8 rounded-xl",
                "ring-1 ring-slate-200 bg-white",
                "text-slate-700",
              ].join(" ")}
              aria-label={open ? "Collapse panel" : "Expand panel"}
              title={open ? "Collapse" : "Expand"}
            >
              {/* Simple chevron (no icon deps) */}
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                className={[
                  "transition-transform",
                  open ? "rotate-180" : "rotate-0",
                ].join(" ")}
              >
                <path
                  d="M5.5 7.5L10 12l4.5-4.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        </button>

        {/* Body */}
        {open ? (
          <div className="border-t border-slate-200">
            {children}
          </div>
        ) : null}

        {/* Collapsed hint strip (optional but makes “collapsed” feel alive) */}
        {!open ? (
          <div className="px-4 pb-3 -mt-1">
            <div className="text-[11px] text-slate-500">
              Click to expand
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}