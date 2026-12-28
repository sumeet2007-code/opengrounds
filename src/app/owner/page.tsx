"use client";

import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";

export default function OwnerOverviewPage() {
  const { state } = useOpenGrounds();

  const activeBookings = state.bookings.filter((b) => b.status === "Confirmed" || b.status === "Completed");
  const grossPaise = activeBookings.reduce((a, b) => a + b.grossAmountPaise, 0);
  const commissionPaise = activeBookings.reduce((a, b) => a + b.commissionPaise, 0);
  const ownerSharePaise = activeBookings.reduce((a, b) => a + b.ownerSharePaise, 0);

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="School & Facility Owner Console"
      title="Campus Facilities, Slots & Revenue Overview"
      navItems={OWNER_NAV}
    >
      <div className="space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Managed Facilities</p>
            <p className="mt-1.5 text-2xl font-bold text-white tabular-nums">{state.facilities.length}</p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Gross Bookings</p>
            <p className="mt-1.5 text-2xl font-bold text-white tabular-nums">{formatPaiseINR(grossPaise)}</p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Owner Earnings</p>
            <p className="mt-1.5 text-2xl font-bold text-[#84CC16] tabular-nums">{formatPaiseINR(ownerSharePaise)}</p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5">
            <p className="text-[11px] uppercase text-slate-400">Platform Commission</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-200 tabular-nums">{formatPaiseINR(commissionPaise)}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-3">
          <h2 className="text-sm font-semibold text-white">Institution Verification & Supervised Access</h2>
          {state.institutions.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1C2D4F] bg-[#071021] p-4 text-xs">
              <div>
                <p className="font-semibold text-white">{i.name}</p>
                <p className="text-slate-400">{i.visitorRules} · {i.ageRestrictionNote}</p>
              </div>
              <span className="rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 px-3 py-1 font-semibold uppercase text-[10px] text-[#A3E635]">
                {i.verificationStatus}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
