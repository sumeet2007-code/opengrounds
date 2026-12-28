"use client";

import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function OwnerInstitutionPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="Owner Portal"
      title="Institution Profile, Authorisation & Campus Rules"
      navItems={OWNER_NAV}
    >
      <div className="space-y-4">
        {state.institutions.map((inst) => (
          <div key={inst.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">{inst.name}</h2>
              <span className="uppercase font-semibold text-[#84CC16]">{inst.verificationStatus}</span>
            </div>
            <p className="text-slate-300">{inst.address}</p>
            <p className="text-slate-400">Authorisation Document: {inst.authorisationDocName}</p>
            <p className="text-slate-400">Visitor Entry Rules: {inst.visitorRules}</p>
            <p className="text-slate-400">Age & Supervision: {inst.ageRestrictionNote}</p>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
