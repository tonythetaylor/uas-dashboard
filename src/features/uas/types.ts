export type Severity = "info" | "low" | "medium" | "high" | "critical";
export type DetectionStatus = "unknown" | "whitelisted" | "known";

// How the track was primarily generated
export type SensorSource = "RF" | "RADAR" | "EOIR" | "FUSED";

// Cooperative status based on decoded Remote ID / ADS-B etc.
export type Cooperative = "cooperative" | "non_cooperative" | "unknown";

// Level of identification achieved
export type IdLevel =
  | "none"          // detected only
  | "class"         // class/group (small UAS / fixed wing / etc.)
  | "make_model"    // DJI Mavic 3 etc.
  | "serial"        // serial retrieved
  | "protocol"      // protocol/telemetry decoded
  | "operator_geo"; // operator estimated

// Provenance of the detection
export type DetectionSource =
  | "rf_remote_id"
  | "rf_telemetry_decode"
  | "primary_radar"
  | "passive_radar"
  | "eo_tracking"
  | "fusion_engine"
  | "manual_report"
  | "unknown";

// A single historical track sample
export type TrackPoint = {
  ts: number;
  lat: number;
  lon: number;
  altitudeFt?: number;
  speedKts?: number;
  headingDeg?: number;
  verticalSpeedFpm?: number;
};

// Restricted or monitored region
export type Zone = {
  id: string;
  name: string;
  center: { lat: number; lon: number };
  radiusM: number; // meters
  alertThreshold: Severity;
};

// Common models for mock realism
export type UasModel =
  | "DJI Mini 3"
  | "DJI Mavic 3"
  | "Autel Evo II"
  | "Parrot Anafi"
  | "Skydio 2+"
  | "Unknown";

// Core detection object
export type Detection = {
  id: string;

  // Timing
  ts: number;                 // last update time
  firstSeenTs: number;        // initial detection time
  lastAlertTs?: number;       // for alert throttling

  // Geometry
  lat: number;
  lon: number;

  // Range from a reference point (e.g., KSC_CENTER)
  rangeNm?: number;

  altitudeFt?: number;
  verticalSpeedFpm?: number;
  speedKts?: number;
  headingDeg?: number;

  // ID / classification
  status: DetectionStatus;
  severity: Severity;

  cooperative: Cooperative;
  idLevel: IdLevel;

  uasModel: UasModel;
  uasSerial?: string;
  protocol?: string;

  // Operator estimate (when available)
  operator?: {
    lat: number;
    lon: number;
    confidence: number; // 0–100
    method?: DetectionSource;
  };

  // How we got the track
  source?: DetectionSource;

  // Context
  zoneIds: string[];

  // Historical path
  history?: TrackPoint[];

  // Optional: confidence in the track itself
  trackConfidence?: number;
};

// Alerting object
export type Alert = {
  id: string;
  ts: number;
  detectionId: string;

  title: string;
  severity: Severity;
  message: string;

  zoneName?: string;

  // Realism metadata
  latencyMs?: number;
  rule?: string;
  source?: DetectionSource;
};

export const SEVERITY_ORDER: Record<Severity, number> = {
  info: 1,
  low: 2,
  medium: 3,
  high: 4,
  critical: 5,
};