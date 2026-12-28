"use client";

import { useState } from "react";
import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { Lock } from "lucide-react";

export default function AdminVerificationPage() {
  const { state, verifyInstitutionByAdmin, toast } = useOpenGrounds();
  const [signedPreview, setSignedPreview] = useState<string | null>(null);

  async function inspectPrivateDoc(institutionId: string, storagePath: string) {
    const res = await fetch("/api/documents/signed-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institutionId,
        storagePath,
        actorRole: "admin",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSignedPreview(`${data.signedUrl} (expires in ${data.ttlSeconds}s)`);
      toast("success", "Generated 5-minute admin signed URL");
    }
  }

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Institution & Facility Verification Queue" navItems={ADMIN_NAV}>
      <div className="space-y-4">
        {signedPreview && (
          <div className="rounded-xl border border-[#84CC16]/40 bg-[#071021] p-3 text-xs font-mono text-[#A3E635] break-all">
            Signed Private Document Token: {signedPreview}
          </div>
        )}

        {state.institutions.map((inst) => (
          <div key={inst.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 text-xs">
            <div>
              <h3 className="text-sm font-semibold text-white">{inst.name}</h3>
              <p className="text-slate-400">
                Doc: {inst.authorisationDocName} · Status: <strong className="text-[#84CC16] uppercase">{inst.verificationStatus}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => inspectPrivateDoc(inst.id, inst.authorisationStoragePath)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#1C2D4F] bg-[#071021] px-3 py-1.5 text-slate-200"
              >
                <Lock className="h-3 w-3 text-[#84CC16]" /> Inspect Private Doc
              </button>
              <button
                type="button"
                onClick={() => verifyInstitutionByAdmin(inst.id, "verified")}
                className="rounded-lg bg-[#84CC16] px-3 py-1.5 font-semibold text-[#071021]"
              >
                Approve &amp; Enable Booking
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
