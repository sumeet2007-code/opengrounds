"use client";

import Link from "next/link";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";
import { ArrowRight, MapPin, ShieldCheck, Users, CalendarCheck } from "lucide-react";

const SPORTS_TILES = [
  "Football",
  "Cricket",
  "Basketball",
  "Badminton",
  "Volleyball",
  "Tennis",
  "Indoor Sports Hall",
  "Swimming",
];

export default function HomePage() {
  const { state } = useOpenGrounds();
  const featured = state.facilities.filter((f) => f.approvalStatus === "approved").slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-20 space-y-24">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#84CC16]/35 bg-[#0D1A33] px-4 py-1.5 text-xs font-medium text-[#A3E635]">
            Find Your Ground. Book Your Game. · Launching in Ahmedabad
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            Your Next Game Starts With{" "}
            <span className="text-[#84CC16]">Finding the Right Ground.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            Discover and book school grounds, college courts and sports facilities near you.
            Find available spaces, bring your team and get playing.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/discover"
              className="inline-flex items-center gap-2 rounded-xl bg-[#84CC16] px-6 py-3.5 text-sm font-semibold text-[#071021] hover:bg-[#A3E635] transition"
            >
              Find a Ground <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/list-your-facility"
              className="inline-flex items-center gap-2 rounded-xl border border-[#1C2D4F] bg-[#0D1A33] px-6 py-3.5 text-sm font-semibold text-white hover:border-[#84CC16]/50 transition"
            >
              List Your Facility
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#1C2D4F] max-w-xl">
            <div>
              <p className="text-lg font-bold text-white">Verified Campuses</p>
              <p className="text-xs text-slate-400">Non-school hours only</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#84CC16]">Zero Double-Book</p>
              <p className="text-xs text-slate-400">Conflict-locked slots</p>
            </div>
            <div>
              <p className="text-lg font-bold text-white">Group Split</p>
              <p className="text-xs text-slate-400">Share costs cleanly</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1C2D4F] pb-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#84CC16]">
                  GROUP SPLIT EXAMPLE · DEMO
                </span>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  Navrangpura Football Turf
                </h2>
                <p className="text-xs text-slate-400">After school hours · 19:00–20:00</p>
              </div>
              <span className="rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 px-3 py-1 text-xs font-semibold text-[#A3E635]">
                ₹1,000 / hr
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3">
                <p className="text-slate-400">Facility Price</p>
                <p className="mt-1 text-base font-bold text-white tabular-nums">₹1,000</p>
              </div>
              <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3">
                <p className="text-slate-400">Group Size</p>
                <p className="mt-1 text-base font-bold text-white tabular-nums">15 Players</p>
              </div>
              <div className="rounded-xl border border-[#84CC16]/40 bg-[#84CC16]/10 p-3">
                <p className="text-[#A3E635]">Per Person</p>
                <p className="mt-1 text-base font-bold text-[#84CC16] tabular-nums">₹66.67</p>
              </div>
            </div>

            <Link
              href="/player/groups"
              className="block w-full rounded-xl bg-[#84CC16] py-2.5 text-center text-xs font-semibold text-[#071021] hover:bg-[#A3E635]"
            >
              Try Group Booking & Split Tracker
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">
              Ahmedabad Demo Venues
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              Featured School & College Facilities
            </h2>
          </div>
          <Link href="/discover" className="text-xs text-[#84CC16] hover:underline">
            Browse all Ahmedabad grounds →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featured.map((f) => (
            <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase">
                  <span className="text-[#84CC16]">DEMO LISTING · {f.sport}</span>
                  <span className="text-slate-400">{f.indoorOutdoor}</span>
                </div>
                <h3 className="text-base font-semibold text-white">{f.name}</h3>
                <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#84CC16]" /> {f.locality}, {f.city} ({f.distanceKm} km)
                </p>
                <p className="text-xs text-slate-300">Surface: {f.surfaceType} · Cap: {f.capacity}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#1C2D4F]">
                <strong className="text-white tabular-nums">{formatPaiseINR(f.hourlyPricePaise)}/hr</strong>
                <Link
                  href={`/facilities/${f.id}`}
                  className="rounded-xl bg-[#84CC16] px-3.5 py-2 text-xs font-semibold text-[#071021]"
                >
                  Check Slots
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Popular Sports Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SPORTS_TILES.map((sp) => (
            <Link
              key={sp}
              href="/discover"
              className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 text-sm font-semibold text-white hover:border-[#84CC16]/60 transition"
            >
              {sp}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: CalendarCheck,
            title: "For Players & Teams",
            desc: "Discover quality institutional turfs and indoor courts, see real open hours outside school schedules, and split group bookings effortlessly.",
          },
          {
            icon: ShieldCheck,
            title: "For Schools & Colleges",
            desc: "Monetise underutilised grounds safely with admin-approved visitor rules, restricted school hours (e.g., 08:00–15:00 locked), and transparent commission statements.",
          },
          {
            icon: Users,
            title: "Group Contribution Tracking",
            desc: "Organisers invite 10–22 players with one link, track RSVPs, and mark contributions paid only when verified.",
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-2.5">
            <card.icon className="h-5 w-5 text-[#84CC16]" />
            <h3 className="text-base font-semibold text-white">{card.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
        <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { q: "Are public players allowed during school hours?", a: "No. Schools configure restricted hours (e.g., 08:00–15:00) which the booking engine blocks automatically." },
            { q: "Are these real Ahmedabad school bookings?", a: "In this prototype all institutions, grounds, slots, and payments are clearly labelled Demo Listings and simulated flows." },
            { q: "How does commission work?", a: "The default demonstration commission is 20% (₹200 on ₹1,000), configurable per facility by platform admins." },
          ].map((f) => (
            <div key={f.q} className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-4">
              <p className="font-semibold text-white">{f.q}</p>
              <p className="mt-1.5 text-slate-400">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
