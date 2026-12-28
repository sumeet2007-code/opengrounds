"use client";

import { useState } from "react";
import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";
import type { FacilityType, SportCategory } from "@/types";

export default function OwnerFacilitiesPage() {
  const { state, addFacilityByOwner } = useOpenGrounds();
  const [name, setName] = useState("");
  const [sport, setSport] = useState<SportCategory>("Tennis");
  const [facilityType, setFacilityType] = useState<FacilityType>("Tennis court");
  const [locality, setLocality] = useState("Navrangpura");
  const [priceRs, setPriceRs] = useState("800");
  const [restrictedStart, setRestrictedStart] = useState("8");
  const [restrictedEnd, setRestrictedEnd] = useState("15");

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="Owner Portal"
      title="Facility Management & School-Hour Locks"
      navItems={OWNER_NAV}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6">
          <h2 className="text-base font-semibold text-white mb-4">Add New Facility</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              addFacilityByOwner({
                name,
                sport,
                facilityType,
                indoorOutdoor: "Outdoor",
                surfaceType: "Synthetic Hardcourt",
                capacity: 8,
                hourlyPricePaise: (Number(priceRs) || 800) * 100,
                locality,
                restrictedStartHour: Number(restrictedStart) || 8,
                restrictedEndHour: Number(restrictedEnd) || 15,
              });
              setName("");
            }}
            className="space-y-3 text-xs"
          >
            <input required placeholder="Facility Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <select value={sport} onChange={(e) => setSport(e.target.value as SportCategory)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white">
              <option value="Tennis">Tennis</option>
              <option value="Football">Football</option>
              <option value="Cricket">Cricket</option>
              <option value="Basketball">Basketball</option>
              <option value="Badminton">Badminton</option>
              <option value="Pickleball">Pickleball</option>
            </select>
            <select value={facilityType} onChange={(e) => setFacilityType(e.target.value as FacilityType)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white">
              <option value="Tennis court">Tennis court</option>
              <option value="Full football ground">Full football ground</option>
              <option value="Turf ground">Turf ground</option>
              <option value="Cricket ground">Cricket ground</option>
              <option value="Basketball court">Basketball court</option>
              <option value="Badminton court">Badminton court</option>
              <option value="Indoor sports hall">Indoor sports hall</option>
            </select>
            <input placeholder="Locality" value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <input type="number" placeholder="Hourly Price (INR)" value={priceRs} onChange={(e) => setPriceRs(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={6} max={18} value={restrictedStart} onChange={(e) => setRestrictedStart(e.target.value)} placeholder="School Start Hr" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
              <input type="number" min={8} max={20} value={restrictedEnd} onChange={(e) => setRestrictedEnd(e.target.value)} placeholder="School End Hr" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-[#84CC16] py-2.5 font-semibold text-[#071021]">
              Submit Facility for Admin Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {state.facilities.map((f) => (
            <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 flex items-center justify-between gap-3 text-xs">
              <div>
                <h3 className="text-sm font-semibold text-white">{f.name}</h3>
                <p className="text-slate-400">
                  {f.sport} · {f.facilityType} · {formatPaiseINR(f.hourlyPricePaise)}/hr · Locked {f.restrictedStartHour}:00–{f.restrictedEndHour}:00
                </p>
              </div>
              <span className="uppercase font-semibold text-[#84CC16]">
                {f.verificationStatus} {f.bookingEnabled ? "(Live)" : "(Locked)"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
