import { useCallback, useMemo, useState } from "react";
import type { Detection, Severity, Zone, Alert } from "../features/uas/types";
import { SEVERITY_ORDER } from "../features/uas/types";
import type { Incident } from "../features/uas/types/incident";

import {
  MOCK_DETECTIONS,
  MOCK_ZONES,
  KSC_CENTER,
  makeAlertsFromDetections,
  makeIncidentsFromAlerts,
} from "./mockData";

// ------------------------------------
// Tiny helpers
// ------------------------------------
function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Very rough meters->degrees conversion (fine for mock motion)
function moveLatLon(lat: number, lon: number, metersNorth: number, metersEast: number) {
  const dLat = metersNorth / 111_111;
  const dLon = metersEast / (111_111 * Math.cos((lat * Math.PI) / 180));
  return { lat: lat + dLat, lon: lon + dLon };
}

function haversineMeters(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371e3;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  return R * c;
}

function inZone(det: { lat: number; lon: number }, z: Zone) {
  const d = haversineMeters({ lat: det.lat, lon: det.lon }, z.center);
  return d <= z.radiusM;
}

function computeZoneIds(det: { lat: number; lon: number }, zones: Zone[]) {
  return zones.filter((z) => inZone(det, z)).map((z) => z.id);
}

function maybeBumpSeverity(sev: Severity) {
  // tiny chance to escalate/de-escalate for realism
  const r = Math.random();
  const order = ["info", "low", "medium", "high", "critical"] as const;
  const idx = order.indexOf(sev);

  if (r < 0.03) return order[Math.min(order.length - 1, idx + 1)];
  if (r > 0.97) return order[Math.max(0, idx - 1)];
  return sev;
}

function recalcRangeNm(det: { lat: number; lon: number }) {
  const meters = haversineMeters(det, KSC_CENTER);
  const nm = meters / 1852;
  return Number(nm.toFixed(1));
}

