"use client";

import { PortalShell, ADMIN_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function AdminUsersPage() {
  const { state } = useOpenGrounds();

  return (
    <PortalShell requiredRole="admin" eyebrow="Admin Portal" title="Registered Users" navItems={ADMIN_NAV}>
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#1C2D4F] text-slate-400">
            <tr>
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">City</th>
              <th className="py-2 text-right">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2D4F]">
            {state.users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 text-white font-medium">{u.fullName}</td>
                <td className="py-3 pr-4 text-slate-300">{u.email}</td>
                <td className="py-3 pr-4 text-slate-300">{u.city}</td>
                <td className="py-3 text-right uppercase text-[#84CC16] font-semibold">{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalShell>
  );
}
