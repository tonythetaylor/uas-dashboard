// --------------------
// Core enums / unions
// --------------------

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

// --------------------
// Track & zone models
// --------------------

export type TrackPoint = {
  ts: number;
  lat: number;
  lon: number;
  altitudeFt?: number;
  speedKts?: number;
  headingDeg?: number;
  verticalSpeedFpm?: number;
};

export type Zone = {
  id: string;
  name: string;
  center: { lat: number; lon: number };
  radiusM: number;
  alertThreshold: Severity;
};

// --------------------
// UAS models
// --------------------

export type UasModel =
  | "DJI Mini 3"
  | "DJI Mavic 3"
  | "Autel Evo II"
  | "Parrot Anafi"
  | "Skydio 2+"
  | "Unknown";

// --------------------
// Core Detection
// --------------------

export type Detection = {
  id: string;

  // Timing
  ts: number;
  firstSeenTs: number;
  lastAlertTs?: number;

  // Geometry
  lat: number;
  lon: number;
  rangeNm?: number;

  altitudeFt?: number;
  verticalSpeedFpm?: number;
  speedKts?: number;
  headingDeg?: number;

  // Classification
  status: DetectionStatus;
  severity: Severity;

  cooperative: Cooperative;
  idLevel: IdLevel;

  uasModel: UasModel;
  uasSerial?: string;
  protocol?: string;

  // Operator estimate
  operator?: {
    lat: number;
    lon: number;
    confidence: number; // 0–100
    method?: DetectionSource;
  };

  // Source provenance
  source?: DetectionSource;

  // Context
  zoneIds: string[];

  // Historical path
  history?: TrackPoint[];

  // Confidence in the track itself
  trackConfidence?: number;

  // --------------------
  // UI convenience (derived, NOT persisted)
  // --------------------

  /**
   * Convenience flag for UI logic.
   * DO NOT store — derive from `status === "whitelisted"`.
   */
  readonly isWhitelisted?: boolean;
};

// --------------------
// Alerts
// --------------------

export type Alert = {
  id: string;
  ts: number;
  detectionId: string;

  title: string;
  severity: Severity;
  message: string;

  zoneName?: string;

  latencyMs?: number;
  rule?: string;
  source?: DetectionSource;
};

// --------------------
// Helpers / constants
// --------------------

export const SEVERITY_ORDER: Record<Severity, number> = {
  info: 1,
  low: 2,
  medium: 3,
  high: 4,
  critical: 5,
};