import { useState } from "react";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";

export default function SettingsPage() {
  const [orgName, setOrgName] = useState("KSC Mock Console");
  const [region, setRegion] = useState("Kennedy Space Center");
  const [autoAck, setAutoAck] = useState(false);
  const [auditLogging, setAuditLogging] = useState(true);

  return (
    <ConsoleLayout
      title="Settings"
      subtitle="System preferences • Ops policies • Audit posture"
    >
      <div className="max-w-3xl space-y-4 text-slate-900">
        {/* Organization */}
        <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
          <div className="text-sm font-semibold text-slate-900">Organization</div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <div className="text-xs font-semibold text-slate-500">Org Name</div>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 text-sm
                           bg-white text-slate-900 placeholder:text-slate-400
                           ring-1 ring-slate-200 focus:ring-2 focus:ring-slate-400
                           focus:outline-none"
              />
            </label>

            <label className="block">
              <div className="text-xs font-semibold text-slate-500">Region</div>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 text-sm
                           bg-white text-slate-900 placeholder:text-slate-400
                           ring-1 ring-slate-200 focus:ring-2 focus:ring-slate-400
                           focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Ops Policy */}
        <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
          <div className="text-sm font-semibold text-slate-900">Ops Policy</div>

          <div className="mt-4 space-y-4">
            <label className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Auto-ack low severity alerts
                </div>
                <div className="text-xs text-slate-500">
                  Reduce noise during peak activity
                </div>
              </div>

              <input
                type="checkbox"
                checked={autoAck}
                onChange={(e) => setAutoAck(e.target.checked)}
                className="h-5 w-5 rounded
                           accent-slate-900
                           ring-1 ring-slate-300
                           focus:ring-2 focus:ring-slate-400"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Audit logging
                </div>
                <div className="text-xs text-slate-500">
                  Record user actions and state changes
                </div>
              </div>

              <input
                type="checkbox"
                checked={auditLogging}
                onChange={(e) => setAuditLogging(e.target.checked)}
                className="h-5 w-5 rounded
                           accent-slate-900
                           ring-1 ring-slate-300
                           focus:ring-2 focus:ring-slate-400"
              />
            </label>
          </div>
        </div>

        {/* Debug / Mock Values */}
        <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
          <div className="text-sm font-semibold text-slate-900">
            Current values (mock)
          </div>

          <pre
            className="mt-3 text-xs text-slate-800
                       bg-slate-50 ring-1 ring-slate-200
                       rounded-xl p-3 overflow-auto"
          >
            {JSON.stringify(
              { orgName, region, autoAck, auditLogging },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </ConsoleLayout>
  );
}