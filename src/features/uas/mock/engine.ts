import {
  Alert,
  Detection,
  DetectionStatus,
  SEVERITY_ORDER,
  Severity,
  UasModel,
  Zone,
  SensorSource,
  Cooperative,
  IdLevel,
  DetectionSource,
  TrackPoint,
} from "../types";

export const KSC_CENTER = { lat: 28.5729, lon: -80.649 };

// --------------------
// Utility
// --------------------
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p: number) => Math.random() < p;
const uuid = (p = "") =>
  p + Math.random().toString(16).slice(2) + Date.now().toString(16);

// NM → meters
const NM_TO_M = 1852;

const R_EARTH_M = 6371000;
const toRad = (d: number) => (d * Math.PI) / 180;

function haversineM(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * R_EARTH_M * Math.asin(Math.sqrt(s));
}

function movePointM(
  start: { lat: number; lon: number },
  distanceM: number,
  bearingDeg: number,
) {
  const brng = toRad(bearingDeg);
  const lat1 = toRad(start.lat);
  const lon1 = toRad(start.lon);
  const angDist = distanceM / R_EARTH_M;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angDist) +
      Math.cos(lat1) * Math.sin(angDist) * Math.cos(brng),
  );

  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(angDist) * Math.cos(lat1),
      Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2),
    );

  return { lat: (lat2 * 180) / Math.PI, lon: (lon2 * 180) / Math.PI };
}

function randomAround(center: { lat: number; lon: number }, radiusM: number) {
  const u = Math.random();
  const r = Math.sqrt(u) * radiusM;
  const t = Math.random() * Math.PI * 2;

  const east = Math.cos(t) * r;
  const north = Math.sin(t) * r;

  const bearing = (Math.atan2(east, north) * 180) / Math.PI;
  const bearingNorm = (bearing + 360) % 360;
  const distance = Math.sqrt(east * east + north * north);

  return movePointM(center, distance, bearingNorm);
}

function zonesForLatLon(pt: { lat: number; lon: number }, zones: Zone[]) {
  return zones
    .filter((z) => haversineM(pt, z.center) <= z.radiusM)
    .map((z) => z.id);
}

// --------------------
// Requirement profiles
// --------------------
export type ReqProfile = {
  name: "REQ_40NMI" | "GOAL_100NMI";

  detectionRangeNm: number; // 40 req, 100 goal
  identificationMaxNm: number; // where model/serial becomes plausible
  operatorGeoMaxNm: number; // where operator geolocation plausible
  updateMs: number; // target update cadence
  alertLatencyMs: [number, number]; // simulate alerting latency

  // very low but non-zero
  falseAlarmRate: number;

  maxAltitudeFt: number;
  typicalAltitudeFt: [number, number];
  typicalSpeedKts: [number, number];
};

export const PROFILES: Record<ReqProfile["name"], ReqProfile> = {
  REQ_40NMI: {
    name: "REQ_40NMI",
    detectionRangeNm: 40,
    identificationMaxNm: 18,
    operatorGeoMaxNm: 12,
    updateMs: 1200,
    alertLatencyMs: [150, 900],
    falseAlarmRate: 0.0015,
    maxAltitudeFt: 6000,
    typicalAltitudeFt: [80, 1200],
    typicalSpeedKts: [5, 55],
  },
  GOAL_100NMI: {
    name: "GOAL_100NMI",
    detectionRangeNm: 100,
    identificationMaxNm: 25,
    operatorGeoMaxNm: 15,
    updateMs: 1200,
    alertLatencyMs: [150, 950],
    falseAlarmRate: 0.001,
    maxAltitudeFt: 8000,
    typicalAltitudeFt: [120, 1800],
    typicalSpeedKts: [8, 70],
  },
};

// Pick one profile for the sim:
export const ACTIVE_PROFILE: ReqProfile = PROFILES.REQ_40NMI;

// --------------------
// Zones
// --------------------
export function buildInitialZones(): Zone[] {
  return [
    {
      id: "z-lc39b",
      name: "LC-39B Priority Zone",
      center: { lat: 28.6272, lon: -80.621 },
      radiusM: 2500,
      alertThreshold: "medium",
    },
    {
      id: "z-vab",
      name: "Vehicle Assembly Building",
      center: { lat: 28.5856, lon: -80.6509 },
      radiusM: 1800,
      alertThreshold: "low",
    },
    {
      id: "z-public",
      name: "Public Access Edge",
      center: { lat: 28.53, lon: -80.74 },
      radiusM: 3500,
      alertThreshold: "high",
    },
  ];
}

