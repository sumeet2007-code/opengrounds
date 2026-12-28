"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatHourSlot, formatPaiseINR } from "@/lib/money";

export default function AdminBookingsPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="All Platform Bookings" navItems={ADMIN_NAV}>
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#1C2D4F] text-slate-400">
            <tr>
              <th className="py-2 pr-4">ID</th>
              <th className="py-2 pr-4">Facility</th>
              <th className="py-2 pr-4">Date & Slot</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 text-right">Gross</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2D4F]">
            {state.bookings.map((b) => {
              const fac = state.facilities.find((f) => f.id === b.facilityId);
              return (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-slate-300">{b.id}</td>
                  <td className="py-3 pr-4 text-white">{fac?.name}</td>
                  <td className="py-3 pr-4 text-slate-300">{b.bookingDate} · {formatHourSlot(b.startHour)}</td>
                  <td className="py-3 pr-4 uppercase text-[#84CC16]">{b.status}</td>
                  <td className="py-3 text-right font-semibold text-white">{formatPaiseINR(b.grossAmountPaise)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PortalShell>
  );
}
