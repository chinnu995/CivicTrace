"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronRight, Loader2, LocateFixed, MapPin, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface LocationSearchResult {
  id: string;
  name: string;
  kannadaName?: string;
  type: string;
  parent: string;
  ward?: string;
  pinCode?: string;
  lat: number;
  lng: number;
}

interface SmartLocationSearchProps {
  onSelectLocation: (loc: LocationSearchResult) => void;
}

export function SmartLocationSearch({
  onSelectLocation,
}: SmartLocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const API_BASE =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

  useEffect(() => {
    if (query.trim().length < 2) {
      return;
    }

    const timer = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      try {
        const res = await fetch(
          `${API_BASE}/api/locations/search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as LocationSearchResult[];
        setResults(data);
        setOpen(true);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, API_BASE]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `${API_BASE}/api/locations/reverse?lat=${latitude}&lng=${longitude}`
          );
          const data = await res.json();
          const loc: LocationSearchResult = {
            id: data.id || `gps-${Date.now()}`,
            name: data.formattedAddress || "Current GPS Location",
            type: "GPS Location",
            parent: "Detected via Browser GPS",
            lat: latitude,
            lng: longitude,
          };
          setQuery(loc.name);
          setOpen(false);
          onSelectLocation(loc);
          toast.success("Location detected from GPS");
        } catch {
          toast.error("Reverse geocoding failed");
        } finally {
          setLocating(false);
        }
      },
      () => {
        toast.error("GPS permission denied or unavailable.");
        setLocating(false);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  };

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#102A43]">
          FIND YOUR AREA
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseMyLocation}
          disabled={locating}
        >
          <LocateFixed className="h-3.5 w-3.5 text-[#0D9488]" />
          {locating ? "Detecting GPS..." : "Use My Location"}
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
        <Input
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (val.trim().length < 2) {
              setResults([]);
              setOpen(false);
            }
          }}
          placeholder="Search city, area, ward or PIN code"
          className="pl-9 pr-9"
          aria-label="Search city, area, ward or PIN code"
        />
        {loading && (
          <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-[#0D9488]" />
        )}
        {!loading && query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
            }}
            className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-[#102A43]"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {open && (
          <div className="absolute left-0 right-0 top-11 z-50 max-h-72 overflow-y-auto rounded-lg border border-[#E2E8F0] bg-white shadow-lg divide-y divide-[#F1F5F9]">
            {results.length === 0 ? (
              <div className="p-3 text-xs text-[#64748B] text-center">
                No matching locations found.
              </div>
            ) : (
              results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setQuery(r.name);
                    setOpen(false);
                    onSelectLocation(r);
                  }}
                  className="flex w-full items-center justify-between gap-3 p-3 text-left hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0D9488] mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#102A43] truncate">
                        {r.name}{" "}
                        {r.kannadaName && (
                          <span className="text-xs font-normal text-[#64748B]">
                            ({r.kannadaName})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#64748B] truncate">
                        {r.type} · {r.parent}
                        {r.ward ? ` · ${r.ward}` : ""}
                        {r.pinCode ? ` · ${r.pinCode}` : ""}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
