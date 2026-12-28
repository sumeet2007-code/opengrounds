"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useOpenGrounds } from "@/lib/store";
import type { UserRole } from "@/types";
import { Menu, X, RotateCcw } from "lucide-react";

const ROLE_PORTAL: Record<UserRole, { href: string; label: string }> = {
  player: { href: "/player", label: "Player" },
  organiser: { href: "/player/groups", label: "Groups" },
  owner: { href: "/owner", label: "Owner" },
  admin: { href: "/admin", label: "Admin" },
};

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchRole, resetDemo } = useOpenGrounds();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/discover", label: "Discover" },
    { href: "/sports", label: "Sports" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/list-your-facility", label: "List Facility" },
  ];

  const portal = ROLE_PORTAL[currentUser.role];

  return (
    <header className="sticky top-0 z-40 border-b border-[#1C2D4F] bg-[#071021]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="34" height="34" rx="9" fill="#0D1A33" stroke="#84CC16" strokeWidth="1.5" />
              <rect x="7" y="10" width="22" height="16" rx="2" stroke="#F8FAFC" strokeWidth="1.5" />
              <line x1="18" y1="10" x2="18" y2="26" stroke="#84CC16" strokeWidth="1.4" />
              <circle cx="18" cy="18" r="3.2" stroke="#84CC16" strokeWidth="1.4" />
            </svg>
            <div className="leading-none">
              <span className="text-base font-bold tracking-tight text-white">
                Open<span className="text-[#84CC16]">Grounds</span>
              </span>
              <span className="block text-[9px] uppercase tracking-[0.16em] text-slate-400">
                Ahmedabad Sports
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  pathname === item.href
                    ? "bg-[#0D1A33] text-white border border-[#1C2D4F]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          <span className="rounded-md border border-[#84CC16]/30 bg-[#84CC16]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A3E635]">
            Demo Mode
          </span>

          <div className="flex items-center rounded-lg border border-[#1C2D4F] bg-[#0D1A33] p-0.5">
            {(["player", "organiser", "owner", "admin"] as UserRole[]).map((role) => (
              <Link
                key={role}
                href={ROLE_PORTAL[role].href}
                onClick={() => switchRole(role)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                  currentUser.role === role
                    ? "bg-[#84CC16] text-[#071021] font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {role}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={resetDemo}
            title="Reset Demo Data"
            className="rounded-lg border border-[#1C2D4F] bg-[#0D1A33] p-1.5 text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <Link
            href={portal.href}
            className="rounded-lg bg-[#84CC16] px-3.5 py-1.5 text-xs font-semibold text-[#071021] hover:bg-[#A3E635]"
          >
            {portal.label} Portal
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="md:hidden rounded-lg border border-[#1C2D4F] p-2 text-slate-200"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#1C2D4F] bg-[#0D1A33] px-4 py-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#1C2D4F] bg-[#071021] px-3 py-1.5 text-xs text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1C2D4F]">
            {(["player", "organiser", "owner", "admin"] as UserRole[]).map((role) => (
              <Link
                key={role}
                href={ROLE_PORTAL[role].href}
                onClick={() => {
                  switchRole(role);
                  setOpen(false);
                }}
                className="rounded-lg border border-[#1C2D4F] bg-[#071021] py-2 text-center text-xs capitalize text-white"
              >
                {role}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
