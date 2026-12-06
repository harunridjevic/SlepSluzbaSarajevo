"use client";

// Loaded via dynamic(() => import('./MapView'), { ssr: false })
// so this file never runs on the server.

import { useEffect, useRef } from "react";

interface Props {
  originCoords:  [number, number] | null; // [lat, lng]
  destCoords:    [number, number] | null;
  routeGeometry: [number, number][] | null;
}

// Inject Leaflet CSS once via a <link> tag so Turbopack can't swallow it
function ensureLeafletCss() {
  const id = "leaflet-css";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id   = id;
  link.rel  = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  document.head.appendChild(link);
}

export default function MapView({ originCoords, destCoords, routeGeometry }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<any>(null);
  const layerRef     = useRef<any>(null);

  // Initialise once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    ensureLeafletCss();

    // Dynamic import so the module is never evaluated server-side
    import("leaflet").then((L) => {
      if (!containerRef.current || mapRef.current) return;

      // Fix default marker icon URLs
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current!, {
        center:      [43.85, 17.5],
        zoom:        7,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current   = { map, L };

      // Give the browser a frame to finish layout, then fix tile rendering
      setTimeout(() => map.invalidateSize(), 100);
    });

    return () => {
      if (mapRef.current?.map) {
        mapRef.current.map.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers + route on prop changes
  useEffect(() => {
    if (!mapRef.current) return;
    const { map, L } = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const bounds: [number, number][] = [];

    if (originCoords) {
      L.marker(originCoords, {
        icon: L.divIcon({
          className: "",
          html: `<div style="
            width:16px;height:16px;border-radius:50%;
            background:#EAB308;border:3px solid #000;
            box-shadow:0 1px 4px rgba(0,0,0,.4);
          "></div>`,
          iconSize:   [16, 16],
          iconAnchor: [8, 8],
        }),
      }).addTo(layer).bindPopup("<b>Polazište</b>");
      bounds.push(originCoords);
    }

    if (destCoords) {
      L.marker(destCoords, {
        icon: L.divIcon({
          className: "",
          html: `<div style="
            width:16px;height:16px;border-radius:50%;
            background:#ef4444;border:3px solid #000;
            box-shadow:0 1px 4px rgba(0,0,0,.4);
          "></div>`,
          iconSize:   [16, 16],
          iconAnchor: [8, 8],
        }),
      }).addTo(layer).bindPopup("<b>Odredište</b>");
      bounds.push(destCoords);
    }

    if (routeGeometry && routeGeometry.length > 1) {
      L.polyline(routeGeometry, {
        color:   "#EAB308",
        weight:  5,
        opacity: 0.9,
      }).addTo(layer);
    }

    if (bounds.length === 2) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [50, 50] });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    }
  }, [originCoords, destCoords, routeGeometry]);

  return (
    <div
      ref={containerRef}
      style={{ height: "320px", width: "100%", borderRadius: "12px", overflow: "hidden" }}
      className="border border-black/10 dark:border-zinc-600"
    />
  );
}
