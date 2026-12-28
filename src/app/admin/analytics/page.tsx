"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function AdminAnalyticsPage() {
  const { state } = useOpenGrounds();

  const sportMap = new Map<string, number>();
  state.bookings.forEach((b) => {
    const fac = state.facilities.find((f) => f.id === b.facilityId);
    const key = fac?.sport || "Other";
    sportMap.set(key, (sportMap.get(key) || 0) + b.grossAmountPaise / 100);
  });
  const chartData = Array.from(sportMap.entries()).map(([sport, revenue]) => ({
    sport,
    GrossINR: revenue,
  }));

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Sports Demand & Audit Analytics" navItems={ADMIN_NAV}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6">
          <h2 className="text-sm font-semibold text-white mb-4">Booking Value by Sport (INR ₹)</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1C2D4F" />
                <XAxis dataKey="sport" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#071021", borderColor: "#1C2D4F", color: "#fff" }} />
                <Bar dataKey="GrossINR" fill="#84CC16" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
