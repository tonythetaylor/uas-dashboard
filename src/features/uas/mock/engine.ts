import {
  Alert,
  Detection,
  DetectionSource,
  DetectionStatus,
  SEVERITY_ORDER,
  Severity,
  UasModel,
  Zone,
} from "../types";

export const KSC_CENTER = { lat: 28.5729, lon: -80.6490 }; // approx KSC area

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const uuid = (p = "") => p + Math.random().toString(16).slice(2) + Date.now().toString(16);

// --- Geo helpers ---
const R_EARTH_M = 6371000;

function toRad(d: number) {
  return (d * Math.PI) / 180;
}

function haversineM(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * R_EARTH_M * Math.asin(Math.sqrt(s));
}

/**
 * Move from a point by a distance (meters) along a bearing (degrees).
 * Bearing: 0 = north, 90 = east.
 */
function movePointM(
  start: { lat: number; lon: number },
  distanceM: number,
  bearingDeg: number
) {
  const brng = toRad(bearingDeg);
  const lat1 = toRad(start.lat);
  const lon1 = toRad(start.lon);

  const angDist = distanceM / R_EARTH_M;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angDist) +
      Math.cos(lat1) * Math.sin(angDist) * Math.cos(brng)
  );

  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(angDist) * Math.cos(lat1),
      Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2)
    );

  return { lat: (lat2 * 180) / Math.PI, lon: (lon2 * 180) / Math.PI };
}

/**
 * Random point within radius meters of a center.
 */
function randomAround(center: { lat: number; lon: number }, radiusM: number) {
  // uniform over area: r = sqrt(u)*R
  const u = Math.random();
  const r = Math.sqrt(u) * radiusM;
  const t = Math.random() * Math.PI * 2;

  // Convert local ENU meters to bearing+distance
  const east = Math.cos(t) * r;
  const north = Math.sin(t) * r;

  // Bearing from north clockwise
  const bearing = (Math.atan2(east, north) * 180) / Math.PI; // atan2(x,y)
  const bearingNorm = (bearing + 360) % 360;
  const distance = Math.sqrt(east * east + north * north);

  return movePointM(center, distance, bearingNorm);
}

function zonesForLatLon(pt: { lat: number; lon: number }, zones: Zone[]) {
  return zones
    .filter((z) => haversineM(pt, z.center) <= z.radiusM)
    .map((z) => z.id);
}

// --- Zones (approx) ---
export function buildInitialZones(): Zone[] {
  return [
    {
      id: "z-lc39b",
      name: "LC-39B Priority Zone",
      center: { lat: 28.6272, lon: -80.6210 }, // approx LC-39B
      radiusM: 2500,
      alertThreshold: "medium",
    },
    {
      id: "z-vab",
      name: "Vehicle Assembly Building",
      center: { lat: 28.5856, lon: -80.6509 }, // approx VAB
      radiusM: 1800,
      alertThreshold: "low",
    },
    {
      id: "z-public",
      name: "Public Access Edge",
      center: { lat: 28.5300, lon: -80.7400 }, // illustrative
      radiusM: 3500,
      alertThreshold: "high",
    },
  ];
}

// --- Sensor source logic (NEW) ---
const SOURCES: DetectionSource[] = ["RF", "Radar", "EO", "RemoteID", "Acoustic"];

function pickSource(status: DetectionStatus): DetectionSource {
  // Unknown hits are commonly RF/Radar/RemoteID (non-cooperative / early-stage)
  if (status === "unknown") {
    return pick(["RF", "Radar", "RemoteID"] as DetectionSource[]);
  }
  // Known/whitelisted can be EO confirmed or fused
  return pick([...SOURCES, "Fused"] as DetectionSource[]);
}

// --- Severity logic ---
function computeSeverity(
  model: UasModel,
  status: DetectionStatus,
  speedKts: number,
  altitudeFt: number
): Severity {
  let base: Severity = "info";
  if (status === "unknown") base = "medium";
  if (status === "whitelisted") base = "low";
  if (status === "known") base = "info";

  const risky =
    (speedKts > 35 ? 1 : 0) +
    (altitudeFt < 250 ? 1 : 0) +
    (model === "Unknown" ? 1 : 0);

  const bump = risky + (status === "unknown" ? 1 : 0);

  const scale: Severity[] = ["info", "low", "medium", "high", "critical"];
  const idx = clamp(scale.indexOf(base) + bump, 0, scale.length - 1);
  return scale[idx];
}

