export type Severity = "info" | "low" | "medium" | "high" | "critical";

export type DetectionStatus = "unknown" | "whitelisted" | "known";

export type Zone = {
  id: string;
  name: string;

  // Real-world center point in lat/lon
  center: { lat: number; lon: number };

  // Real operational radius in meters
  radiusM: number;

  // Minimum severity that should trigger alerts for this zone
  alertThreshold: Severity;
};

export type UasModel =
  | "DJI Mini 3"
  | "DJI Mavic 3"
  | "Autel Evo II"
  | "Parrot Anafi"
  | "Skydio 2+"
  | "Unknown";

export type DetectionSource =
  | "RF"
  | "Radar"
  | "EO"
  | "RemoteID"
  | "Acoustic"
  | "Fused";

export type Detection = {
  id: string;
  ts: number;

  uasSerial: string;
  uasModel: UasModel;

  status: DetectionStatus;
  severity: Severity;

  // NEW – how the track was produced
  source: DetectionSource;

  lat: number;
  lon: number;

  altitudeFt: number;
  speedKts: number;
  headingDeg: number;

  operator: {
    lat: number;
    lon: number;
    confidence: number;
  };

  zoneIds: string[];
};

export type Alert = {
  id: string;
  ts: number;

  detectionId: string;

  title: string;
  severity: Severity;
  message: string;

  zoneName?: string;
};

export const SEVERITY_ORDER: Record<Severity, number> = {
  info: 1,
  low: 2,
  medium: 3,
  high: 4,
  critical: 5,
};