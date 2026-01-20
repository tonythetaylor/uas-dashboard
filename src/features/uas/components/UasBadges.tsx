import { DetectionStatus, Severity } from "../types";

export function severityLabel(s: Severity) {
  return s === "critical" ? "Critical" : s === "high" ? "High" : s === "medium" ? "Medium" : s === "low" ? "Low" : "Info";
}

export function badgeSeverity(s: Severity) {
  switch (s) {
    case "critical": return "bg-red-600/15 text-red-700 ring-red-600/20";
    case "high": return "bg-orange-600/15 text-orange-700 ring-orange-600/20";
    case "medium": return "bg-yellow-600/15 text-yellow-800 ring-yellow-600/20";
    case "low": return "bg-blue-600/15 text-blue-700 ring-blue-600/20";
    default: return "bg-slate-600/15 text-slate-700 ring-slate-600/20";
  }
}

export function badgeStatus(s: DetectionStatus) {
  switch (s) {
    case "whitelisted": return "bg-emerald-600/15 text-emerald-700 ring-emerald-600/20";
    case "known": return "bg-indigo-600/15 text-indigo-700 ring-indigo-600/20";
    default: return "bg-red-600/15 text-red-700 ring-red-600/20";
  }
}