// --------------------
// Realism helpers
// --------------------
function pickSource(sensor: SensorSource, coop: Cooperative): DetectionSource {
  if (sensor === "FUSED") return "fusion_engine";
  if (sensor === "EOIR") return "eo_tracking";
  if (sensor === "RADAR") return pick(["primary_radar", "passive_radar"]);
  // RF
  if (coop === "cooperative") return pick(["rf_remote_id", "rf_telemetry_decode"]);
  return pick(["rf_telemetry_decode", "unknown"]);
}

function sensorForRange(rangeNm: number): SensorSource {
  // Rough: farther tends to be radar-based, closer enables RF/EO and fusion
  if (rangeNm > 45) return chance(0.75) ? "RADAR" : "FUSED";
  if (rangeNm > 20) return chance(0.55) ? "RADAR" : "FUSED";
  if (rangeNm > 8) return chance(0.45) ? "FUSED" : "RF";
  return pick(["FUSED", "RF", "EOIR"]);
}

function cooperativeFor(sensor: SensorSource): Cooperative {
  if (sensor === "RF") return chance(0.55) ? "cooperative" : "non_cooperative";
  if (sensor === "FUSED") return chance(0.35) ? "cooperative" : "non_cooperative";
  return chance(0.15) ? "cooperative" : "non_cooperative";
}

function idLevelFor(
  rangeNm: number,
  sensor: SensorSource,
  coop: Cooperative,
  profile: ReqProfile,
): IdLevel {
  if (rangeNm > profile.identificationMaxNm) return "none";

  const closeness = clamp(1 - rangeNm / profile.identificationMaxNm, 0, 1); // 0..1
  const base =
    sensor === "RF"
      ? 0.75
      : sensor === "FUSED"
      ? 0.65
      : sensor === "EOIR"
      ? 0.55
      : 0.35; // RADAR alone weaker for ID

  const p = clamp(base * (0.35 + 0.65 * closeness), 0, 1);
  if (!chance(p)) return "class";

  const rfBoost = sensor === "RF" || sensor === "FUSED";
  if (coop === "cooperative" && rfBoost && chance(0.55 + 0.35 * closeness)) {
    if (chance(0.45 + 0.4 * closeness)) return "serial";
    return "protocol";
  }

  return chance(0.55) ? "make_model" : "class";
}

function operatorPossible(rangeNm: number, profile: ReqProfile) {
  if (rangeNm > profile.operatorGeoMaxNm) return false;
  const closeness = clamp(1 - rangeNm / profile.operatorGeoMaxNm, 0, 1);
  return chance(0.35 + 0.55 * closeness);
}

function computeSeverity(
  model: UasModel,
  status: DetectionStatus,
  speedKts: number,
  altitudeFt: number,
  idLevel: IdLevel,
): Severity {
  let base: Severity = "info";
  if (status === "unknown") base = "medium";
  if (status === "whitelisted") base = "low";
  if (status === "known") base = "info";

  const risky =
    (speedKts > 35 ? 1 : 0) +
    (altitudeFt < 250 ? 1 : 0) +
    (model === "Unknown" ? 1 : 0) +
    (idLevel === "none" ? 1 : 0);

  const bump = risky + (status === "unknown" ? 1 : 0);
  const scale: Severity[] = ["info", "low", "medium", "high", "critical"];
  const idx = clamp(scale.indexOf(base) + bump, 0, scale.length - 1);
  return scale[idx];
}

function makeTrackPoint(d: {
  ts: number;
  lat: number;
  lon: number;
  altitudeFt: number;
  speedKts: number;
  headingDeg: number;
  verticalSpeedFpm: number;
}): TrackPoint {
  return {
    ts: d.ts,
    lat: d.lat,
    lon: d.lon,
    altitudeFt: d.altitudeFt,
    speedKts: d.speedKts,
    headingDeg: d.headingDeg,
    verticalSpeedFpm: d.verticalSpeedFpm,
  };
}

