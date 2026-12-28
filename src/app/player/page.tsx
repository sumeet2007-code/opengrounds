"use client";

import Link from "next/link";
import { useState } from "react";
import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";
import { Sparkles } from "lucide-react";

interface RecItem {
  facilityId: string;
  facilityName: string;
  sport: string;
  capacity: number;
  hourlyPricePaise: number;
  suggestedOpenSlots: string[];
}

export default function PlayerDashboardPage() {
  const { state, currentUser } = useOpenGrounds();
  const [recs, setRecs] = useState<RecItem[]>([]);

  const myBookings = state.bookings.filter(
    (b) => b.customerId === currentUser.id || b.participants.some((p) => p.email === currentUser.email)
  );
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  async function loadRecommendations() {
    const res = await fetch("/api/ai/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sport: "Football", groupSize: 10 }),
    });
    const data = await res.json();
    if (Array.isArray(data.recommendations)) setRecs(data.recommendations);
  }

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Player & Group Dashboard"
      title={`Welcome back, ${currentUser.fullName.split(" ")[0]}`}
      navItems={PLAYER_NAV}
    >
      <div className="space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Active & Past Bookings</p>
            <p className="mt-1.5 text-2xl font-bold text-white tabular-nums">{myBookings.length}</p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Saved Facilities</p>
            <p className="mt-1.5 text-2xl font-bold text-[#84CC16] tabular-nums">{state.savedFacilityIds.length}</p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Group Invites Active</p>
            <p className="mt-1.5 text-2xl font-bold text-white tabular-nums">
              {state.bookings.filter((b) => b.isGroupBooking).length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Unread Alerts</p>
            <p className="mt-1.5 text-2xl font-bold text-white tabular-nums">{unreadNotifs}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                AI-Ready Slot & Facility Recommendations
              </h2>
              <p className="text-xs text-slate-400">
                Computed strictly from approved platform inventory and conflict-free slots.
              </p>
            </div>
            <button
              type="button"
              onClick={loadRecommendations}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#84CC16] px-4 py-2 text-xs font-semibold text-[#071021]"
            >
              <Sparkles className="h-3.5 w-3.5" /> Suggest Open Football Slots
            </button>
          </div>

          {recs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recs.map((r) => (
                <Link
                  key={r.facilityId}
                  href={`/facilities/${r.facilityId}`}
                  className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-4 text-xs space-y-1 hover:border-[#84CC16]/60"
                >
                  <p className="font-semibold text-white">{r.facilityName}</p>
                  <p className="text-[#84CC16]">
                    {formatPaiseINR(r.hourlyPricePaise)}/hr · Cap {r.capacity}
                  </p>
                  <p className="text-slate-400">
                    Open slots: {r.suggestedOpenSlots.join(", ") || "Check calendar"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
