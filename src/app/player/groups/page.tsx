"use client";

import { useState } from "react";
import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { computePerPersonPaise, formatHourSlot, formatPaiseINR } from "@/lib/money";

export default function PlayerGroupsPage() {
  const { state, joinGroupBooking, verifyGroupParticipantPaid } = useOpenGrounds();
  const [inviteCode, setInviteCode] = useState("OG-AHM-15FB");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const groupBookings = state.bookings.filter((b) => b.isGroupBooking);

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Group Booking System"
      title="Team Games, Invite Links & Split Tracker"
      navItems={PLAYER_NAV}
    >
      <div className="space-y-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !email.trim()) return;
            joinGroupBooking(inviteCode, name, email);
            setName("");
            setEmail("");
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs"
        >
          <input value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="Invite Code" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Participant Name" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Participant Email" className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
          <button type="submit" className="rounded-xl bg-[#84CC16] py-2 font-semibold text-[#071021]">
            Join Group Game
          </button>
        </form>

        <div className="space-y-5">
          {groupBookings.map((b) => {
            const fac = state.facilities.find((f) => f.id === b.facilityId);
            const perPerson = computePerPersonPaise(b.grossAmountPaise, b.groupSize);
            return (
              <div key={b.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2D4F] pb-4">
                  <div>
                    <span className="text-[11px] font-mono text-[#84CC16]">
                      INVITE CODE: {b.inviteCode}
                    </span>
                    <h2 className="text-lg font-semibold text-white">{fac?.name}</h2>
                    <p className="text-xs text-slate-400">
                      {b.bookingDate} · {formatHourSlot(b.startHour)} · Facility Price:{" "}
                      <strong className="text-white">{formatPaiseINR(b.grossAmountPaise)}</strong> · Group Size:{" "}
                      <strong className="text-white">{b.groupSize}</strong> · Approx.{" "}
                      <strong className="text-[#84CC16]">{formatPaiseINR(perPerson, true)} / person</strong>
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="text-slate-400">
                    Participants are marked Paid only once contribution is verified:
                  </p>
                  {b.participants.map((pt) => (
                    <div key={pt.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1C2D4F] bg-[#071021] px-4 py-2.5">
                      <div>
                        <strong className="text-white">{pt.name}</strong> ({pt.email}) ·{" "}
                        <span className="text-slate-400 uppercase">{pt.rsvpStatus}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums text-slate-200">{formatPaiseINR(pt.sharePaise, true)}</span>
                        <button
                          type="button"
                          onClick={() => verifyGroupParticipantPaid(b.id, pt.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            pt.paymentVerified
                              ? "bg-[#84CC16]/20 text-[#A3E635]"
                              : "border border-[#1C2D4F] text-slate-300"
                          }`}
                        >
                          {pt.paymentVerified ? "Verified Paid" : "Mark Verified Paid"}
                        </button>
                      </div>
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
