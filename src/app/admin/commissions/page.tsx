"use client";

import { useState } from "react";
import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function AdminCommissionsPage() {
  const { state, setFacilityCommissionByAdmin } = useOpenGrounds();
  const [rates, setRates] = useState<Record<string, string>>({});

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Configurable Facility Commission Rates" navItems={ADMIN_NAV}>
      <div className="space-y-4">
        <p className="text-xs text-slate-400">
          Default demonstration commission is 20% (₹200 platform fee on ₹1,000 booking, ₹800 owner share). Rates are configurable per facility and not assumed universal.
        </p>
        {state.facilities.map((f) => (
          <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs">
            <div>
              <h3 className="text-sm font-semibold text-white">{f.name}</h3>
              <p className="text-slate-400">Current Rate: <strong className="text-[#84CC16]">{f.commissionRatePercent}%</strong></p>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                max={40}
                value={rates[f.id] ?? String(f.commissionRatePercent)}
                onChange={(e) => setRates((p) => ({ ...p, [f.id]: e.target.value }))}
                className="w-20 rounded-xl border border-[#1C2D4F] bg-[#071021] px-2.5 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={() => setFacilityCommissionByAdmin(f.id, Number(rates[f.id] ?? f.commissionRatePercent))}
                className="rounded-xl bg-[#84CC16] px-3.5 py-1.5 font-semibold text-[#071021]"
              >
                Update %
              </button>
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
