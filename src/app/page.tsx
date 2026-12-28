"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useOpenGrounds } from "@/lib/store";
import { AHMEDABAD_LOCALITIES } from "@/lib/ahmedabad";
import { AhmedabadMap } from "@/components/AhmedabadMap";
import { formatPaiseINR } from "@/lib/money";
import { todayPlusDays } from "@/data/seedData";
import { ArrowRight, MapPin, ShieldCheck, Search, Users, CalendarCheck } from "lucide-react";

const POPULAR_SPORTS = [
  "Football",
  "Cricket",
  "Basketball",
  "Badminton",
  "Volleyball",
  "Tennis",
  "Futsal",
  "Pickleball",
];

export default function HomePage() {
  const router = useRouter();
  const { state } = useOpenGrounds();
  const [locality, setLocality] = useState("Navrangpura");
  const [sport, setSport] = useState("All");
  const [date, setDate] = useState(todayPlusDays(2));

  const verifiedFacilities = state.facilities.filter(
    (f) => f.verificationStatus === "verified" && f.bookingEnabled
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams({ locality, sport, date });
    router.push(`/discover?${q.toString()}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 space-y-20">
      <section className="space-y-8">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#84CC16]/35 bg-[#0D1A33] px-4 py-1.5 text-xs font-medium text-[#A3E635]">
            Find Your Ground. Book Your Game. · Ahmedabad, Gujarat
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            Find Your Ground. <span className="text-[#84CC16]">Book Your Game.</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Discover verified school grounds, college courts and institutional sports facilities
            across Ahmedabad during permitted non-school hours.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 shadow-2xl text-xs"
        >
          <div>
            <label className="block text-slate-400 mb-1">Where do you want to play?</label>
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2.5 text-white"
            >
              {AHMEDABAD_LOCALITIES.map((l) => (
                <option key={l.name} value={l.name}>
                  {l.name} ({l.zone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Sport</label>
            <select
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2.5 text-white"
            >
              <option value="All">All Sports</option>
              {POPULAR_SPORTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2.5 text-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] py-2.5 px-4 text-sm font-semibold text-[#071021] hover:bg-[#A3E635]"
            >
              <Search className="h-4 w-4" /> Search Grounds
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">
              Interactive Ahmedabad Geography
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Approved Grounds Across Ahmedabad
            </h2>
          </div>
          <Link href="/discover" className="text-xs text-[#84CC16] hover:underline inline-flex items-center gap-1">
            Open Full Map & Filters <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <AhmedabadMap facilities={verifiedFacilities} heightClass="h-80" />
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-bold text-white">
          Featured Verified Facilities ({verifiedFacilities.length} Demo Listings)
        </h2>
        {verifiedFacilities.length === 0 ? (
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-8 text-center text-sm text-slate-300">
            Ahmedabad partner onboarding in progress — no verified live venues are currently bookable.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {verifiedFacilities.slice(0, 3).map((f) => (
              <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-semibold uppercase text-[#84CC16]">
                    DEMO VERIFIED · {f.sport}
                  </span>
                  <h3 className="text-base font-semibold text-white">{f.name}</h3>
                  <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#84CC16]" /> {f.locality}, Ahmedabad
                  </p>
                  <p className="text-xs text-slate-300">
                    {f.surfaceType} · Restricted {f.restrictedStartHour}:00–{f.restrictedEndHour}:00
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#1C2D4F]">
                  <strong className="text-white tabular-nums">{formatPaiseINR(f.hourlyPricePaise)}/hr</strong>
                  <Link href={`/facilities/${f.id}`} className="rounded-xl bg-[#84CC16] px-4 py-2 text-xs font-semibold text-[#071021]">
                    View Slots
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-3">
          <h2 className="text-lg font-bold text-white">Popular Ahmedabad Localities</h2>
          <div className="flex flex-wrap gap-2">
            {AHMEDABAD_LOCALITIES.slice(0, 14).map((l) => (
              <Link
                key={l.name}
                href={`/discover?locality=${encodeURIComponent(l.name)}`}
                className="rounded-lg border border-[#1C2D4F] bg-[#071021] px-2.5 py-1 text-xs text-slate-300 hover:border-[#84CC16]"
              >
                {l.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-3">
          <h2 className="text-lg font-bold text-white">Trust, Safety & Institutional Controls</h2>
          <div className="space-y-2 text-xs text-slate-300">
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#84CC16]" /> Admin verification required before any venue accepts bookings.</p>
            <p className="flex items-center gap-2"><CalendarCheck className="h-4 w-4 text-[#84CC16]" /> School-hour locks enforce restricted daytime access automatically.</p>
            <p className="flex items-center gap-2"><Users className="h-4 w-4 text-[#84CC16]" /> Single-organiser group reservations prevent unconfigured P2P payment splits.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
