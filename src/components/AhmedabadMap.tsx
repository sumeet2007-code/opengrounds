"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useMap,
} from "@vis.gl/react-google-maps";
import { AHMEDABAD_CENTER, AHMEDABAD_LOCALITIES, haversineDistanceKm } from "@/lib/ahmedabad";
import { formatPaiseINR } from "@/lib/money";
import type { Facility } from "@/types";
import { MapPin, Navigation, KeyRound } from "lucide-react";

interface AhmedabadMapProps {
  facilities: Facility[];
  focusLat?: number;
  focusLng?: number;
  focusZoom?: number;
  heightClass?: string;
}

function CameraController({
  lat,
  lng,
  zoom,
}: {
  lat: number;
  lng: number;
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    map.panTo({ lat, lng });
    map.setZoom(zoom);
  }, [map, lat, lng, zoom]);
  return null;
}

function FacilityAdvancedMarker({
  facility,
  isSelected,
  onSelect,
  onClose,
}: {
  facility: Facility;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: facility.latitude, lng: facility.longitude }}
        onClick={onSelect}
        title={facility.name}
      >
        <Pin
          background={isSelected ? "#FFFFFF" : "#84CC16"}
          borderColor="#071021"
          glyphColor="#071021"
          scale={isSelected ? 1.2 : 1.0}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div style={{ color: "#071021", fontSize: "12px", lineHeight: 1.4 }}>
            <strong style={{ display: "block" }}>{facility.name}</strong>
            <span>
              {facility.sport} · {formatPaiseINR(facility.hourlyPricePaise)}/hr
            </span>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function AhmedabadMap({
  facilities,
  focusLat = AHMEDABAD_CENTER.latitude,
  focusLng = AHMEDABAD_CENTER.longitude,
  focusZoom = AHMEDABAD_CENTER.zoom,
  heightClass = "h-96",
}: AhmedabadMapProps) {
  const apiKey = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string) || "";
  const [selectedId, setSelectedId] = useState<string | null>(facilities[0]?.id || null);

  const selectedFacility =
    facilities.find((f) => f.id === selectedId) || facilities[0] || null;

  // Geospatial bounding projection over Ahmedabad for no-key development fallback
  const toPercentX = (lng: number) =>
    Math.min(92, Math.max(8, ((lng - 72.45) / (72.68 - 72.45)) * 100));
  const toPercentY = (lat: number) =>
    Math.min(90, Math.max(10, (1 - (lat - 22.96) / (23.13 - 22.96)) * 100));

  return (
    <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 space-y-3">
      {!apiKey ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[11px] text-amber-200 leading-relaxed">
          <KeyRound className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            <strong>Google Maps Key Required (<code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>):</strong>{" "}
            For zero-cost prototyping with no billing card, generate a{" "}
            <a
              href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1"
              target="_blank"
              rel="noreferrer"
              className="underline text-[#A3E635]"
            >
              Maps Demo Key
            </a>{" "}
            and add it to <code>.env.local</code>. Showing verified Ahmedabad locality coordinate fallback (23.0225, 72.5714) below.
          </span>
        </div>
      ) : (
        <div className="text-[11px] text-[#A3E635]">
          Google Maps Platform (@vis.gl/react-google-maps · AdvancedMarker) active — Ahmedabad (23.0225, 72.5714).
        </div>
      )}

      {apiKey ? (
        <div className={`${heightClass} w-full rounded-xl overflow-hidden border border-[#1C2D4F]`}>
          <APIProvider apiKey={apiKey} libraries={["marker", "places"]} region="IN" language="en">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={{ lat: AHMEDABAD_CENTER.latitude, lng: AHMEDABAD_CENTER.longitude }}
              defaultZoom={AHMEDABAD_CENTER.zoom}
              gestureHandling="greedy"
              style={{ width: "100%", height: "100%" }}
              internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
            >
              <CameraController lat={focusLat} lng={focusLng} zoom={focusZoom} />
              {facilities.map((f) => (
                <FacilityAdvancedMarker
                  key={f.id}
                  facility={f}
                  isSelected={selectedFacility?.id === f.id}
                  onSelect={() => setSelectedId(f.id)}
                  onClose={() => setSelectedId(null)}
                />
              ))}
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div
          className={`relative ${heightClass} w-full rounded-xl border border-[#1C2D4F] bg-[#071021] overflow-hidden`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-3 bg-sky-500/10 border-x border-sky-400/20"
            style={{ left: `${toPercentX(72.575)}%` }}
          />
          <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px]" />
          <div
            style={{ left: `${toPercentX(focusLng)}%`, top: `${toPercentY(focusLat)}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-sky-400 bg-sky-400/30"
            title="Selected Search Center"
          />

          {AHMEDABAD_LOCALITIES.filter((_, idx) => idx % 5 === 0).map((loc) => (
            <span
              key={loc.name}
              style={{ left: `${toPercentX(loc.longitude)}%`, top: `${toPercentY(loc.latitude)}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[9px] uppercase tracking-wider text-slate-500"
            >
              {loc.name}
            </span>
          ))}

          {facilities.map((f) => {
            const selected = selectedFacility?.id === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedId(f.id)}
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
