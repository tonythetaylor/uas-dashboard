import React, { useMemo, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Detection, Zone } from "../types";
import { severityLabel } from "./UasBadges";
import { KSC_CENTER } from "../mock/engine";

import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

// Fix default Leaflet marker icons in Vite (common gotcha)
L.Icon.Default.mergeOptions({
  iconRetinaUrl: marker2x,
  iconUrl: marker,
  shadowUrl: shadow,
});

function LeafletSizeFix() {
  const map = useMap();

  useEffect(() => {
    // invalidateSize is needed when the map is inside flex/grid containers
    // do a couple passes to avoid "dead click zones" after layout settles
    const t1 = window.setTimeout(() => map.invalidateSize(), 0);
    const t2 = window.setTimeout(() => map.invalidateSize(), 120);

    const onResize = () => map.invalidateSize();
    window.addEventListener("resize", onResize);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", onResize);
    };
  }, [map]);

  return null;
}

function MapFocusOnSelect({
  lat,
  lon,
}: {
  lat: number | null;
  lon: number | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (lat == null || lon == null) return;
    // Smooth pan without changing zoom; prevents weird jumps on mobile
    map.panTo([lat, lon], { animate: true, duration: 0.35 });
  }, [lat, lon, map]);

  return null;
}

function severityDot(sev: Detection["severity"]) {
  const color =
    sev === "critical"
      ? "#dc2626"
      : sev === "high"
      ? "#ea580c"
      : sev === "medium"
      ? "#eab308"
      : sev === "low"
      ? "#2563eb"
      : "#64748b";

  return L.divIcon({
    className: "",
    html: `<div style="
      width:12px;height:12px;border-radius:9999px;
      background:${color};
      box-shadow:0 1px 2px rgba(0,0,0,.2);
      border:2px solid white;
    "></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

export function MapPanel({
  zones,
  detections,
  selectedId,
  onSelect,
}: {
  zones: Zone[];
  detections: Detection[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const selected = useMemo(
    () => detections.find((d) => d.id === selectedId) ?? null,
    [detections, selectedId],
  );

  const centerLat = selected?.lat ?? KSC_CENTER.lat;
  const centerLon = selected?.lon ?? KSC_CENTER.lon;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            Operational Map (KSC)
          </div>
          <div className="text-xs text-slate-500">
            Real map centered on Kennedy Space Center
          </div>
        </div>
        <span className="text-xs text-slate-600">OSM tiles</span>
      </div>

      {/* Controlled height, slightly smaller. z-0 prevents Leaflet panes from escaping above sticky header */}
      <div className="relative z-0 h-[300px] sm:h-[380px] lg:h-[440px] bg-slate-50">
        <MapContainer
          center={[centerLat, centerLon]}
          zoom={11}
          scrollWheelZoom
          preferCanvas
          className="h-full w-full relative z-0"
          style={{
            // Critical: keep Leaflet below your sticky header on mobile Safari
            zIndex: 0,
            // Prevent iOS from doing weird scroll locking
            touchAction: "pan-x pan-y",
          }}
        >
          <LeafletSizeFix />
          <MapFocusOnSelect
            lat={selected ? selected.lat : null}
            lon={selected ? selected.lon : null}
          />

          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Zones */}
          {zones.map((z) => (
            <Circle
              key={z.id}
              center={[z.center.lat, z.center.lon]}
              radius={z.radiusM}
              pathOptions={{ color: "#64748b", weight: 1, fillOpacity: 0.08 }}
            >
              <Tooltip direction="top" sticky>
                <div className="text-xs">
                  <div className="font-semibold">{z.name}</div>
                  <div>Alert ≥ {z.alertThreshold}</div>
                </div>
              </Tooltip>
            </Circle>
          ))}

          {/* Detections */}
          {detections.map((d) => (
            <Marker
              key={d.id}
              position={[d.lat, d.lon]}
              icon={severityDot(d.severity)}
              eventHandlers={{ click: () => onSelect(d.id) }}
            >
              <Popup>
                <div className="text-xs">
                  <div className="font-semibold">{d.uasModel}</div>
                  <div className="text-slate-600">{d.uasSerial}</div>
                  <div className="mt-1">
                    {severityLabel(d.severity)} • {d.status}
                  </div>
                  <div className="mt-1">
                    Alt {d.altitudeFt} ft • Spd {d.speedKts} kts • Hdg{" "}
                    {d.headingDeg}°
                  </div>
                  <div className="mt-1">
                    Operator conf {d.operator.confidence}%<br />
                    Op est: {d.operator.lat.toFixed(4)},{" "}
                    {d.operator.lon.toFixed(4)}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Selected operator estimate */}
          {selected ? (
            <Circle
              center={[selected.operator.lat, selected.operator.lon]}
              radius={120}
              pathOptions={{ color: "#0f172a", weight: 1, fillOpacity: 0.08 }}
            >
              <Tooltip sticky>Estimated operator location</Tooltip>
            </Circle>
          ) : null}
        </MapContainer>

        {/* Overlay hint (won't block clicks) */}
        <div className="pointer-events-none absolute left-3 bottom-3 z-10 rounded-xl bg-white/90 backdrop-blur px-3 py-2 text-[11px] ring-1 ring-slate-200">
          Click a marker to select a track • Zones are illustrative
        </div>
      </div>
    </div>
  );
}