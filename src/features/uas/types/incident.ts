// src/features/uas/types/incident.ts
import { Severity } from "../types";

export type IncidentStatus = "open" | "triage" | "contained" | "closed";

// If your UI expects "priority", define it explicitly.
// Keep it separate from Severity: severity is impact, priority is handling urgency.
export type IncidentPriority = "p0" | "p1" | "p2" | "p3";

export type Incident = {
  id: string;

  // Existing (keep)
  ts: number; // legacy timestamp (usually last updated or created)
  title: string;
  severity: Severity;
  status: IncidentStatus;

  detectionId?: string;
  zoneName?: string;

  summary: string;

  assignedTo?: string;
  tags?: string[];

  // ✅ Add what the UI expects
  priority?: IncidentPriority;

  // If the UI expects createdAt, give it a stable name.
  // Use number (epoch ms) so it matches your other ts fields.
  createdAt?: number;

  // Optional "updated" time is useful too (many UIs show both)
  updatedAt?: number;

  // UI may want to render linked alerts quickly.
  // Store alert ids (or full objects if you want later).
  relatedAlerts?: string[];
};