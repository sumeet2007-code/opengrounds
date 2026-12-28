"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AHMEDABAD_CENTER, AHMEDABAD_LOCALITIES, haversineDistanceKm } from "@/lib/ahmedabad";
import { formatPaiseINR } from "@/lib/money";
import type { Facility } from "@/types";
import { MapPin, Navigation, AlertTriangle } from "lucide-react";

interface AhmedabadMapProps {
  facilities: Facility[];
  focusLat?: number;
  focusLng?: number;
  focusZoom?: number;
  heightClass?: string;
}

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
          panTo: (pos: { lat: number; lng: number }) => void;
          setZoom: (z: number) => void;
        };
        Marker: new (opts: Record<string, unknown>) => {
          addListener: (evt: string, cb: () => void) => void;
          setMap: (m: unknown) => void;
        };
        InfoWindow: new (opts: { content: string }) => {
          open: (map: unknown, marker: unknown) => void;
        };
      };
    };
  }
}

export function AhmedabadMap({
  facilities,
  focusLat = AHMEDABAD_CENTER.latitude,
  focusLng = AHMEDABAD_CENTER.longitude,
  focusZoom = AHMEDABAD_CENTER.zoom,
  heightClass = "h-96",
}: AhmedabadMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(
    facilities[0] || null
  );
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!apiKey || !mapElRef.current) return;

    function initGoogleMap() {
      const gmaps = window.google?.maps;
      if (!gmaps || !mapElRef.current) return;
      const map = new gmaps.Map(mapElRef.current, {
        center: { lat: focusLat, lng: focusLng },
        zoom: focusZoom,
        mapTypeControl: true,
        streetViewControl: false,
      });

      facilities.forEach((f) => {
        const marker = new gmaps.Marker({
          position: { lat: f.latitude, lng: f.longitude },
          map,
          title: f.name,
        });
        const info = new gmaps.InfoWindow({
          content: `<div style="color:#071021;font-size:12px;"><strong>${f.name}</strong><br/>${f.sport} · ₹${f.hourlyPricePaise / 100}/hr</div>`,
        });
        marker.addListener("click", () => {
          setSelectedFacility(f);
          info.open(map, marker);
        });
      });
      setMapReady(true);
    }

    if (window.google?.maps) {
      initGoogleMap();
      return;
    }

    const existing = document.getElementById("opengrounds-gmaps-script");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "opengrounds-gmaps-script";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
      script.async = true;
      script.onload = initGoogleMap;
      document.head.appendChild(script);
    } else {
      existing.addEventListener("load", initGoogleMap);
    }
  }, [apiKey, facilities, focusLat, focusLng, focusZoom]);

  // Real geospatial bounding projection over Ahmedabad (lat 22.96..23.13, lng 72.45..72.68)
  const toPercentX = (lng: number) => Math.min(92, Math.max(8, ((lng - 72.45) / (72.68 - 72.45)) * 100));
  const toPercentY = (lat: number) => Math.min(90, Math.max(10, (1 - (lat - 22.96) / (23.13 - 22.96)) * 100));

  return (
    <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 space-y-3">
      {!apiKey ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[11px] text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            <strong>Google Maps Key Not Configured</strong> (<code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> is unset). Showing an Ahmedabad Geospatial Coordinate Fallback centred at{" "}
            <code>23.0225, 72.5714</code> (zoom 12) with real locality coordinates & Google Maps Directions links.
          </span>
        </div>
      ) : (
        <div className="text-[11px] text-[#A3E635]">
          Live Google Maps JS API {mapReady ? "active" : "loading"} — centred at 23.0225, 72.5714.
        </div>
      )}

      {apiKey ? (
        <div ref={mapElRef} className={`${heightClass} w-full rounded-xl border border-[#1C2D4F]`} />
      ) : (
        <div className={`relative ${heightClass} w-full rounded-xl border border-[#1C2D4F] bg-[#071021] overflow-hidden`}>
          {/* Sabarmati River geospatial spine indicator */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-3 bg-sky-500/10 border-x border-sky-400/20"
            style={{ left: `${toPercentX(72.575)}%` }}
          />
          {/* Subtle coordinate grid */}
          <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px]" />

          {/* Focal marker */}
          <div
            style={{ left: `${toPercentX(focusLng)}%`, top: `${toPercentY(focusLat)}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-sky-400 bg-sky-400/30"
            title="Selected Search Center"
          />

          {/* Sample zone labels */}
          {AHMEDABAD_LOCALITIES.filter((_, idx) => idx % 5 === 0).map((loc) => (
            <span
              key={loc.name}
              style={{ left: `${toPercentX(loc.longitude)}%`, top: `${toPercentY(loc.latitude)}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[9px] uppercase tracking-wider text-slate-500"
            >
              {loc.name}
            </span>
          ))}

          {/* Verified Facility Markers plotted by real latitude/longitude */}
          {facilities.map((f) => {
            const selected = selectedFacility?.id === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFacility(f)}
                style={{ left: `${toPercentX(f.longitude)}%`, top: `${toPercentY(f.latitude)}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold border shadow-lg transition ${
                  selected
                    ? "z-20 border-white bg-[#84CC16] text-[#071021]"
                    : "z-10 border-[#84CC16] bg-[#0D1A33] text-white hover:bg-[#84CC16] hover:text-[#071021]"
                }`}
              >
                <MapPin className="h-3 w-3" />
                {f.sport} · {formatPaiseINR(f.hourlyPricePaise)}
              </button>
            );
          })}
        </div>
      )}

      {selectedFacility && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1C2D4F] bg-[#071021] p-3.5 text-xs">
          <div>
            <p className="font-semibold text-white">
              {selectedFacility.name}{" "}
              <span className="text-[#84CC16]">({selectedFacility.verificationStatus})</span>
            </p>
            <p className="text-slate-400">
              {selectedFacility.locality}, Ahmedabad ({selectedFacility.latitude.toFixed(4)},{" "}
              {selectedFacility.longitude.toFixed(4)}) ·{" "}
              {haversineDistanceKm(focusLat, focusLng, selectedFacility.latitude, selectedFacility.longitude)} km from search center
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedFacility.latitude},${selectedFacility.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#1C2D4F] px-3 py-1.5 text-slate-200 hover:text-white"
            >
              <Navigation className="h-3.5 w-3.5 text-[#84CC16]" /> Directions
            </a>
            <Link
              href={`/facilities/${selectedFacility.id}`}
              className="rounded-lg bg-[#84CC16] px-3 py-1.5 font-semibold text-[#071021]"
            >
              Open Facility
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
