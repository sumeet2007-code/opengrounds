"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function AdminVerificationPage() {
  const { state, verifyInstitutionByAdmin } = useOpenGrounds();

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Institution & Facility Verification Queue" navItems={ADMIN_NAV}>
      <div className="space-y-4">
        {state.institutions.map((inst) => (
          <div key={inst.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs">
            <div>
              <h3 className="text-sm font-semibold text-white">{inst.name}</h3>
              <p className="text-slate-400">
                Doc: {inst.authorisationDocName} · Status: <strong className="text-[#84CC16] uppercase">{inst.verificationStatus}</strong>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => verifyInstitutionByAdmin(inst.id, "verified")}
                className="rounded-lg bg-[#84CC16] px-3 py-1.5 font-semibold text-[#071021]"
              >
                Approve & Activate Facilities
              </button>
              <button
                type="button"
                onClick={() => verifyInstitutionByAdmin(inst.id, "rejected")}
                className="rounded-lg border border-red-500/40 px-3 py-1.5 text-red-300"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
