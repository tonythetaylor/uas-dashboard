import React, { useMemo } from "react";
import { LogOut, Settings } from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode; // required (lucide)
  href?: string;
  onClick?: () => void;

  badge?: string | number;
  hotkey?: string; // "G", "T", "A" etc.
  disabled?: boolean;
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

export function LeftNav({
  collapsed,
  setCollapsed,
  activeId,
  onChangeActive,
  groups,
  onNavigate,
  onLogout,
  onOpenSettings,
  brand = { title: "UAS Ops", subtitle: "KSC Mock SideNav" },
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;

  activeId: string;
  onChangeActive?: (id: string) => void;

  groups: NavGroup[];
  onNavigate?: (href: string) => void;

  // optional footer actions
  onLogout?: () => void;
  onOpenSettings?: () => void;

  // optional brand override
  brand?: { title: string; subtitle?: string };
}) {
  // click-only expansion
  const expanded = !collapsed;
  const width = expanded ? 272 : 76;

  const containerStyle = useMemo(
    () => ({
      width,
      transition: "width 180ms ease",
    }),
    [width],
  );

  const handleItem = (it: NavItem) => {
    if (it.disabled) return;
    onChangeActive?.(it.id);
    if (it.onClick) return it.onClick();
    if (it.href && onNavigate) return onNavigate(it.href);
  };

  return (
    <aside
      className={[
        "h-full shrink-0 flex flex-col",
        "border-r border-slate-200/70",
        "bg-white",
        "supports-backdrop-filter:bg-white/80 supports-backdrop-filter:backdrop-blur",
      ].join(" ")}
      style={containerStyle}
    >
      {/* Header */}
      <div className="h-16 px-3 flex items-center justify-between border-b border-slate-200/70">
        <div className="min-w-0 flex items-center gap-2.5">
          {/* Brand mark */}

          {expanded ? (
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-slate-900 leading-4 truncate">
                {brand.title}
              </div>
              {brand.subtitle ? (
                <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                  {brand.subtitle}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={[
            "h-9 w-9 rounded-xl inline-flex items-center justify-center",
            "ring-1 ring-slate-200 bg-white text-slate-900",
            "hover:bg-slate-50 hover:ring-slate-300 transition",
          ].join(" ")}
          title={collapsed ? "Expand" : "Collapse"}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          <span className="text-lg leading-none">{collapsed ? "›" : "‹"}</span>
        </button>
      </div>

      {/* Groups */}
      <nav className={expanded ? "px-3 py-3 space-y-4" : "px-2 py-3 space-y-4"}>
        {groups.map((g) => (
          <div key={g.id}>
            {/* Group label */}
            {expanded ? (
              <div className="px-1 pb-2 text-[11px] font-semibold tracking-wide text-slate-500">
                {g.label.toUpperCase()}
              </div>
            ) : (
              <div className="px-2 pb-2">
                <div className="h-px bg-slate-200/70" />
              </div>
            )}

            {/* Items */}
            <div className={expanded ? "space-y-1" : "space-y-2"}>
              {g.items.map((it) => {
                const active = it.id === activeId;
                const disabled = !!it.disabled;

                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => handleItem(it)}
                    disabled={disabled}
                    title={!expanded ? it.label : undefined}
                    className={[
                      "group relative w-full flex items-center",
                      expanded ? "justify-between h-10 px-3" : "justify-center h-11 px-0",
                      "rounded-2xl transition",
                      disabled ? "opacity-50 cursor-not-allowed" : "",
                      active
                        ? "bg-slate-900 text-white shadow-sm ring-1 ring-slate-900/20"
                        : "bg-white text-slate-700 ring-1 ring-transparent hover:ring-slate-200 hover:bg-slate-50 hover:text-slate-900",
                    ].join(" ")}
                  >
                    {/* Active accent */}
                    <span
                      className={[
                        "absolute left-0 top-1/2 -translate-y-1/2",
                        "h-6 w-1 rounded-r-full",
                        active ? "bg-emerald-400" : "bg-transparent",
                      ].join(" ")}
                      aria-hidden
                    />

                    {/* Left: icon + label */}
                    <span className={expanded ? "inline-flex items-center gap-3 min-w-0" : "inline-flex"}>
                      <span
                        className={[
                          "shrink-0 inline-flex items-center justify-center",
                          expanded ? "h-8 w-8 rounded-xl" : "h-9 w-9 rounded-xl",
                          active
                            ? "bg-white/10 ring-1 ring-white/10"
                            : "bg-slate-100 ring-1 ring-slate-200 group-hover:bg-slate-200/60",
                          "transition",
                        ].join(" ")}
                        aria-hidden
                      >
                        {/* Normalize icon sizing/color */}
                        <span className={active ? "text-white [&_svg]:stroke-[2]" : "text-slate-800 [&_svg]:stroke-[2]"}>
                          {/* force lucide size if they passed <Icon /> without props */}
                          <span className="[&_svg]:h-[18px] [&_svg]:w-[18px]">
                            {it.icon}
                          </span>
                        </span>
                      </span>

                      {expanded ? (
                        <span className="min-w-0 flex items-center gap-2">
                          <span className="text-sm font-medium truncate">{it.label}</span>
                        </span>
                      ) : null}
                    </span>

                    {/* Right: badge + hotkey */}
                    {expanded ? (
                      <span className="ml-2 shrink-0 flex items-center gap-2">
                        {it.badge != null ? (
                          <span
                            className={[
                              "inline-flex items-center justify-center",
                              "min-w-7 h-6 px-2 rounded-full text-[11px] font-semibold",
                              active
                                ? "bg-white/10 text-white ring-1 ring-white/10"
                                : "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
                            ].join(" ")}
                          >
                            {it.badge}
                          </span>
                        ) : null}

                        {it.hotkey ? (
                          <span className="text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200 rounded-md px-1.5 py-0.5 bg-white">
                            {it.hotkey}
                          </span>
                        ) : null}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto p-3 border-t border-slate-200/70 space-y-2">
        <button
          type="button"
          onClick={onOpenSettings}
          className={[
            "w-full h-11 rounded-2xl",
            "inline-flex items-center justify-center gap-2",
            "text-sm font-semibold",
            "ring-1 ring-slate-200 bg-white text-slate-900",
            "hover:bg-slate-50 hover:ring-slate-300 transition",
          ].join(" ")}
          title="Settings"
        >
          <span className="[&_svg]:h-[18px] [&_svg]:w-[18px]">
            <Settings />
          </span>
          {expanded ? <span>Settings</span> : null}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className={[
            "w-full h-11 rounded-2xl",
            "inline-flex items-center justify-center gap-2",
            "text-sm font-semibold",
            "ring-1 ring-slate-200 bg-white text-slate-900",
            "hover:bg-slate-50 hover:ring-slate-300 transition",
          ].join(" ")}
          title="Logout"
        >
          <span className="[&_svg]:h-[18px] [&_svg]:w-[18px]">
            <LogOut />
          </span>
          {expanded ? <span>Logout</span> : null}
        </button>
      </div>
    </aside>
  );
}