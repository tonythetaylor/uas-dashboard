// src/mock/mockData.ts
import type {
  Alert,
  Cooperative,
  Detection,
  DetectionSource,
  Severity,
  TrackPoint,
  UasModel,
  Zone,
} from "../features/uas/types";
import type { Incident } from "../features/uas/types/incident";

// If you already have a Report type, import it instead and delete this local type.
export type Report = {
  id: string;
  ts: number;
  title: string;
  classification: "UNCLASS" | "CUI" | "SECRET";
  author: string;
  summary: string;
  tags: string[];
  relatedDetections: string[];
  relatedIncidents: string[];
  relatedAlerts: string[];
};

export type DetectionRule = {
  id: string;
  name: string;
  enabled: boolean;
  severity: Severity;

  // super simple “conditions” for mock UI
  minSeverity?: Severity;
  zoneIds?: string[];
  requireNonCooperative?: boolean;

  // metadata for table display
  lastUpdatedTs: number;
  hits24h: number;
  description?: string;
};

export const KSC_CENTER = { lat: 28.5729, lon: -80.649 };

// --- zones ---
export const MOCK_ZONES: Zone[] = [
  {
    id: "z-ksc-perimeter",
    name: "KSC Perimeter",
    center: { ...KSC_CENTER },
    radiusM: 6000,
    alertThreshold: "medium",
  },
  {
    id: "z-vab",
    name: "VAB / Launch Complex",
    center: { lat: 28.5853, lon: -80.6508 },
    radiusM: 2500,
    alertThreshold: "high",
  },
  {
    id: "z-coastal",
    name: "Coastal Corridor",
    center: { lat: 28.565, lon: -80.61 },
    radiusM: 5200,
    alertThreshold: "low",
  },
];

const MODELS: UasModel[] = [
  "DJI Mini 3",
  "DJI Mavic 3",
  "Autel Evo II",
  "Parrot Anafi",
  "Skydio 2+",
  "Unknown",
];

const SOURCES: DetectionSource[] = [
  "rf_remote_id",
  "rf_telemetry_decode",
  "primary_radar",
  "passive_radar",
  "eo_tracking",
  "fusion_engine",
  "manual_report",
  "unknown",
];

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function haversineNm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R_km = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R_km * c;
  return km / 1.852; // km -> nm
}

function severityFromZone(threshold: Severity, boost = 0): Severity {
  const order: Severity[] = ["info", "low", "medium", "high", "critical"];
  const idx = clamp(order.indexOf(threshold) + boost, 0, order.length - 1);
  return order[idx];
}

function zoneHitIds(lat: number, lon: number, zones: Zone[]) {
  const metersPerDegLat = 111_320;
  return zones
    .filter((z) => {
      const dy = (lat - z.center.lat) * metersPerDegLat;
      const dx =
        (lon - z.center.lon) *
        (metersPerDegLat * Math.cos((z.center.lat * Math.PI) / 180));
      const dist = Math.sqrt(dx * dx + dy * dy);
      return dist <= z.radiusM;
    })
    .map((z) => z.id);
}

function makeHistory(seedLat: number, seedLon: number, ts: number): TrackPoint[] {
  const pts: TrackPoint[] = [];
  let lat = seedLat;
  let lon = seedLon;

  for (let i = 10; i >= 1; i--) {
    lat += rand(-0.0006, 0.0006);
    lon += rand(-0.0006, 0.0006);
    pts.push({
      ts: ts - i * 2_000,
      lat,
      lon,
      altitudeFt: Math.round(rand(120, 900)),
      speedKts: Math.round(rand(5, 60)),
      headingDeg: Math.round(rand(0, 359)),
      verticalSpeedFpm: Math.round(rand(-300, 300)),
    });
  }

  pts.push({
    ts,
    lat: seedLat,
    lon: seedLon,
    altitudeFt: Math.round(rand(120, 900)),
    speedKts: Math.round(rand(5, 60)),
    headingDeg: Math.round(rand(0, 359)),
    verticalSpeedFpm: Math.round(rand(-300, 300)),
  });

  return pts;
}

