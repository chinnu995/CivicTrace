"use client";

import React, { useEffect, useRef } from "react";

interface LocationPickerProps {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

export function LocationPicker({
  lat,
  lng,
  onChange,
  height = "300px",
}: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").CircleMarker | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      const initialLat = lat ?? 28.6315;
      const initialLng = lng ?? 77.2167;

      const map = L.map(containerRef.current).setView([initialLat, initialLng], 14);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      if (lat !== null && lng !== null) {
        markerRef.current = L.circleMarker([lat, lng], {
          radius: 9,
          fillColor: "#0D9488",
          color: "#102A43",
          weight: 2.5,
          fillOpacity: 0.9,
        }).addTo(map);
      }

      map.on("click", (e: import("leaflet").LeafletMouseEvent) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        if (markerRef.current) {
          markerRef.current.setLatLng([clickLat, clickLng]);
        } else {
          markerRef.current = L.circleMarker([clickLat, clickLng], {
            radius: 9,
            fillColor: "#0D9488",
            color: "#102A43",
            weight: 2.5,
            fillOpacity: 0.9,
          }).addTo(map);
        }
        onChange(Number(clickLat.toFixed(6)), Number(clickLng.toFixed(6)));
      });
    }

    init();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mapRef.current && lat !== null && lng !== null) {
      mapRef.current.setView([lat, lng], 15);
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      }
    }
  }, [lat, lng]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] overflow-hidden cursor-crosshair"
      aria-label="Click on map to pin issue location"
    />
  );
}
