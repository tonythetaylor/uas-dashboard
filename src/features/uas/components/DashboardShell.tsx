import React from "react";

export function DashboardShell({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-slate-50 min-h-screen lg:h-dvh lg:overflow-hidden">
      <header
        className="sticky top-0 z-9999 bg-white/90 backdrop-blur border-b border-slate-200"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto w-full max-w-6xl xl:max-w-none px-4 xl:px-6 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                {title}
              </div>
              {subtitle ? (
                <div className="mt-0.5 text-xs text-slate-500 line-clamp-2 sm:truncate">
                  {subtitle}
                </div>
              ) : null}
            </div>

            {right ? (
              <div className="w-full sm:w-auto">
                <div className="flex flex-wrap items-center gap-2 justify-start sm:justify-end">
                  {right}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main
        className="
          mx-auto w-full max-w-6xl xl:max-w-none
          px-4 xl:px-6 py-4
          lg:h-[calc(100dvh-64px)]
          lg:flex lg:flex-col lg:min-h-0
          lg:overflow-hidden
        "
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {children}
      </main>
    </div>
  );
}