export function createInitialDetections(
  count = 18,
  zones: Zone[] = MOCK_ZONES,
): Detection[] {
  const now = Date.now();

  return Array.from({ length: count }).map((_, i) => {
    const lat = KSC_CENTER.lat + rand(-0.06, 0.06);
    const lon = KSC_CENTER.lon + rand(-0.07, 0.07);

    const zoneIds = zoneHitIds(lat, lon, zones);
    const topZone =
      zoneIds.length > 0
        ? zones.find((z) => z.id === zoneIds[0]) ?? zones[0]
        : null;

    const baseSev: Severity = topZone ? topZone.alertThreshold : "info";
    const sev = severityFromZone(baseSev, zoneIds.length > 0 ? 1 : 0);

    const model = pick(MODELS);
    const coop: Cooperative =
      model !== "Unknown" && Math.random() > 0.55
        ? "cooperative"
        : "non_cooperative";

    const idLevel =
      model === "Unknown" ? "class" : Math.random() > 0.7 ? "make_model" : "class";

    const history = makeHistory(lat, lon, now);

    return {
      id: `trk-${String(i + 1).padStart(3, "0")}`,
      ts: now,
      firstSeenTs: now - Math.round(rand(20_000, 220_000)),
      lastAlertTs: undefined,

      lat,
      lon,
      rangeNm: Number(haversineNm(lat, lon, KSC_CENTER.lat, KSC_CENTER.lon).toFixed(2)),

      altitudeFt: history.at(-1)?.altitudeFt,
      verticalSpeedFpm: history.at(-1)?.verticalSpeedFpm,
      speedKts: history.at(-1)?.speedKts,
      headingDeg: history.at(-1)?.headingDeg,

      status: Math.random() > 0.87 ? "whitelisted" : "unknown",
      severity: sev,

      cooperative: coop,
      idLevel,

      uasModel: model,
      uasSerial:
        model !== "Unknown" && Math.random() > 0.65
          ? `SN-${Math.floor(rand(10000, 99999))}`
          : undefined,
      protocol: Math.random() > 0.7 ? "RID" : undefined,

      operator:
        Math.random() > 0.55
          ? {
              lat: lat + rand(-0.02, 0.02),
              lon: lon + rand(-0.02, 0.02),
              confidence: Math.round(rand(35, 92)),
              method: pick(SOURCES),
            }
          : undefined,

      source: pick(SOURCES),
      zoneIds,
      history,
      trackConfidence: Math.round(rand(45, 98)),
    };
  });
}

export function makeAlertsFromDetections(
  detections: Detection[],
  zones: Zone[] = MOCK_ZONES,
): Alert[] {
  const now = Date.now();
  const byId = new Map(zones.map((z) => [z.id, z]));

  return detections
    .filter((d) => d.severity === "high" || d.severity === "critical")
    .slice(0, 10)
    .map((d, idx) => {
      const topZoneId = d.zoneIds[0];
      const zoneName = topZoneId ? byId.get(topZoneId)?.name : undefined;

      const title =
        d.severity === "critical"
          ? "Critical Track in Restricted Area"
          : "High Severity Track Requires Review";

      return {
        id: `al-${idx + 1}-${d.id}`,
        ts: now - idx * 5_000,
        detectionId: d.id,
        title,
        severity: d.severity,
        message: zoneName
          ? `${d.uasModel} detected within ${zoneName}. Escalate per SOP.`
          : `${d.uasModel} flagged high severity. Escalate per SOP.`,
        zoneName,
        latencyMs: Math.round(rand(60, 650)),
        rule: d.severity === "critical" ? "ZONE_HARD_EXCLUSION" : "ZONE_THRESHOLD",
        source: d.source ?? "unknown",
      };
    });
}

// --------------------------------------------------
// Incidents (derived from alerts)
// --------------------------------------------------

export function makeIncidentsFromAlerts(alerts: Alert[]): Incident[] {
  return alerts.map((a, i) => ({
    id: `inc-${i + 1}`,
    ts: a.ts + 3_000,
    title: a.title,
    severity: a.severity,
    status:
      i < 2 ? "open" : i < 4 ? "triage" : i < 6 ? "contained" : "closed",
    detectionId: a.detectionId,
    zoneName: a.zoneName,
    summary: a.message,
    assignedTo: i % 2 === 0 ? "Ops Alpha" : "Ops Bravo",
    tags: ["uas", "ksc", a.severity],
  }));
}

export const MOCK_DETECTIONS = createInitialDetections(18, MOCK_ZONES);
export const MOCK_ALERTS = makeAlertsFromDetections(MOCK_DETECTIONS, MOCK_ZONES);
export const MOCK_INCIDENTS = makeIncidentsFromAlerts(MOCK_ALERTS);
// ----------------------------------------------------
// ✅ ADD THESE: incidents + reports (what you're missing)
// ----------------------------------------------------