// --------------------
// Detection generation
// --------------------
export function makeDetection(
  zones: Zone[],
  profile: ReqProfile = ACTIVE_PROFILE,
): Detection {
  const maxM = profile.detectionRangeNm * NM_TO_M;

  // Bias: more tracks nearer KSC, fewer at the edge
  const distM = Math.sqrt(Math.random()) * maxM;
  const bearing = rand(0, 360);
  const pos = movePointM(KSC_CENTER, distM, bearing);

  const rangeNm = haversineM(KSC_CENTER, pos) / NM_TO_M;

  const sensor = sensorForRange(rangeNm);
  const cooperative = cooperativeFor(sensor);

  const uasModel: UasModel = pick([
    "DJI Mini 3",
    "DJI Mavic 3",
    "Autel Evo II",
    "Parrot Anafi",
    "Skydio 2+",
    "Unknown",
  ]);

  const status: DetectionStatus = pick(["unknown", "unknown", "known", "whitelisted"]);

  const speedKts = Math.round(
    rand(profile.typicalSpeedKts[0], profile.typicalSpeedKts[1]),
  );
  const altitudeFt = Math.round(
    rand(profile.typicalAltitudeFt[0], profile.typicalAltitudeFt[1]),
  );
  const headingDeg = Math.round(rand(0, 359));
  const verticalSpeedFpm = Math.round(rand(-500, 500));

  const idLevel = idLevelFor(rangeNm, sensor, cooperative, profile);
  const source = pickSource(sensor, cooperative);

  const uasSerial =
    idLevel === "serial" || idLevel === "protocol" || idLevel === "operator_geo"
      ? cooperative === "cooperative"
        ? `SN-${Math.floor(rand(100000, 999999))}`
        : `UNK-${Math.floor(rand(10000, 99999))}`
      : undefined;

  const protocol =
    idLevel === "protocol" || idLevel === "serial" || idLevel === "operator_geo"
      ? pick(["RemoteID", "DJI_OcuSync", "LTE_C2", "Proprietary_RF"])
      : undefined;

  let operator: Detection["operator"] | undefined = undefined;
  if (operatorPossible(rangeNm, profile)) {
    const op = randomAround(pos, rand(1500, 8000));
    operator = {
      lat: op.lat,
      lon: op.lon,
      confidence: Math.round(rand(45, 95)),
      method: source,
    };
  }

  const zoneIds = zonesForLatLon(pos, zones);
  const severity = computeSeverity(uasModel, status, speedKts, altitudeFt, idLevel);

  const now = Date.now();
  const history: TrackPoint[] = [
    makeTrackPoint({
      ts: now,
      lat: pos.lat,
      lon: pos.lon,
      altitudeFt,
      speedKts,
      headingDeg,
      verticalSpeedFpm,
    }),
  ];

  return {
    id: uuid("det_"),

    ts: now,
    firstSeenTs: now,

    lat: pos.lat,
    lon: pos.lon,
    rangeNm: Math.round(rangeNm * 10) / 10,

    altitudeFt,
    verticalSpeedFpm,
    speedKts,
    headingDeg,

    status,
    severity,

    cooperative,
    idLevel,

    uasModel: idLevel === "none" ? "Unknown" : uasModel,
    uasSerial,
    protocol,

    operator,
    source,

    zoneIds,
    history,

    // Optional realism fields (safe to keep even if you don't show them yet)
    trackConfidence: Math.round(rand(55, 98)),
  };
}

export function evolveDetection(
  d: Detection,
  zones: Zone[],
  profile: ReqProfile = ACTIVE_PROFILE,
): Detection {
  // The sim always produces these, but types allow absence. Guard anyway.
  const prevAlt = d.altitudeFt ?? 500;
  const prevSpd = d.speedKts ?? 15;
  const prevVSpd = d.verticalSpeedFpm ?? 0;
  const prevHdg = d.headingDeg ?? Math.round(rand(0, 359));
  const prevHistory = d.history ?? [];

  // Step distance based on speed
  const stepM = clamp(prevSpd * 2.0 + rand(-25, 25), 20, 260);

  const headingDeg = (prevHdg + Math.round(rand(-10, 10)) + 360) % 360;
  const pos = movePointM({ lat: d.lat, lon: d.lon }, stepM, headingDeg);

  const speedKts = clamp(Math.round(prevSpd + rand(-3, 4)), 0, 95);
  const verticalSpeedFpm = clamp(
    Math.round(prevVSpd + rand(-80, 80)),
    -1200,
    1200,
  );

  // dt ~ profile.updateMs, altitude change ft = (fpm * minutes)
  const deltaFt = verticalSpeedFpm * (profile.updateMs / 60000);
  const altitudeFt = clamp(
    Math.round(prevAlt + deltaFt + rand(-8, 8)),
    20,
    profile.maxAltitudeFt,
  );

  const rangeNm = haversineM(KSC_CENTER, pos) / NM_TO_M;

  const sensor = sensorForRange(rangeNm);
  const cooperative =
    d.cooperative === "unknown" ? cooperativeFor(sensor) : d.cooperative;

  const idLevel = idLevelFor(rangeNm, sensor, cooperative, profile);

  const uasSerial =
    idLevel === "serial" || idLevel === "protocol" || idLevel === "operator_geo"
      ? d.uasSerial
      : undefined;

  const protocol =
    idLevel === "protocol" || idLevel === "serial" || idLevel === "operator_geo"
      ? d.protocol
      : undefined;

  let operator = d.operator;
  if (!operatorPossible(rangeNm, profile)) operator = undefined;
  else if (!operator) {
    const op = randomAround(pos, rand(1500, 8000));
    operator = {
      lat: op.lat,
      lon: op.lon,
      confidence: Math.round(rand(45, 92)),
      method: d.source,
    };
  } else {
    operator = {
      ...operator,
      confidence: clamp(Math.round(operator.confidence + rand(-3, 3)), 20, 99),
    };
  }

  const zoneIds = zonesForLatLon(pos, zones);

  const severity = computeSeverity(
    d.uasModel,
    d.status,
    speedKts,
    altitudeFt,
    idLevel,
  );

  const now = Date.now();
  const nextHistory = [
    ...prevHistory,
    makeTrackPoint({
      ts: now,
      lat: pos.lat,
      lon: pos.lon,
      altitudeFt,
      speedKts,
      headingDeg,
      verticalSpeedFpm,
    }),
  ].slice(-40);

  const trackConfidence = clamp(
    Math.round((d.trackConfidence ?? 80) + rand(-3, 3)),
    35,
    99,
  );

  return {
    ...d,
    ts: now,
    lat: pos.lat,
    lon: pos.lon,
    rangeNm: Math.round(rangeNm * 10) / 10,

    speedKts,
    headingDeg,
    verticalSpeedFpm,
    altitudeFt,

    cooperative,
    idLevel,

    uasSerial,
    protocol,
    operator,

    zoneIds,
    severity,
    history: nextHistory,

    trackConfidence,
  };
}

