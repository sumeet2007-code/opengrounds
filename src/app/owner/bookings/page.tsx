"use client";

import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatHourSlot, formatPaiseINR } from "@/lib/money";
import type { BookingStatus } from "@/types";

const STATUSES: BookingStatus[] = [
  "pending",
  "held",
  "awaiting_payment",
  "confirmed",
  "rejected",
  "cancelled",
  "expired",
  "completed",
  "refunded",
];

export default function OwnerBookingsPage() {
  const { state, updateBookingStatusByOwner } = useOpenGrounds();

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="Owner Portal"
      title="Approve, Complete & Manage Ground Bookings"
      navItems={OWNER_NAV}
    >
      <div className="space-y-3">
        {state.bookings.map((b) => {
          const fac = state.facilities.find((f) => f.id === b.facilityId);
          return (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs">
              <div>
                <h3 className="text-sm font-semibold text-white">{fac?.name}</h3>
                <p className="text-slate-400">
                  {b.bookingDate} · {formatHourSlot(b.startHour)} · Gross: {formatPaiseINR(b.grossAmountPaise)} · Owner Share:{" "}
                  <strong className="text-[#84CC16]">{formatPaiseINR(b.ownerSharePaise)}</strong>
                </p>
              </div>
              <select
                value={b.status}
                onChange={(e) => updateBookingStatusByOwner(b.id, e.target.value as BookingStatus)}
                className="rounded-xl border border-[#84CC16]/40 bg-[#071021] px-3 py-1.5 text-white uppercase"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </PortalShell>
  );
}