export const incidents: Incident[] = [
  {
    id: "inc-001",
    ts: Date.now() - 1000 * 60 * 22,
    title: "Unauthorized UAS near VAB",
    severity: "high",
    status: "triage",
    detectionId: MOCK_DETECTIONS[0]?.id,
    zoneName: "VAB / Launch Complex",
    summary:
      "Track entered restricted radius and maintained altitude profile consistent with loitering.",
    assignedTo: "OPS-2",
    tags: ["zone", "triage"],
    relatedAlerts: MOCK_ALERTS.filter((a) => a.severity === "high" || a.severity === "critical").map((a) => a.id),
  },
  {
    id: "inc-002",
    ts: Date.now() - 1000 * 60 * 55,
    title: "Non-cooperative track in perimeter",
    severity: "medium",
    status: "open",
    detectionId: MOCK_DETECTIONS[3]?.id,
    zoneName: "KSC Perimeter",
    summary:
      "Remote ID not decoded. Operator estimate unavailable. Monitoring for escalation.",
    assignedTo: "OPS-1",
    tags: ["monitor"],
    relatedAlerts: [],
  },
  {
    id: "inc-003",
    ts: Date.now() - 1000 * 60 * 140,
    title: "Whitelisted vendor flight",
    severity: "low",
    status: "contained",
    detectionId: MOCK_DETECTIONS[6]?.id,
    zoneName: "Coastal Corridor",
    summary:
      "Flight matches approved vendor window; no action required unless behavior changes.",
    assignedTo: "OPS-3",
    tags: ["whitelist"],
    relatedAlerts: [],
  },
];

export const rules: DetectionRule[] = [
  {
    id: "rule-001",
    name: "Hard Exclusion: VAB / Launch Complex",
    enabled: true,
    severity: "critical",
    zoneIds: ["z-vab"],
    minSeverity: "medium",
    requireNonCooperative: true,
    lastUpdatedTs: Date.now() - 1000 * 60 * 60 * 8,
    hits24h: 3,
    description:
      "Escalate to CRITICAL when a non-cooperative track enters the VAB exclusion radius.",
  },
  {
    id: "rule-002",
    name: "Perimeter Escalation",
    enabled: true,
    severity: "high",
    zoneIds: ["z-ksc-perimeter"],
    minSeverity: "low",
    requireNonCooperative: false,
    lastUpdatedTs: Date.now() - 1000 * 60 * 60 * 30,
    hits24h: 11,
    description:
      "Escalate when a track is inside KSC perimeter and severity is LOW+.",
  },
  {
    id: "rule-003",
    name: "Coastal Corridor Noise Filter",
    enabled: false,
    severity: "medium",
    zoneIds: ["z-coastal"],
    minSeverity: "low",
    requireNonCooperative: false,
    lastUpdatedTs: Date.now() - 1000 * 60 * 60 * 72,
    hits24h: 28,
    description:
      "Disabled: used to de-noise false positives in coastal corridor during high clutter conditions.",
  },
  {
    id: "rule-004",
    name: "Unknown Model + Non-Cooperative",
    enabled: true,
    severity: "high",
    minSeverity: "info",
    requireNonCooperative: true,
    lastUpdatedTs: Date.now() - 1000 * 60 * 12,
    hits24h: 7,
    description:
      "Escalate unknown model tracks when Remote ID is missing or non-cooperative.",
  },
];

export const reports: Report[] = [
  {
    id: "rep-001",
    ts: Date.now() - 1000 * 60 * 90,
    title: "Daily UAS Summary (KSC Region)",
    classification: "CUI",
    author: "Intel Cell",
    summary:
      "Multiple tracks observed with two high-severity entries near restricted areas. No confirmed operator interdiction events. Recommend continued monitoring and rule tuning for coastal corridor false positives.",
    tags: ["daily", "summary", "ksc"],
    relatedDetections: [MOCK_DETECTIONS[0]?.id, MOCK_DETECTIONS[3]?.id].filter(Boolean) as string[],
    relatedIncidents: ["inc-001", "inc-002"],
    relatedAlerts: MOCK_ALERTS.map((a) => a.id),
  },
  {
    id: "rep-002",
    ts: Date.now() - 1000 * 60 * 240,
    title: "Incident Review: Restricted Zone Entry",
    classification: "CUI",
    author: "Analyst 7",
    summary:
      "Review of restricted-entry incident. Correlated sensor sources indicate probable RF Remote ID spoofing attempt. Recommend cross-checking fused radar track confidence weighting and operator estimate smoothing.",
    tags: ["incident", "review", "rules"],
    relatedDetections: [MOCK_DETECTIONS[0]?.id].filter(Boolean) as string[],
    relatedIncidents: ["inc-001"],
    relatedAlerts: MOCK_ALERTS.filter((a) => a.severity === "high" || a.severity === "critical").map((a) => a.id),
  },
];