// --- Detection generation ---
export function makeDetection(zones: Zone[]): Detection {
  const uasModel: UasModel = pick([
    "DJI Mini 3",
    "DJI Mavic 3",
    "Autel Evo II",
    "Parrot Anafi",
    "Skydio 2+",
    "Unknown",
  ]);

  const status: DetectionStatus = pick(["unknown", "unknown", "known", "whitelisted"]);

  // NEW: assign a sensor source
  const source = pickSource(status);

  // generate a track within ~30km of KSC
  const pos = randomAround(KSC_CENTER, 30_000);

  const speedKts = Math.round(rand(5, 55));
  const altitudeFt = Math.round(rand(60, 800));
  const headingDeg = Math.round(rand(0, 359));

  const zoneIds = zonesForLatLon(pos, zones);
  const severity = computeSeverity(uasModel, status, speedKts, altitudeFt);

  // operator estimate within ~1.5km – 8km
  const op = randomAround(pos, rand(1500, 8000));

  return {
    id: uuid("det_"),
    ts: Date.now(),

    uasSerial:
      status === "unknown"
        ? `UNK-${Math.floor(rand(10000, 99999))}`
        : `SN-${Math.floor(rand(100000, 999999))}`,

    uasModel,
    status,
    severity,

    source, // NEW

    lat: pos.lat,
    lon: pos.lon,

    altitudeFt,
    speedKts,
    headingDeg,

    operator: {
      lat: op.lat,
      lon: op.lon,
      confidence: Math.round(rand(35, 95)),
    },

    zoneIds,
  };
}

export function evolveDetection(d: Detection, zones: Zone[]): Detection {
  // Convert speed in knots to meters per tick step.
  // We don’t know tick interval here; keep it "visual":
  // move 50m–220m per evolution step based on speed.
  const stepM = clamp(d.speedKts * 2.2 + rand(-30, 30), 30, 260);

  const headingDeg = (d.headingDeg + Math.round(rand(-12, 12)) + 360) % 360;
  const pos = movePointM({ lat: d.lat, lon: d.lon }, stepM, headingDeg);

  const speedKts = clamp(Math.round(d.speedKts + rand(-4, 5)), 0, 80);
  const altitudeFt = clamp(Math.round(d.altitudeFt + rand(-30, 40)), 20, 1500);

  const zoneIds = zonesForLatLon(pos, zones);
  const severity = computeSeverity(d.uasModel, d.status, speedKts, altitudeFt);

  // NEW: occasionally “upgrade” a track to Fused
  let source: DetectionSource = d.source;
  if (source !== "Fused" && Math.random() < 0.08) {
    source = "Fused";
  }

  return {
    ...d,
    ts: Date.now(),
    lat: pos.lat,
    lon: pos.lon,
    speedKts,
    altitudeFt,
    headingDeg,
    zoneIds,
    severity,
    source, // NEW
    operator: {
      ...d.operator,
      confidence: clamp(Math.round(d.operator.confidence + rand(-3, 3)), 10, 99),
    },
  };
}

// --- Alerting ---
export function shouldAlert(det: Detection, zones: Zone[]) {
  if (det.status === "unknown" && SEVERITY_ORDER[det.severity] >= SEVERITY_ORDER["medium"])
    return true;

  for (const zid of det.zoneIds) {
    const z = zones.find((zz) => zz.id === zid);
    if (!z) continue;
    if (SEVERITY_ORDER[det.severity] >= SEVERITY_ORDER[z.alertThreshold]) return true;
  }
  return false;
}

export function makeAlert(det: Detection, zones: Zone[]): Alert {
  const zoneName = det.zoneIds.length
    ? zones.find((z) => z.id === det.zoneIds[0])?.name
    : undefined;

  const title =
    det.status === "unknown"
      ? "Unknown UAS Detected"
      : det.status === "whitelisted"
      ? "Whitelisted UAS Activity"
      : "Known UAS Activity";

  const message = [
    `${det.uasModel} (${det.uasSerial})`,
    `Src ${det.source}`, // NEW: include source in alert text
    `Alt ${det.altitudeFt} ft`,
    `Spd ${det.speedKts} kts`,
    `Hdg ${det.headingDeg}°`,
    zoneName ? `Zone: ${zoneName}` : undefined,
  ]
    .filter(Boolean)
    .join(" • ");

  return {
    id: uuid("al_"),
    ts: Date.now(),
    detectionId: det.id,
    title,
    severity: det.severity,
    message,
    zoneName,
  };
}