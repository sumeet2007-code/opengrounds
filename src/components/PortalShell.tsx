"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOpenGrounds } from "@/lib/store";
import type { UserRole } from "@/types";
import { ShieldAlert } from "lucide-react";

export const PLAYER_NAV = [
  { href: "/player", label: "Overview" },
  { href: "/player/bookings", label: "My Bookings" },
  { href: "/player/saved", label: "Saved Grounds" },
  { href: "/player/groups", label: "Group Games" },
  { href: "/player/payments", label: "Payments" },
  { href: "/player/notifications", label: "Alerts" },
  { href: "/player/profile", label: "Profile" },
];

export const OWNER_NAV = [
  { href: "/owner", label: "Overview" },
  { href: "/owner/institution", label: "Institution" },
  { href: "/owner/facilities", label: "Facilities" },
  { href: "/owner/slots", label: "Slots & Blocks" },
  { href: "/owner/bookings", label: "Bookings" },
  { href: "/owner/earnings", label: "Earnings" },
  { href: "/owner/reports", label: "Reports" },
];

export const ADMIN_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/research", label: "Research Leads" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/institutions", label: "Institutions" },
  { href: "/admin/verification", label: "Verification" },
  { href: "/admin/facilities", label: "Facilities" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/commissions", label: "Commissions" },
  { href: "/admin/disputes", label: "Disputes" },
  { href: "/admin/analytics", label: "Analytics" },
];

interface PortalShellProps {
  requiredRole: UserRole;
  eyebrow: string;
  title: string;
  navItems: { href: string; label: string }[];
  children: React.ReactNode;
}

export function PortalShell({
  requiredRole,
  eyebrow,
  title,
  navItems,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const { currentUser, switchRole } = useOpenGrounds();

  const roleMismatch =
    currentUser.role !== requiredRole &&
    !(requiredRole === "player" && currentUser.role === "organiser");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[#1C2D4F] pb-5 space-y-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#84CC16]">
            {eyebrow}
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-xs text-slate-400">
            Signed in as <strong className="text-white">{currentUser.fullName}</strong> ({currentUser.city})
          </p>
        </div>

        <nav className="flex flex-wrap gap-1.5">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
                  active
                    ? "border-[#84CC16] bg-[#84CC16]/15 text-[#A3E635]"
                    : "border-[#1C2D4F] bg-[#0D1A33] text-slate-300 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {roleMismatch && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#84CC16]/40 bg-[#84CC16]/10 px-4 py-3 text-xs text-white">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#84CC16]" />
            Active role is <strong className="uppercase">{currentUser.role}</strong>. Switch to{" "}
            <strong className="uppercase">{requiredRole}</strong> for privileged actions.
          </span>
          <button
            type="button"
            onClick={() => switchRole(requiredRole)}
            className="rounded-lg bg-[#84CC16] px-3 py-1.5 font-semibold text-[#071021]"
          >
            Switch to {requiredRole}
          </button>
        </div>
      )}

      {children}
    </div>
  );
}
