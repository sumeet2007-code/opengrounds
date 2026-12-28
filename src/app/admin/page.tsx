"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatPaiseINR } from "@/lib/money";

export default function AdminDashboardPage() {
  const { state } = useOpenGrounds();

  const pendingVerif = state.institutions.filter((i) => i.verificationStatus === "pending").length;
  const completedCount = state.bookings.filter((b) => b.status === "completed").length;
  const cancelledCount = state.bookings.filter((b) => b.status === "cancelled" || b.status === "refunded").length;
  const grossPaise = state.bookings.reduce((a, b) => a + b.grossAmountPaise, 0);
  const commissionPaise = state.bookings.reduce((a, b) => a + b.commissionPaise, 0);
  const ownerPaise = state.bookings.reduce((a, b) => a + b.ownerSharePaise, 0);

  return (
    <PortalShell
      requiredRole="admin"
      eyebrow="Platform Administration"
      title="Marketplace Metrics, Verification & Audit Controls"
      navItems={ADMIN_NAV}
    >
      <div className="space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4">
            <p className="text-[11px] uppercase text-slate-400">Users / Institutions</p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {state.users.length} / {state.institutions.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4">
            <p className="text-[11px] uppercase text-slate-400">Pending Verifications / Leads</p>
            <p className="mt-1 text-xl font-bold text-amber-300 tabular-nums">
              {pendingVerif} / {state.researchLeads.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4">
            <p className="text-[11px] uppercase text-slate-400">Bookings (Comp / Canc)</p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {state.bookings.length} ({completedCount}/{cancelledCount})
            </p>
          </div>
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-4">
            <p className="text-[11px] uppercase text-slate-400">Gross / Commission / Owners</p>
            <p className="mt-1 text-sm font-bold text-[#84CC16] tabular-nums">
              {formatPaiseINR(grossPaise)} · {formatPaiseINR(commissionPaise)} · {formatPaiseINR(ownerPaise)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-2.5">
          <h2 className="text-sm font-semibold text-white">Recent Platform Audit Logs</h2>
          {state.auditLogs.slice(0, 6).map((a) => (
            <div key={a.id} className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3 text-xs flex justify-between">
              <div>
                <span className="font-mono text-[#84CC16]">{a.action}</span>
                <span className="text-slate-300 ml-2">— {a.details}</span>
              </div>
              <span className="text-slate-500 uppercase">{a.actorRole}</span>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
