"use client";

import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";

export default function PlayerPaymentsPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Simulated & Razorpay Test Receipts"
      title="Payment & Refund Records"
      navItems={PLAYER_NAV}
    >
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#1C2D4F] text-slate-400">
            <tr>
              <th className="py-2 pr-4">Booking ID</th>
              <th className="py-2 pr-4">Facility</th>
              <th className="py-2 pr-4">Mode</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2D4F]">
            {state.bookings.map((b) => {
              const fac = state.facilities.find((f) => f.id === b.facilityId);
              return (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-slate-300">{b.id}</td>
                  <td className="py-3 pr-4 text-white">{fac?.name}</td>
                  <td className="py-3 pr-4 text-slate-400">{b.paymentMode} (Demo)</td>
                  <td className="py-3 pr-4 text-[#84CC16]">{b.status}</td>
                  <td className="py-3 text-right font-semibold text-white tabular-nums">
                    {formatPaiseINR(b.grossAmountPaise)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PortalShell>
  );
}
