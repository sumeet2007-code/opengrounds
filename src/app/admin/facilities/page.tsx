"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";

export default function AdminFacilitiesPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="All Sports Facilities" navItems={ADMIN_NAV}>
      <div className="space-y-3">
        {state.facilities.map((f) => (
          <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 text-xs flex justify-between items-center">
            <div>
              <h3 className="text-sm font-semibold text-white">{f.name}</h3>
              <p className="text-slate-400">
                {f.sport} · {f.locality} ({f.latitude.toFixed(4)}, {f.longitude.toFixed(4)}) · {formatPaiseINR(f.hourlyPricePaise)}/hr
              </p>
            </div>
            <span className="uppercase text-[#84CC16] font-semibold">
              {f.verificationStatus} · booking:{String(f.bookingEnabled)}
            </span>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
