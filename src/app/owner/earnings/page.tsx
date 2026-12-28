"use client";

import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";

export default function OwnerEarningsPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="Owner Portal · Revenue & Commission"
      title="Gross, Commission & Net Payable Breakdown"
      navItems={OWNER_NAV}
    >
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 overflow-x-auto">
        <p className="text-xs text-slate-400 mb-4">
          MVP Settlement Notice: Settlements are recorded in ledger statements without automated real bank payouts.
        </p>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#1C2D4F] text-slate-400">
            <tr>
              <th className="py-2 pr-4">Booking</th>
              <th className="py-2 pr-4">Facility</th>
              <th className="py-2 pr-4 text-right">Gross</th>
              <th className="py-2 pr-4 text-right">Platform Commission</th>
              <th className="py-2 pr-4 text-right">Owner Share</th>
              <th className="py-2 text-right">Settlement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2D4F]">
            {state.bookings.map((b) => {
              const fac = state.facilities.find((f) => f.id === b.facilityId);
              return (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-slate-300">{b.id}</td>
                  <td className="py-3 pr-4 text-white">{fac?.name}</td>
                  <td className="py-3 pr-4 text-right tabular-nums text-white">{formatPaiseINR(b.grossAmountPaise)}</td>
                  <td className="py-3 pr-4 text-right tabular-nums text-amber-300">{formatPaiseINR(b.commissionPaise)}</td>
                  <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#84CC16]">{formatPaiseINR(b.ownerSharePaise)}</td>
                  <td className="py-3 text-right text-slate-300">{b.status} (MVP Recorded)</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PortalShell>
  );
}
