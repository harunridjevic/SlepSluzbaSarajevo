"use client";

// Loaded via dynamic(() => import('./MapView'), { ssr: false })
// so this file never runs on the server.

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Props {
  originCoords:  [number, number] | null; // [lat, lng]
  destCoords:    [number, number] | null;
  routeGeometry: [number, number][] | null;
}

export default function MapView({ originCoords, destCoords, routeGeometry }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<L.Map | null>(null);
  const layerRef     = useRef<L.LayerGroup | null>(null);

  // Initialise once - but WAIT until the container is actually visible and
  // has a real size. The intro animation keeps the page hidden for ~1s at
  // load; Leaflet initialised inside a 0×0 container renders gray tiles.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    let cancelled = false;
    let raf = 0;

    function initWhenVisible() {
      if (cancelled) return;
      const rect = container!.getBoundingClientRect();
      if (rect.width < 50 || rect.height < 50) {
        // container still hidden - check again on the next frame
        raf = requestAnimationFrame(initWhenVisible);
        return;
      }

      const map = L.map(container!, {
        center:      [43.85, 17.5],
        zoom:        7,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current   = map;

      // Keep the map correct whenever the container size changes
      // (intro reveal, tab switches, window resize…)
      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(container!);

      // one last safety call after layout settles
      setTimeout(() => map.invalidateSize(), 50);
    }

    raf = requestAnimationFrame(initWhenVisible);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Update markers + route on prop changes
  useEffect(() => {
    const map = mapRef.current;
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