// --------------------
// Alert logic w/ latency + low false alarms
// --------------------
export function shouldAlert(
  det: Detection,
  zones: Zone[],
  profile: ReqProfile = ACTIVE_PROFILE,
) {
  // extremely low false alarms; tune profile.falseAlarmRate
  if (chance(profile.falseAlarmRate)) return true;

  // Unknown + medium+ always
  if (
    det.status === "unknown" &&
    SEVERITY_ORDER[det.severity] >= SEVERITY_ORDER["medium"]
  )
    return true;

  // Zone threshold
  for (const zid of det.zoneIds) {
    const z = zones.find((zz) => zz.id === zid);
    if (!z) continue;
    if (SEVERITY_ORDER[det.severity] >= SEVERITY_ORDER[z.alertThreshold]) return true;
  }

  return false;
}

const fmt = (v: number | undefined | null, suffix = "") =>
  v == null ? "N/A" : `${v}${suffix}`;

export function makeAlert(
  det: Detection,
  zones: Zone[],
  profile: ReqProfile = ACTIVE_PROFILE,
): Alert {
  const zoneName = det.zoneIds.length
    ? zones.find((z) => z.id === det.zoneIds[0])?.name
    : undefined;

  const title =
    det.status === "unknown"
      ? "Unknown UAS Detected"
      : det.status === "whitelisted"
      ? "Whitelisted UAS Activity"
      : "Known UAS Activity";

  const parts = [
    `${det.uasModel}${det.uasSerial ? ` (${det.uasSerial})` : ""}`,
    det.rangeNm != null ? `Rng ${det.rangeNm} nm` : "Rng N/A",
    `Alt ${fmt(det.altitudeFt, " ft")}`,
    `VSpd ${fmt(det.verticalSpeedFpm, " fpm")}`,
    `Spd ${fmt(det.speedKts, " kts")}`,
    `Hdg ${fmt(det.headingDeg, "°")}`,
    det.operator ? `Op conf ${det.operator.confidence}%` : "Op est N/A",
    det.protocol ? `Proto ${det.protocol}` : "Proto N/A",
    det.idLevel ? `ID ${det.idLevel}` : undefined,
    det.source ? `Src ${det.source}` : undefined,
    zoneName ? `Zone: ${zoneName}` : undefined,
  ].filter(Boolean);

  const latencyMs = Math.round(
    rand(profile.alertLatencyMs[0], profile.alertLatencyMs[1]),
  );

  // Keep ts as "when user sees it" (simulates latency).
  // If you prefer "event time", set ts: Date.now() and store latency separately.
  const now = Date.now();

  return {
    id: uuid("al_"),
    ts: now + latencyMs,
    detectionId: det.id,
    title,
    severity: det.severity,
    message: parts.join(" • "),
    zoneName,
    latencyMs,
    rule: det.zoneIds.length ? "zone_threshold" : "unknown_medium_plus",
    source: det.source,
  };
}