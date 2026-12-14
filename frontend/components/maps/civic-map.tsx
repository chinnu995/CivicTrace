"use client";

import React, { useEffect, useRef } from "react";
import { Complaint } from "@/types/civic";

interface CivicMapProps {
  complaints: Complaint[];
  height?: string;
  onSelectCase?: (c: Complaint) => void;
  center?: [number, number];
  zoom?: number;
}

const PRIORITY_HEX: Record<string, string> = {
  Critical: "#DC2626",
  High: "#EA580C",
  Medium: "#D97706",
  Low: "#64748B",
};

export function CivicMap({
  complaints,
  height = "400px",
  onSelectCase,
  center = [28.6315, 77.2167],
  zoom = 13,
}: CivicMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<unknown>(null);

  useEffect(() => {
    let isMounted = true;
    let mapInstance: import("leaflet").Map | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      // Clean up previous instance if any
      if (mapRef.current) {
        (mapRef.current as import("leaflet").Map).remove();
      }

      mapInstance = L.map(containerRef.current).setView(center, zoom);
      mapRef.current = mapInstance;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapInstance);

      complaints.forEach((c) => {
        if (!mapInstance) return;
        const color = PRIORITY_HEX[c.priority] || "#173B57";
        const marker = L.circleMarker([c.location.lat, c.location.lng], {
          radius: c.priority === "Critical" ? 10 : 8,
          fillColor: color,
          color: "#FFFFFF",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        }).addTo(mapInstance);

        marker.bindPopup(
          `<div style="font-family:Inter,sans-serif;min-width:180px">
            <div style="font-size:11px;color:#64748B;font-weight:600">${c.caseNumber} · ${c.priority}</div>
            <div style="font-size:13px;font-weight:600;color:#102A43;margin:2px 0">${c.title}</div>
            <div style="font-size:11px;color:#64748B">${c.category} · ${c.status}</div>
          </div>`
        );

        if (onSelectCase) {
          marker.on("click", () => onSelectCase(c));
        }
      });
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [complaints, center, zoom, onSelectCase]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] overflow-hidden"
      aria-label="Interactive Civic Infrastructure Map"
    />
  );
}
