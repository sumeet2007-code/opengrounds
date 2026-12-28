"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useOpenGrounds } from "@/lib/store";
import {
  AHMEDABAD_CENTER,
  AHMEDABAD_LOCALITIES,
  findLocalityCoords,
  haversineDistanceKm,
} from "@/lib/ahmedabad";
import { AhmedabadMap } from "@/components/AhmedabadMap";
import { formatPaiseINR } from "@/lib/money";
import { MapPin, ShieldCheck, Heart, Compass } from "lucide-react";

function DiscoverContent() {
  const sp = useSearchParams();
  const { state, toggleSaveFacility, toast } = useOpenGrounds();

  const initialLoc = sp.get("locality") || "All";
  const initialSport = sp.get("sport") || "All";

  const [locality, setLocality] = useState(initialLoc);
  const [sport, setSport] = useState(initialSport);
  const [indoorOutdoor, setIndoorOutdoor] = useState("All");
  const [maxPriceRs, setMaxPriceRs] = useState("3000");
  const [maxDistKm, setMaxDistKm] = useState("25");
  const [sortBy, setSortBy] = useState<"nearest" | "lowest" | "highest">("nearest");
  const [customCenter, setCustomCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [viewMode, setViewMode] = useState<"split" | "list" | "map">("split");

  const center = customCenter
    ? customCenter
    : locality !== "All"
      ? (() => {
          const c = findLocalityCoords(locality);
          return { lat: c.latitude, lng: c.longitude };
        })()
      : { lat: AHMEDABAD_CENTER.latitude, lng: AHMEDABAD_CENTER.longitude };

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      toast("error", "Geolocation is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast("success", "Centred search on your current GPS location.");
      },
      () => {
        toast("info", "Location permission denied — staying on Ahmedabad locality coordinates.");
      }
    );
  }

  // Only verified & bookingEnabled OpenGrounds venues appear in bookable results
  const enriched = state.facilities
    .filter((f) => f.verificationStatus === "verified" && f.bookingEnabled)
    .map((f) => ({
      facility: f,
      distanceKm: haversineDistanceKm(center.lat, center.lng, f.latitude, f.longitude),
    }))
    .filter(({ facility: f, distanceKm }) => {
      if (sport !== "All" && f.sport !== sport) return false;
      if (indoorOutdoor !== "All" && f.indoorOutdoor !== indoorOutdoor) return false;
      if (f.hourlyPricePaise > Number(maxPriceRs || 5000) * 100) return false;
      if (distanceKm > Number(maxDistKm || 25)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "lowest") return a.facility.hourlyPricePaise - b.facility.hourlyPricePaise;
      if (sortBy === "highest") return b.facility.hourlyPricePaise - a.facility.hourlyPricePaise;
      return a.distanceKm - b.distanceKm;
    });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">
            Verified Ahmedabad Venues · Haversine Distance & Map
          </span>
          <h1 className="mt-1 text-3xl font-bold text-white">Discover Sports Facilities</h1>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={useCurrentLocation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C2D4F] bg-[#0D1A33] px-3 py-2 text-slate-200 hover:border-[#84CC16]"
          >
            <Compass className="h-3.5 w-3.5 text-[#84CC16]" /> Use My Location
          </button>
          {(["split", "list", "map"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`rounded-xl px-3 py-2 font-semibold capitalize border ${
                viewMode === m
                  ? "border-[#84CC16] bg-[#84CC16] text-[#071021]"
                  : "border-[#1C2D4F] bg-[#0D1A33] text-slate-300"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 text-xs">
        <select
          value={locality}
          onChange={(e) => {
            setCustomCenter(null);
            setLocality(e.target.value);
          }}
          className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-2 text-white"
        >
          <option value="All">All Ahmedabad (Center)</option>
          {AHMEDABAD_LOCALITIES.map((l) => (
            <option key={l.name} value={l.name}>{l.name}</option>
          ))}
        </select>

        <select value={sport} onChange={(e) => setSport(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-2 text-white">
          <option value="All">All Sports</option>
          <option value="Football">Football</option>
          <option value="Cricket">Cricket</option>
          <option value="Basketball">Basketball</option>
          <option value="Badminton">Badminton</option>
          <option value="Volleyball">Volleyball</option>
          <option value="Tennis">Tennis</option>
          <option value="Pickleball">Pickleball</option>
        </select>

        <select value={indoorOutdoor} onChange={(e) => setIndoorOutdoor(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-2 text-white">
          <option value="All">Indoor & Outdoor</option>
          <option value="Outdoor">Outdoor</option>
          <option value="Indoor">Indoor</option>
        </select>

        <select value={maxDistKm} onChange={(e) => setMaxDistKm(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-2 text-white">
          <option value="2">Within 2 km</option>
          <option value="5">Within 5 km</option>
          <option value="10">Within 10 km</option>
          <option value="15">Within 15 km</option>
          <option value="25">Within 25 km</option>
        </select>

        <input
          type="number"
          min={300}
          max={5000}
          step={100}
          value={maxPriceRs}
          onChange={(e) => setMaxPriceRs(e.target.value)}
          className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-2 text-white"
          title="Max Hourly Price (INR)"
        />

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "nearest" | "lowest" | "highest")} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-2 text-white">
          <option value="nearest">Nearest First</option>
          <option value="lowest">Lowest Price</option>
          <option value="highest">Highest Price</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {viewMode !== "list" && (
          <div className={viewMode === "map" ? "lg:col-span-12" : "lg:col-span-6"}>
            <AhmedabadMap
              facilities={enriched.map((x) => x.facility)}
              focusLat={center.lat}
              focusLng={center.lng}
              focusZoom={locality === "All" ? 12 : 13}
              heightClass="h-[460px]"
            />
          </div>
        )}

        {viewMode !== "map" && (
          <div className={`${viewMode === "list" ? "lg:col-span-12 grid-cols-1 md:grid-cols-2" : "lg:col-span-6 grid-cols-1"} grid gap-4 content-start`}>
            {enriched.length === 0 ? (
              <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 text-xs text-slate-300">
                No verified facilities match those exact filters. Try expanding your radius to 15–25 km or selecting All Sports.
              </div>
            ) : (
              enriched.map(({ facility: f, distanceKm }) => {
                const saved = state.savedFacilityIds.includes(f.id);
                return (
                  <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-[#84CC16]">
                          DEMO VERIFIED · {f.sport} · {f.indoorOutdoor}
                        </span>
                        <h2 className="text-base font-semibold text-white mt-0.5">{f.name}</h2>
                      </div>
                      <button type="button" onClick={() => toggleSaveFacility(f.id)} className={saved ? "text-[#84CC16]" : "text-slate-400"}>
                        <Heart className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#84CC16]" /> {f.locality}, Ahmedabad ·{" "}
                      <strong className="text-slate-200">{distanceKm} km</strong> away
                    </p>
                    <p className="text-xs text-slate-300">
                      {f.surfaceType} · Cap: {f.capacity} · Amenities: {f.amenities.join(", ")}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#1C2D4F]">
                      <span className="inline-flex items-center gap-1 text-xs text-[#A3E635]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Admin Verified
                      </span>
                      <div className="flex items-center gap-3">
                        <strong className="text-white tabular-nums">{formatPaiseINR(f.hourlyPricePaise)}/hr</strong>
                        <Link href={`/facilities/${f.id}`} className="rounded-xl bg-[#84CC16] px-3.5 py-2 text-xs font-semibold text-[#071021]">
                          Book Slot
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading Ahmedabad discovery map...</div>}>
      <DiscoverContent />
    </Suspense>
  );
}
