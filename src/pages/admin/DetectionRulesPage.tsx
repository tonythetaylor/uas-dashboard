import { useMemo, useState } from "react";
import { ConsoleLayout } from "../../layouts/ConsoleLayout";
import { rules as seedRules } from "../../mock/mockData";
import type { Severity } from "../../features/uas/types";

type DetectionRule = {
  id: string;
  name: string;
  description: string;
  severity: Severity;
  enabled: boolean;
  conditions: string[];
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function sevMeta(sev: Severity) {
  switch (sev) {
    case "critical":
      return { ring: "ring-red-500/30", bg: "bg-red-500/10", text: "text-red-700", label: "CRIT" };
    case "high":
      return { ring: "ring-orange-500/30", bg: "bg-orange-500/10", text: "text-orange-700", label: "HIGH" };
    case "medium":
      return { ring: "ring-yellow-500/30", bg: "bg-yellow-500/10", text: "text-yellow-700", label: "MED" };
    case "low":
      return { ring: "ring-blue-500/30", bg: "bg-blue-500/10", text: "text-blue-700", label: "LOW" };
    default:
      return { ring: "ring-slate-300", bg: "bg-slate-100", text: "text-slate-700", label: "INFO" };
  }
}

function SeverityPill({ sev }: { sev: Severity }) {
  const m = sevMeta(sev);
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
        m.bg,
        m.ring,
        m.text,
      )}
      title={`Severity: ${sev}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {m.label}
    </span>
  );
}

export default function DetectionRulesPage() {
  // if seedRules is missing/undefined due to export mismatch, we still render safely
  const initialRules = (seedRules ?? []) as unknown as DetectionRule[];
  const [rules, setRules] = useState<DetectionRule[]>(initialRules);

  const enabledCount = useMemo(() => rules.filter((r) => r.enabled).length, [rules]);

  return (
    <ConsoleLayout
      title="Detection Rules"
      subtitle="Admin controls • Enable/disable logic • Conditions visibility"
      right={
        <span className="inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-slate-200 bg-white text-slate-700">
          Enabled: {enabledCount}/{rules.length}
        </span>
      }
    >
      <div className="space-y-3">
        {rules.length === 0 ? (
          <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-5 text-sm text-slate-600">
            No rules loaded. Make sure <span className="font-semibold">mockData.ts</span> exports{" "}
            <span className="font-semibold">rules</span>.
          </div>
        ) : null}

        {rules.map((r) => (
          <div key={r.id} className="rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden">
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-semibold text-slate-900 truncate">{r.name}</div>
                    <SeverityPill sev={r.severity} />
                    <span
                      className={cx(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1",
                        r.enabled
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-slate-100 text-slate-700 ring-slate-200",
                      )}
                    >
                      {r.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>

                  <div className="mt-1 text-sm text-slate-600">{r.description}</div>
                  <div className="mt-2 text-xs text-slate-500">{r.id}</div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRules((prev) =>
                      prev.map((x) => (x.id === r.id ? { ...x, enabled: !x.enabled } : x)),
                    )
                  }
                  className={cx(
                    "shrink-0 rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition",
                    r.enabled
                      ? "bg-slate-900 text-white ring-slate-900 hover:bg-slate-800"
                      : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
                  )}
                >
                  Toggle
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
              <div className="text-xs font-semibold text-slate-500">CONDITIONS</div>

              {r.conditions?.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {r.conditions.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-slate-200 bg-white text-slate-700"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="mt-2 text-sm text-slate-600">No conditions defined.</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </ConsoleLayout>
  );
}