"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function AdminDisputesPage() {
  const { state, resolveDisputeByAdmin } = useOpenGrounds();

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Booking Disputes & Moderation" navItems={ADMIN_NAV}>
      <div className="space-y-3">
        {state.disputes.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs">
            <div>
              <p className="font-semibold text-white">{d.raisedByName} · Booking {d.bookingId}</p>
              <p className="text-slate-300 mt-1">{d.reason}</p>
            </div>
            {d.status === "open" ? (
              <button
                type="button"
                onClick={() => resolveDisputeByAdmin(d.id)}
                className="rounded-lg bg-[#84CC16] px-3 py-1.5 font-semibold text-[#071021]"
              >
                Resolve Dispute
              </button>
            ) : (
              <span className="uppercase text-[#84CC16] font-semibold">{d.status}</span>
            )}
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
