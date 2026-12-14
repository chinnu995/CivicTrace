"use client";

import React, { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";
import { toast } from "sonner";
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
  Low: "#2563EB",
};

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
          setCenter: (pos: { lat: number; lng: number }) => void;
          setZoom: (z: number) => void;
          addListener?: (
            event: string,
            cb: (e: { latLng?: { lat: () => number; lng: () => number } }) => void
          ) => void;
        };
        Marker: new (opts: Record<string, unknown>) => {
          addListener: (event: string, cb: () => void) => void;
          setPosition: (pos: { lat: number; lng: number }) => void;
        };
        InfoWindow: new (opts: { content: string }) => {
          open: (map: unknown, marker: unknown) => void;
        };
        SymbolPath: { CIRCLE: unknown };
      };
    };
  }
}

function loadGoogleMapsScript(apiKey: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps) return Promise.resolve();

  const existing = document.getElementById("google-maps-sdk");
  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener("load", () => resolve());
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = "google-maps-sdk";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Maps SDK"));
    document.head.appendChild(script);
  });
}

export function CivicMap({
  complaints,
  height = "400px",
  onSelectCase,
  center = [14.4644, 75.9218],
  zoom = 13,
}: CivicMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gMapRef = useRef<{
    setCenter: (pos: { lat: number; lng: number }) => void;
    setZoom: (z: number) => void;
  } | null>(null);
  const liveMarkerRef = useRef<{
    setPosition: (pos: { lat: number; lng: number }) => void;
  } | null>(null);
  const [locating, setLocating] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    let isMounted = true;

    async function initGoogleMap() {
      if (!containerRef.current || !apiKey) return;
      try {
        await loadGoogleMapsScript(apiKey);
        if (!isMounted || !containerRef.current || !window.google?.maps) return;

        const gmaps = window.google.maps;
        const map = new gmaps.Map(containerRef.current, {
          center: { lat: center[0], lng: center[1] },
          zoom,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        gMapRef.current = map;

        complaints.forEach((c) => {
          const color = PRIORITY_HEX[c.priority] || "#173B57";
          const marker = new gmaps.Marker({
            position: { lat: c.location.lat, lng: c.location.lng },
            map,
            title: `${c.caseNumber}: ${c.title}`,
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: c.priority === "Critical" ? 10 : 8,
              fillColor: color,
              fillOpacity: 0.95,
              strokeColor: "#FFFFFF",
              strokeWeight: 2,
            },
          });

          const info = new gmaps.InfoWindow({
            content: `<div style="font-family:Inter,sans-serif;min-width:190px;padding:2px">
              <div style="font-size:11px;color:#64748B;font-weight:600">${c.caseNumber} · ${c.priority}</div>
              <div style="font-size:13px;font-weight:600;color:#102A43;margin:3px 0">${c.title}</div>
              <div style="font-size:11px;color:#0D9488;font-weight:500">${c.category} · ${c.status}</div>
            </div>`,
          });

          marker.addListener("click", () => {
            info.open(map, marker);
            if (onSelectCase) onSelectCase(c);
          });
        });
      } catch (err) {
        console.error(err);
      }
    }

    initGoogleMap();
    return () => {
      isMounted = false;
    };
  }, [apiKey, complaints, center, zoom, onSelectCase]);

  const handleLocateMe = () => {
    if (!navigator.geolocation || !gMapRef.current) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (gMapRef.current && window.google?.maps) {
          const gmaps = window.google.maps;
          gMapRef.current.setCenter({ lat: latitude, lng: longitude });
          gMapRef.current.setZoom(15);
          if (liveMarkerRef.current) {
            liveMarkerRef.current.setPosition({ lat: latitude, lng: longitude });
          } else {
            liveMarkerRef.current = new gmaps.Marker({
              position: { lat: latitude, lng: longitude },
              map: gMapRef.current,
              title: "Your Live Location",
              icon: {
                path: gmaps.SymbolPath.CIRCLE,
                scale: 9,
                fillColor: "#2563EB",
                fillOpacity: 1,
                strokeColor: "#FFFFFF",
                strokeWeight: 3,
              },
            });
          }
        }
        toast.success("Centered Google Map on your live location");
        setLocating(false);
      },
      (err) => {
        toast.error(
          err.code === 1
            ? "Location permission denied. Please allow location access in your browser."
            : "Unable to fetch live GPS location."
        );
        setLocating(false);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  };

  return (
    <div className="relative w-full" style={{ height }}>
      <div
        ref={containerRef}
        style={{ height: "100%" }}
        className="w-full rounded-lg border border-[#E2E8F0] bg-[#E2E8F0] overflow-hidden"
        aria-label="Interactive Google Civic Map"
      />
      <button
        type="button"
        onClick={handleLocateMe}
        disabled={locating}
        className="absolute left-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102A43] shadow-sm hover:bg-[#F5F7FA] cursor-pointer"
        title="Center map on your live GPS location"
      >
        <LocateFixed className="h-3.5 w-3.5 text-[#0D9488]" />
        {locating ? "Locating..." : "Live Location"}
      </button>
    </div>
  );
}
