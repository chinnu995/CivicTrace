"use client";

import React, { useEffect, useRef } from "react";

interface LocationPickerProps {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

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

export function LocationPicker({
  lat,
  lng,
  onChange,
  height = "300px",
}: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<{
    setCenter: (pos: { lat: number; lng: number }) => void;
    setZoom: (z: number) => void;
  } | null>(null);
  const markerRef = useRef<{
    setPosition: (pos: { lat: number; lng: number }) => void;
  } | null>(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    let isMounted = true;

    async function init() {
      if (!containerRef.current || !apiKey) return;
      await loadGoogleMapsScript(apiKey);
      if (!isMounted || !containerRef.current || !window.google?.maps) return;

      const gmaps = window.google.maps;
      const initialLat = lat ?? 14.4644;
      const initialLng = lng ?? 75.9218;

      const map = new gmaps.Map(containerRef.current, {
        center: { lat: initialLat, lng: initialLng },
        zoom: 15,
        mapTypeControl: false,
        streetViewControl: false,
      });
      mapRef.current = map;

      if (lat !== null && lng !== null) {
        markerRef.current = new gmaps.Marker({
          position: { lat, lng },
          map,
          title: "Issue Location",
        });
      }

      map.addListener?.("click", (e) => {
        if (!e.latLng) return;
        const clickLat = Number(e.latLng.lat().toFixed(6));
        const clickLng = Number(e.latLng.lng().toFixed(6));

        if (markerRef.current) {
          markerRef.current.setPosition({ lat: clickLat, lng: clickLng });
        } else {
          markerRef.current = new gmaps.Marker({
            position: { lat: clickLat, lng: clickLng },
            map,
            title: "Issue Location",
          });
        }
        onChange(clickLat, clickLng);
      });
    }

    init();
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  useEffect(() => {
    if (mapRef.current && lat !== null && lng !== null && window.google?.maps) {
      mapRef.current.setCenter({ lat, lng });
      mapRef.current.setZoom(16);
      if (markerRef.current) {
        markerRef.current.setPosition({ lat, lng });
      } else {
        markerRef.current = new window.google.maps.Marker({
          position: { lat, lng },
          map: mapRef.current,
          title: "Issue Location",
        });
      }
    }
  }, [lat, lng]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] overflow-hidden cursor-crosshair"
      aria-label="Click on Google Map to pin issue location"
    />
  );
}
