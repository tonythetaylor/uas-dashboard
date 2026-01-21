import React, { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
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

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();

  const report = useMemo(() => reports.find((r) => r.id === id) ?? null, [id]);

  return (
    <ConsoleLayout
      title={report ? report.title : "Report not found"}
      subtitle={report ? `${report.author} • ${fmt(report.ts)} • ${report.classification}` : "Invalid report ID"}
      right={
        <Link
          to="/reports"
          className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white hover:bg-slate-50 text-slate-900"
        >
          Back to Reports
        </Link>
      }
    >
      <div className="rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden">
        {report ? (
          <div className="p-6 relative isolate translate-z-0 antialiased">
            <div className="flex flex-wrap items-center gap-2">
              {report.tags.map((t) => (
                <span
                  key={t}
                  className="text-[11px] font-semibold rounded-full px-2 py-1 bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-4 space-y-4">
              <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {/* If you later add report.content/body, swap this block */}
                {report.summary}
              </div>

              <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4">
                <div className="text-xs font-semibold text-slate-500">LINKS</div>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                  <div className="rounded-xl bg-white ring-1 ring-slate-200 p-3">
                    <div className="text-xs text-slate-500">Detections</div>
                    <div className="font-semibold text-slate-900">
                      {report.relatedDetections.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white ring-1 ring-slate-200 p-3">
                    <div className="text-xs text-slate-500">Incidents</div>
                    <div className="font-semibold text-slate-900">
                      {report.relatedIncidents.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white ring-1 ring-slate-200 p-3">
                    <div className="text-xs text-slate-500">Alerts</div>
                    <div className="font-semibold text-slate-900">
                      {report.relatedAlerts.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional: show IDs (useful for demo walkthroughs) */}
              <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-4">
                <div className="text-xs font-semibold text-slate-500">RELATED IDS</div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900">Detections</div>
                    <div className="mt-1 break-words">{report.relatedDetections.join(", ") || "—"}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900">Incidents</div>
                    <div className="mt-1 break-words">{report.relatedIncidents.join(", ") || "—"}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900">Alerts</div>
                    <div className="mt-1 break-words">{report.relatedAlerts.join(", ") || "—"}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-sm text-slate-700 antialiased">
            That report ID doesn’t exist in mock data.
          </div>
        )}
      </div>
    </ConsoleLayout>
  );
}