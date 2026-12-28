"use client";

import { useState } from "react";
import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { todayPlusDays } from "@/data/seedData";

export default function OwnerSlotsPage() {
  const { state, toggleBlockDateByOwner } = useOpenGrounds();
  const [facId, setFacId] = useState(state.facilities[0]?.id || "");
  const [dateStr, setDateStr] = useState(todayPlusDays(5));

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="Owner Portal"
      title="Blocked Dates, Holidays & Maintenance Closures"
      navItems={OWNER_NAV}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs">
          <select value={facId} onChange={(e) => setFacId(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white">
            {state.facilities.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
          <button
            type="button"
            onClick={() => toggleBlockDateByOwner(facId, dateStr)}
            className="rounded-xl bg-[#84CC16] px-4 py-2 font-semibold text-[#071021]"
          >
            Toggle Block / Unblock Date
          </button>
        </div>

        <div className="space-y-3">
          {state.facilities.map((f) => (
            <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4 text-xs">
              <strong className="text-white">{f.name}</strong>
              <p className="text-slate-400 mt-1">
                Operating: {f.openHour}:00–{f.closeHour}:00 · School Lock: {f.restrictedStartHour}:00–{f.restrictedEndHour}:00 · Blocked Dates:{" "}
                <span className="text-[#84CC16]">{f.blockedDates.join(", ") || "None"}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
