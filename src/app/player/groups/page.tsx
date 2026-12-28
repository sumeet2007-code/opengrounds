"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatHourSlot, formatPaiseINR } from "@/lib/money";

function GroupGamesContent() {
  const sp = useSearchParams();
  const { state, joinGroupBooking, toast } = useOpenGrounds();
  const [inviteCode, setInviteCode] = useState(sp.get("code") || "OG-AHM-15FB");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const groupBookings = state.bookings.filter((b) => b.isGroupBooking);

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Group Booking System"
      title="Team Games, Capacity Tracking & Invite Links"
      navItems={PLAYER_NAV}
    >
      <div className="space-y-8">
        <div className="rounded-xl border border-[#84CC16]/30 bg-[#0D1A33] p-4 text-xs text-slate-300">
          MVP Policy: One group organiser pays the reservation upfront (Razorpay Test Mode). Teammates RSVP via shareable invite link up to the booking&apos;s maximum player capacity.
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            const res = joinGroupBooking(inviteCode, name, email);
            if (!res.ok) {
              setError(res.error || "Unable to join");
              return;
            }
            setName("");
            setEmail("");
          }}
          className="space-y-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="Invite Code" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Participant Name" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Participant Email" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <button type="submit" className="rounded-xl bg-[#84CC16] py-2 font-semibold text-[#071021]">
              Join Group Game
            </button>
          </div>
          {error && <p className="text-red-400">{error}</p>}
        </form>

        <div className="space-y-5">
          {groupBookings.map((b) => {
            const fac = state.facilities.find((f) => f.id === b.facilityId);
            const remainingSpaces = Math.max(0, b.maxPlayers - b.participants.length);
            return (
              <div key={b.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2D4F] pb-4">
                  <div>
                    <span className="text-[11px] font-mono text-[#84CC16]">
                      INVITE CODE: {b.inviteCode}
                    </span>
                    <h2 className="text-lg font-semibold text-white">{fac?.name}</h2>
                    <p className="text-xs text-slate-400">
                      {b.bookingDate} · {formatHourSlot(b.startHour)} · Organiser Paid:{" "}
                      <strong className="text-white">{formatPaiseINR(b.grossAmountPaise)}</strong> · Roster:{" "}
                      <strong className="text-[#84CC16]">
                        {b.participants.length}/{b.maxPlayers} ({remainingSpaces} spots remaining)
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toast("info", `Shareable invite link: /player/groups?code=${b.inviteCode}`)}
                    className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-xs text-[#A3E635]"
                  >
                    Copy Share Link
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {b.participants.map((pt) => (
                    <div key={pt.id} className="flex items-center justify-between rounded-xl border border-[#1C2D4F] bg-[#071021] px-4 py-2.5">
                      <div>
                        <strong className="text-white">{pt.name}</strong>
                        <p className="text-slate-400">{pt.email}</p>
                      </div>
                      <span className="rounded-md bg-[#84CC16]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#A3E635]">
                        {pt.rsvpStatus}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
}

export default function PlayerGroupsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading group game...</div>}>
      <GroupGamesContent />
    </Suspense>
  );
}