// ------------------------------------
// Public hook
// ------------------------------------
export function useMockUas() {
  const [zones] = useState<Zone[]>(() => MOCK_ZONES);

  // keep detections in state so the UI re-renders when they change
  const [detections, setDetections] = useState<Detection[]>(() => {
    const zs = MOCK_ZONES; // ✅ stable and available during init
    return MOCK_DETECTIONS.map((d) => ({
      ...d,
      zoneIds: d.zoneIds?.length ? d.zoneIds : computeZoneIds(d, zs),
      rangeNm: d.rangeNm ?? recalcRangeNm(d),
      history: d.history?.length ? d.history : [{ ts: d.firstSeenTs, lat: d.lat, lon: d.lon }],
    }));
  });

  // ------------------------------------
  // Derived: Alerts + Incidents
  // ------------------------------------
  const alerts: Alert[] = useMemo(() => {
    return makeAlertsFromDetections(detections, zones);
  }, [detections, zones]);

  const incidents: Incident[] = useMemo(() => {
    return makeIncidentsFromAlerts(alerts);
  }, [alerts]);

  // ------------------------------------
  // Stats used by nav + pages
  // ------------------------------------
  const stats = useMemo(() => {
    const highCritical = detections.filter(
      (d) => d.severity === "high" || d.severity === "critical",
    ).length;

    const alertsHighCritical = alerts.filter(
      (a) => a.severity === "high" || a.severity === "critical",
    ).length;

    const openIncidents = incidents.filter(
      (i) => i.status === "open" || i.status === "triage",
    ).length;

    return {
      highCritical,
      alertsHighCritical,
      openIncidents,
      tracksTotal: detections.length,
      zonesTotal: zones.length,
    };
  }, [detections, alerts, incidents, zones.length]);

  // ------------------------------------
  // Filtering used by pages
  // ------------------------------------
  const filterDetections = useCallback(
    ({
      search,
      showWhitelisted,
      minSeverity,
    }: {
      search: string;
      showWhitelisted: boolean;
      minSeverity: Severity;
    }) => {
      const q = (search ?? "").trim().toLowerCase();
      const minOrd = SEVERITY_ORDER[minSeverity];

      return detections
        .filter((d) => (showWhitelisted ? true : d.status !== "whitelisted"))
        .filter((d) => SEVERITY_ORDER[d.severity] >= minOrd)
        .filter((d) => {
          if (!q) return true;
          const hay = [
            d.id,
            d.uasModel,
            d.uasSerial ?? "",
            d.protocol ?? "",
            d.status,
            d.severity,
            d.idLevel,
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        })
        .sort((a, b) => b.ts - a.ts);
    },
    [detections],
  );

  // ------------------------------------
  // Motion + tick simulation
  // ------------------------------------
  const simulateTick = useCallback(() => {
    setDetections((prev) => {
      const ts = Date.now();

      return prev.map((d) => {
        // Whitelisted tracks move less (usually known-friendly drones)
        const baseStep = d.status === "whitelisted" ? 6 : 14; // meters per tick
        const step = baseStep + Math.random() * baseStep;

        // Use heading if present, else random walk
        const heading = (d.headingDeg ?? Math.random() * 360) * (Math.PI / 180);

        // add some noise so they don’t all look like robots
        const drift = (Math.random() - 0.5) * 0.6; // radians
        const dir = heading + drift;

        const metersNorth = Math.cos(dir) * step;
        const metersEast = Math.sin(dir) * step;

        const moved = moveLatLon(d.lat, d.lon, metersNorth, metersEast);

        // keep them roughly around KSC to avoid flying to Georgia
        const distFromCenter = haversineMeters(moved, KSC_CENTER);
        const bounded =
          distFromCenter > 12_000
            ? // nudge back inward
              moveLatLon(d.lat, d.lon, -metersNorth * 0.65, -metersEast * 0.65)
            : moved;

        const nextSeverity = maybeBumpSeverity(d.severity);
        const nextHeading =
          ((d.headingDeg ?? (dir * 180) / Math.PI) + (Math.random() - 0.5) * 10 + 360) % 360;

        const nextAlt = clamp((d.altitudeFt ?? 150) + (Math.random() - 0.5) * 22, 40, 650);
        const nextSpd = clamp((d.speedKts ?? 20) + (Math.random() - 0.5) * 6, 2, 70);
        const nextVSpd = clamp((d.verticalSpeedFpm ?? 0) + (Math.random() - 0.5) * 60, -450, 450);

        const nextZoneIds = computeZoneIds(bounded, zones);
        const nextRangeNm = recalcRangeNm(bounded);

        const nextHistory = [...(d.history ?? [])];
        nextHistory.push({
          ts,
          lat: bounded.lat,
          lon: bounded.lon,
          altitudeFt: Math.round(nextAlt),
          speedKts: Math.round(nextSpd),
          headingDeg: Math.round(nextHeading),
          verticalSpeedFpm: Math.round(nextVSpd),
        });

        // cap history for performance
        const cappedHistory = nextHistory.slice(-40);

        return {
          ...d,
          ts,
          lat: bounded.lat,
          lon: bounded.lon,
          rangeNm: nextRangeNm,
          severity: nextSeverity,
          headingDeg: Math.round(nextHeading),
          altitudeFt: Math.round(nextAlt),
          speedKts: Math.round(nextSpd),
          verticalSpeedFpm: Math.round(nextVSpd),
          zoneIds: nextZoneIds,
          history: cappedHistory,
          trackConfidence: clamp((d.trackConfidence ?? 75) + (Math.random() - 0.5) * 4, 35, 99),
        };
      });
    });
  }, [zones]);

  // Nice to have: expose a stable snapshot for callers
  return useMemo(
    () => ({
      zones,
      detections,
      alerts,
      incidents,
      stats,
      filterDetections,
      simulateTick,
    }),
    [zones, detections, alerts, incidents, stats, filterDetections, simulateTick],
  );
}