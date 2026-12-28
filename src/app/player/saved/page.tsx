"use client";

import Link from "next/link";
import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";

export default function PlayerSavedPage() {
  const { state, toggleSaveFacility } = useOpenGrounds();
  const saved = state.facilities.filter((f) => state.savedFacilityIds.includes(f.id));

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Player Portal"
      title="Saved Favourite Grounds"
      navItems={PLAYER_NAV}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {saved.map((f) => (
          <div key={f.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">{f.name}</h3>
              <p className="text-xs text-slate-400">
                {f.sport} · {f.locality} · {formatPaiseINR(f.hourlyPricePaise)}/hr
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toggleSaveFacility(f.id)}
                className="rounded-lg border border-[#1C2D4F] px-3 py-1.5 text-xs text-slate-300"
              >
                Remove
              </button>
              <Link
                href={`/facilities/${f.id}`}
                className="rounded-lg bg-[#84CC16] px-3 py-1.5 text-xs font-semibold text-[#071021]"
              >
                Book
              </Link>
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
