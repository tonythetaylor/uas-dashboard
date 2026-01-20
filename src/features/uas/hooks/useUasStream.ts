import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Detection, DetectionStatus, Severity, Zone, SEVERITY_ORDER } from "../types";
import { buildInitialZones, evolveDetection, makeAlert, makeDetection, shouldAlert } from "../mock/engine";

export function useUasStream() {
  const [zones] = useState<Zone[]>(() => buildInitialZones());
  const [detections, setDetections] = useState<Detection[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const [isLive, setIsLive] = useState(true);
  const [tickMs, setTickMs] = useState(1200);

  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;

    const init = Array.from({ length: 8 }).map(() => makeDetection(zones));
    setDetections(init);

    const initAlerts = init.filter((d) => shouldAlert(d, zones)).slice(0, 6).map((d) => makeAlert(d, zones));
    setAlerts(initAlerts);
  }, [zones]);

  useEffect(() => {
    if (!isLive) return;

    const handle = window.setInterval(() => {
      setDetections((prev) => {
        let next = prev.map((d) => evolveDetection(d, zones));

        if (Math.random() < 0.35 && next.length < 18) next = [makeDetection(zones), ...next];
        if (Math.random() < 0.15 && next.length > 6) next = next.slice(0, next.length - 1);

        const newest = next.slice(0, 3);
        const newAlerts: Alert[] = [];
        for (const d of newest) {
          if (shouldAlert(d, zones) && Math.random() < 0.55) newAlerts.push(makeAlert(d, zones));
        }
        if (newAlerts.length) setAlerts((aPrev) => [...newAlerts, ...aPrev].slice(0, 30));

        return next;
      });
    }, tickMs);

    return () => window.clearInterval(handle);
  }, [isLive, tickMs, zones]);

  const stats = useMemo(() => {
    const total = detections.length;
    const unknown = detections.filter((d) => d.status === "unknown").length;
    const highCritical = detections.filter((d) => d.severity === "high" || d.severity === "critical").length;
    const inZones = detections.filter((d) => d.zoneIds.length > 0).length;
    return { total, unknown, highCritical, inZones };
  }, [detections]);

  function toggleWhitelist(id: string) {
    setDetections((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nextStatus: DetectionStatus = d.status === "whitelisted" ? "unknown" : "whitelisted";
        // keep severity recalculated by engine on next tick; for now just flip status
        return { ...d, status: nextStatus };
      })
    );
  }

  function filterDetections(opts: { search: string; showWhitelisted: boolean; minSeverity: Severity }) {
    const q = opts.search.trim().toLowerCase();
    return detections.filter((d) => {
      if (!opts.showWhitelisted && d.status === "whitelisted") return false;
      if (SEVERITY_ORDER[d.severity] < SEVERITY_ORDER[opts.minSeverity]) return false;
      if (!q) return true;
      return (
        d.uasSerial.toLowerCase().includes(q) ||
        d.uasModel.toLowerCase().includes(q) ||
        d.status.toLowerCase().includes(q)
      );
    });
  }

  return {
    zones,
    detections,
    alerts,
    stats,

    isLive,
    setIsLive,
    tickMs,
    setTickMs,

    toggleWhitelist,
    filterDetections,
  };
}