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
      <div className="max-w-3xl space-y-3">
        <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
          <div className="text-sm font-semibold">Organization</div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-sm">
              <div className="text-xs font-semibold text-slate-500">Org Name</div>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 ring-1 ring-slate-200"
              />
            </label>

            <label className="text-sm">
              <div className="text-xs font-semibold text-slate-500">Region</div>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 ring-1 ring-slate-200"
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
          <div className="text-sm font-semibold">Ops Policy</div>

          <div className="mt-3 space-y-3">
            <label className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Auto-ack low severity alerts</div>
                <div className="text-xs text-slate-500">Reduce noise during peak activity</div>
              </div>
              <input
                type="checkbox"
                checked={autoAck}
                onChange={(e) => setAutoAck(e.target.checked)}
                className="h-5 w-5"
              />
            </label>

            <label className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Audit logging</div>
                <div className="text-xs text-slate-500">Record user actions and state changes</div>
              </div>
              <input
                type="checkbox"
                checked={auditLogging}
                onChange={(e) => setAuditLogging(e.target.checked)}
                className="h-5 w-5"
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5">
          <div className="text-sm font-semibold">Current values (mock)</div>
          <pre className="mt-3 text-xs bg-slate-50 ring-1 ring-slate-200 rounded-xl p-3 overflow-auto">
{JSON.stringify({ orgName, region, autoAck, auditLogging }, null, 2)}
          </pre>
        </div>
      </div>
    </ConsoleLayout>
  );
}