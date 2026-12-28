"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import type { VenueResearchLead } from "@/types";
import { ShieldAlert, ExternalLink } from "lucide-react";

export default function AdminResearchLeadsPage() {
  const { state, updateResearchLeadStatus } = useOpenGrounds();

  return (
    <PortalShell
      requiredRole="admin"
      eyebrow="Admin-Only Venue Discovery & Outreach"
      title="Ahmedabad Venue Research Leads (Unverified)"
      navItems={ADMIN_NAV}
    >
      <div className="space-y-6">
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            All 10 Ahmedabad leads below start with <code>verification_status = &apos;unverified&apos;</code> and{" "}
            <code>booking_enabled = false</code>. They are strictly internal outreach leads and NEVER appear in public bookable search results without institutional permission &amp; admin approval.
          </span>
        </div>

        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#1C2D4F] text-slate-400">
              <tr>
                <th className="py-2 pr-4">Venue & Locality</th>
                <th className="py-2 pr-4">Mgmt / Coordinates</th>
                <th className="py-2 pr-4">Facilities & Source</th>
                <th className="py-2 pr-4">Permission Status</th>
                <th className="py-2 text-right">Booking State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C2D4F]">
              {state.researchLeads.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-white">{l.venueName}</p>
                    <p className="text-slate-400">{l.address}</p>
                    {l.restrictedOutsideVisitors && (
                      <span className="inline-block mt-1 rounded bg-red-500/15 px-2 py-0.5 text-[10px] text-red-300">
                        Restricted Outside Visitors
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-slate-300">
                    <p className="capitalize">{l.managementType}</p>
                    <p className="font-mono text-[10px] text-slate-400">
                      {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-slate-300">
                    <p>{l.facilityCategories.join(", ")}</p>
                    <a
                      href={l.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#84CC16] hover:underline mt-0.5"
                    >
                      Source ({l.researchDate}) <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={l.permissionStatus}
                      onChange={(e) =>
                        updateResearchLeadStatus(
                          l.id,
                          e.target.value as VenueResearchLead["permissionStatus"]
                        )
                      }
                      className="rounded-lg border border-[#1C2D4F] bg-[#071021] px-2.5 py-1 text-white"
                    >
                      <option value="not_contacted">not_contacted</option>
                      <option value="outreach_sent">outreach_sent</option>
                      <option value="docs_requested">docs_requested</option>
                      <option value="restricted_no_public">restricted_no_public</option>
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                      {l.verificationStatus} · booking:{String(l.bookingEnabled)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PortalShell>
  );
}
