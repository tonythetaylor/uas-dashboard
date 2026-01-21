import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { reports } from "../../mock/mockData";

function fmt(ts: number) {
  return new Date(ts).toLocaleString([], {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReportsPage() {
  const sorted = useMemo(() => {
    return [...reports].sort((a, b) => b.ts - a.ts);
  }, []);

  return (
    <ConsoleLayout
      title="Intel Reports"
      subtitle="Analysis artifacts • Weekly summaries • Incident reviews"
    >
      <div className="rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="text-sm font-semibold text-slate-900 antialiased">
            Reports
          </div>
          <div className="text-xs text-slate-500 antialiased">
            Click into a report to view the full detail
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {sorted.map((r) => (
            <Link
              key={r.id}
              to={`/reports/${r.id}`}
              className={[
                "block p-4 transition hover:bg-slate-50",
                // iOS/Safari paint insurance:
                "relative isolate translate-z-0",
                // keep text crisp on iOS:
                "antialiased",
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-3">
                {/* LEFT: must be min-w-0 for truncation + Safari */}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {r.title}
                  </div>

                  <div className="mt-1 text-sm text-slate-700 line-clamp-2">
                    {r.summary}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {r.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-semibold rounded-full px-2 py-1 bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* RIGHT */}
                <div className="shrink-0 text-right">
                  <div className="text-xs text-slate-600 whitespace-nowrap">
                    {fmt(r.ts)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 whitespace-nowrap">
                    {r.author}
                  </div>
                  <div className="mt-2">
                    <span className="inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold bg-white ring-1 ring-slate-200 text-slate-700">
                      {r.classification}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </ConsoleLayout>
  );
}