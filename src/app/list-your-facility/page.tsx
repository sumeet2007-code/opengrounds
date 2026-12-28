import Link from "next/link";
import { ShieldCheck, Lock, BarChart3 } from "lucide-react";

export default function ListYourFacilityPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">
          For Schools, Colleges & Institutions
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          Turn Underutilised Grounds Into Safe Community Revenue
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Lock academic hours automatically, enforce supervised gate entry & visitor ID checks, and
          track gross bookings versus platform commission from one clean owner console.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { icon: Lock, title: "Protected School Hours", desc: "Public access is automatically blocked during morning/afternoon academic timetables." },
          { icon: ShieldCheck, title: "Admin-Verified Trust", desc: "Institutions submit authorisation documents for admin verification before going live." },
          { icon: BarChart3, title: "Configurable Commission", desc: "Transparent gross, commission (default 20% demo), and net payable reporting." },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-2">
            <c.icon className="h-5 w-5 text-[#84CC16]" />
            <h2 className="text-sm font-semibold text-white">{c.title}</h2>
            <p className="text-xs text-slate-400">{c.desc}</p>
          </div>
        ))}
      </div>

      <Link href="/owner" className="inline-block rounded-xl bg-[#84CC16] px-5 py-3 text-xs font-semibold text-[#071021]">
        Open Facility Owner Console
      </Link>
    </div>
  );
}
