import React, { useMemo, useEffect, useLayoutEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  Tooltip,
  useMap,
  Polyline,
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

function LeafletSizeFix({
  enabled = true,
  deps = [],
}: {
  enabled?: boolean;
  deps?: any[];
}) {
  const map = useMap();

  useLayoutEffect(() => {
    if (!enabled) return;

    const invalidateHard = () => {
      requestAnimationFrame(() => {
        // true = animate-less hard invalidate
        map.invalidateSize(true);

        // “Hard” nudge: forces Leaflet to recompute pane transforms
        const c = map.getCenter();
        map.setView(c, map.getZoom(), { animate: false });
      });
    };

    // Immediate + staged invalidates (cover your 180–220ms transitions)
    invalidateHard();
    const t1 = window.setTimeout(invalidateHard, 50);
    const t2 = window.setTimeout(invalidateHard, 180);
    const t3 = window.setTimeout(invalidateHard, 260);
    const t4 = window.setTimeout(invalidateHard, 380);

    window.addEventListener("resize", invalidateHard);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.removeEventListener("resize", invalidateHard);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, enabled, ...deps]);

  return null;
}

function MapFocusOnSelect({
  selectedId,
  lat,
  lon,
  follow = false,
}: {
  selectedId: string | null;
  lat: number | null;
  lon: number | null;
  follow?: boolean; // if true, keep following motion
}) {
  const map = useMap();
  const lastSelectedId = useRef<string | null>(null);

  useEffect(() => {
    if (lat == null || lon == null) return;

    // Pan only when the selection changes (no jitter on movement)
    if (!follow && lastSelectedId.current === selectedId) return;

    lastSelectedId.current = selectedId;
    map.panTo([lat, lon], { animate: true, duration: 0.35 });
  }, [selectedId, lat, lon, follow, map]);

  return null;
}

/**
 * Leaflet control = guaranteed above tile/marker panes.
 * This solves “my overlay text disappears” forever.
 */
function MapHintControl({ text }: { text: string }) {
  const map = useMap();

  useEffect(() => {
    const Hint = L.Control.extend({
      options: { position: "bottomleft" as L.ControlPosition },

      onAdd() {
        const div = L.DomUtil.create("div");

        div.className =
          "pointer-events-none select-none rounded-xl bg-white/95 backdrop-blur px-3 py-2 text-[11px] text-slate-900 ring-1 ring-slate-200 shadow-sm";

        div.innerText = text;

        L.DomEvent.disableClickPropagation(div);
        L.DomEvent.disableScrollPropagation(div);

        return div;
      },
    });

    const ctl = new Hint();
    ctl.addTo(map);

    return () => {
      ctl.remove();
    };
  }, [map, text]);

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

function severityStroke(sev: Detection["severity"]) {
  return sev === "critical"
    ? "#dc2626"
    : sev === "high"
      ? "#ea580c"
      : sev === "medium"
        ? "#eab308"
        : sev === "low"
          ? "#2563eb"
          : "#64748b";
}

export function MapPanel({
  zones,
  detections,
  selectedId,
  onSelect,
  fill = false,
  hideHeaderOnDesktop = false,
  resizeDeps = [],
  followSelected = false,
}: {
  zones: Zone[];
  detections: Detection[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  fill?: boolean;
  hideHeaderOnDesktop?: boolean;
  resizeDeps?: any[];
  followSelected?: boolean; // ✅ opt-in follow mode
}) {
  const selected = useMemo(
    () => detections.find((d) => d.id === selectedId) ?? null,
    [detections, selectedId],
  );

  const op = selected?.operator ?? null;

  const historyPositions = useMemo(() => {
    const h = selected?.history ?? [];
    if (h.length < 2) return null;
    return h.map((p) => [p.lat, p.lon] as [number, number]);
  }, [selected?.history]);

  const mapAreaClass = fill
    ? "h-full min-h-0"
    : "h-[300px] sm:h-[380px] lg:h-[440px]";

  return (
    <div className="w-full h-full min-h-0">
      <div
        className={
          fill
            ? "w-full h-full min-h-0"
            : "rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-0"
        }
      >
        {/* Header only when not fill (canvas mode uses external HUD) */}
        <div
          className={[
            "flex items-center justify-between px-4 py-3 border-b border-slate-200 shrink-0",
            hideHeaderOnDesktop ? "xl:hidden" : "",
            fill ? "hidden" : "",
          ].join(" ")}
        >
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

        {/* Map area */}
        <div className={`relative bg-slate-50 ${mapAreaClass}`}>
          <MapContainer
            // ✅ stable initial center so the map doesn't re-center every tick
            center={[KSC_CENTER.lat, KSC_CENTER.lon]}
            zoom={11}
            scrollWheelZoom
            preferCanvas
            className="h-full w-full"
            style={{ touchAction: "pan-x pan-y" }}
          >
            {/* ✅ only reflow on layout changes (nav/drawer/sheet), NOT on detections ticks */}
            <LeafletSizeFix enabled deps={resizeDeps} />

            {/* ✅ pan only when selection changes (unless followSelected=true) */}
            <MapFocusOnSelect
              selectedId={selected ? selected.id : null}
              lat={selected ? selected.lat : null}
              lon={selected ? selected.lon : null}
              follow={followSelected}
            />

            {/* Hint as Leaflet control */}
            <MapHintControl text="Click a marker to select a track • Zones are illustrative" />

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

            {/* Selected track history */}
            {selected && historyPositions ? (
              <Polyline
                positions={historyPositions}
                pathOptions={{
                  color: severityStroke(selected.severity),
                  weight: 3,
                  opacity: 0.8,
                }}
              />
            ) : null}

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

                    {d.uasSerial ? (
                      <div className="text-slate-600">{d.uasSerial}</div>
                    ) : (
                      <div className="text-slate-600">Serial: N/A</div>
                    )}

                    <div className="mt-1">
                      {severityLabel(d.severity)} • {d.status}
                    </div>

                    <div className="mt-1">
                      Alt {d.altitudeFt} ft • VSpd {d.verticalSpeedFpm} fpm
                      <br />
                      Spd {d.speedKts} kts • Hdg {d.headingDeg}°
                    </div>

                    <div className="mt-1 text-slate-600">
                      ID: {d.idLevel}
                      {d.protocol ? ` • Proto ${d.protocol}` : ""}
                      {d.source ? ` • Src ${d.source}` : ""}
                      {" • "}
                      Rng {d.rangeNm} nm
                    </div>

                    {d.operator ? (
                      <div className="mt-1">
                        Operator conf {d.operator.confidence}%
                        <br />
                        Op est: {d.operator.lat.toFixed(4)},{" "}
                        {d.operator.lon.toFixed(4)}
                      </div>
                    ) : (
                      <div className="mt-1 text-slate-600">
                        Operator est: N/A
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Selected operator estimate */}
            {selected && op ? (
              <Circle
                center={[op.lat, op.lon]}
                radius={120}
                pathOptions={{ color: "#0f172a", weight: 1, fillOpacity: 0.08 }}
              >
                <Tooltip sticky>Estimated operator location</Tooltip>
              </Circle>
            ) : null}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}