"use client";

import { PortalShell, OWNER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function OwnerReportsPage() {
  const { state } = useOpenGrounds();

  const data = state.facilities.map((f) => {
    const grossRs =
      state.bookings
        .filter(
          (b) =>
            b.facilityId === f.id &&
            b.status !== "cancelled" &&
            b.status !== "refunded" &&
            b.status !== "rejected" &&
            b.status !== "expired"
        )
        .reduce((a, b) => a + b.ownerSharePaise, 0) / 100;
    return { name: f.sport, OwnerShareINR: grossRs };
  });

  function downloadCsv() {
    const lines = ["booking_id,facility_id,date,gross_inr,commission_inr,owner_share_inr,status"];
    state.bookings.forEach((b) => {
      lines.push(
        `${b.id},${b.facilityId},${b.bookingDate},${b.grossAmountPaise / 100},${b.commissionPaise / 100},${b.ownerSharePaise / 100},${b.status}`
      );
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "opengrounds-owner-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PortalShell
      requiredRole="owner"
      eyebrow="Owner Portal"
      title="Facility Utilisation & Revenue Reports"
      navItems={OWNER_NAV}
    >
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold text-white">Net Owner Earnings by Sport (INR ₹)</h2>
          <button
            type="button"
            onClick={downloadCsv}
            className="rounded-xl bg-[#84CC16] px-4 py-2 text-xs font-semibold text-[#071021]"
          >
            Download CSV Report
          </button>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1C2D4F" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: "#071021", borderColor: "#1C2D4F", color: "#fff" }} />
              <Bar dataKey="OwnerShareINR" fill="#84CC16" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </PortalShell>
  );
}
