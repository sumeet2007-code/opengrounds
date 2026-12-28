"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function AdminInstitutionsPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Partner Institutions (Demo)" navItems={ADMIN_NAV}>
      <div className="space-y-3">
        {state.institutions.map((i) => (
          <div key={i.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs flex justify-between items-center">
            <div>
              <h3 className="text-sm font-semibold text-white">{i.name}</h3>
              <p className="text-slate-400">{i.institutionType} · {i.address}</p>
            </div>
            <span className="uppercase font-semibold text-[#84CC16]">{i.verificationStatus}</span>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
