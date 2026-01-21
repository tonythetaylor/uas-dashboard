import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { MOCK_INCIDENTS as incidents } from "../../mock/mockData";

export default function IncidentsPage() {
  return (
    <ConsoleLayout
      title="Incidents"
      subtitle="Case management • Link alerts • Track status transitions"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {incidents.map((i) => (
          <div key={i.id} className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">{i.title}</div>
                <div className="mt-1 text-xs text-slate-500">
                  {i.id} • {i.priority} • {i.status.toUpperCase()}
                </div>
              </div>
              <div className="text-xs text-slate-500">{i.createdAt}</div>
            </div>

            <div className="mt-3 text-sm text-slate-700">{i.summary}</div>

            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-500">RELATED ALERTS</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {i.relatedAlerts?.map((a: any) => (
                  <span
                    key={a}
                    className="rounded-full px-3 py-1 text-xs font-semibold bg-slate-100 ring-1 ring-slate-200"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ConsoleLayout>
  );
}