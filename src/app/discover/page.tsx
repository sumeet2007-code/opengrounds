"use client";

import { useState } from "react";
import Link from "next/link";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";
import { MapPin, List, Map as MapIcon, ShieldCheck, Heart } from "lucide-react";

export default function DiscoverPage() {
  const { state, toggleSaveFacility } = useOpenGrounds();
  const [view, setView] = useState<"list" | "map">("list");
  const [sport, setSport] = useState("All");
  const [locality, setLocality] = useState("All");
  const [indoorOutdoor, setIndoorOutdoor] = useState("All");
  const [maxPriceRs, setMaxPriceRs] = useState("2500");
  const [maxDistanceKm, setMaxDistanceKm] = useState("15");

  const filtered = state.facilities.filter((f) => {
    if (sport !== "All" && f.sport !== sport) return false;
    if (locality !== "All" && f.locality !== locality) return false;
    if (indoorOutdoor !== "All" && f.indoorOutdoor !== indoorOutdoor) return false;
    if (f.hourlyPricePaise > Number(maxPriceRs || 5000) * 100) return false;
    if (f.distanceKm > Number(maxDistanceKm || 25)) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">
            Ahmedabad Discovery · Demo Listings
          </span>
          <h1 className="mt-1 text-3xl font-bold text-white">Discover Sports Facilities</h1>
        </div>

        <div className="flex rounded-xl border border-[#1C2D4F] bg-[#0D1A33] p-1 text-xs">
          <button
            type="button"
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
              view === "list" ? "bg-[#84CC16] text-[#071021]" : "text-slate-300"
            }`}
          >
            <List className="h-3.5 w-3.5" /> List View
          </button>
          <button
            type="button"
            onClick={() => setView("map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
              view === "map" ? "bg-[#84CC16] text-[#071021]" : "text-slate-300"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" /> Map View
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 text-xs">
        <select value={sport} onChange={(e) => setSport(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white">
          <option value="All">All Sports</option>
          <option value="Football">Football</option>
          <option value="Cricket">Cricket</option>
          <option value="Basketball">Basketball</option>
          <option value="Badminton">Badminton</option>
          <option value="Volleyball">Volleyball</option>
          <option value="Swimming">Swimming</option>
        </select>
        <select value={locality} onChange={(e) => setLocality(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white">
          <option value="All">All Localities</option>
          <option value="Navrangpura">Navrangpura</option>
          <option value="Chandkheda">Chandkheda</option>
          <option value="Sindhu Bhavan Road">Sindhu Bhavan Road</option>
          <option value="Bopal">Bopal</option>
        </select>
        <select value={indoorOutdoor} onChange={(e) => setIndoorOutdoor(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white">
          <option value="All">Indoor & Outdoor</option>
          <option value="Outdoor">Outdoor</option>
          <option value="Indoor">Indoor</option>
        </select>
        <label className="flex items-center justify-between gap-2 rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-slate-300">
          Max ₹/hr:
          <input type="number" min={300} max={5000} step={100} value={maxPriceRs} onChange={(e) => setMaxPriceRs(e.target.value)} className="w-16 bg-transparent text-right text-white focus:outline-none" />
        </label>
        <label className="flex items-center justify-between gap-2 rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-slate-300">
          Max km:
          <input type="number" min={1} max={30} value={maxDistanceKm} onChange={(e) => setMaxDistanceKm(e.target.value)} className="w-12 bg-transparent text-right text-white focus:outline-none" />
        </label>
      </div>

      {view === "map" && (
        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
          <p className="text-xs text-slate-400">
            Demo Map Canvas (no Google Maps key required — shows approximate demo coordinates across Ahmedabad localities).
          </p>
          <div className="relative h-80 w-full rounded-2xl border border-[#1C2D4F] bg-[#071021] overflow-hidden">
            {filtered.map((f) => (
              <Link
                key={f.id}
                href={`/facilities/${f.id}`}
                style={{ left: `${f.mapX}%`, top: `${f.mapY}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#84CC16] bg-[#0D1A33] px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg hover:bg-[#84CC16] hover:text-[#071021] transition"
              >
                {f.sport} · {formatPaiseINR(f.hourlyPricePaise)}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((f) => {
          const inst = state.institutions.find((i) => i.id === f.institutionId);
          const saved = state.savedFacilityIds.includes(f.id);
          return (
            <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase">
                  <span className="text-[#84CC16]">DEMO · {f.sport}</span>
                  <button type="button" onClick={() => toggleSaveFacility(f.id)} className={saved ? "text-[#84CC16]" : "text-slate-400"}>
                    <Heart className="h-4 w-4 inline" />
                  </button>
                </div>
                <h2 className="text-base font-semibold text-white">{f.name}</h2>
                <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#84CC16]" /> {f.address} · {f.distanceKm} km
                </p>
                <p className="text-xs text-slate-300">
                  {f.surfaceType} · Capacity: {f.capacity}
                </p>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#A3E635]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {inst?.verificationStatus === "verified" ? "Verified Institution" : "Pending Verification"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1C2D4F]">
                <strong className="text-lg text-white tabular-nums">
                  {formatPaiseINR(f.hourlyPricePaise)}<span className="text-xs font-normal text-slate-400">/hr</span>
                </strong>
                <Link
                  href={`/facilities/${f.id}`}
                  className="rounded-xl bg-[#84CC16] px-4 py-2 text-xs font-semibold text-[#071021]"
                >
                  Book Slot
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
