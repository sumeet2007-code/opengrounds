"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useOpenGrounds } from "@/lib/store";
import { DEMO_USERS } from "@/data/seedData";

export default function LoginPage() {
  const router = useRouter();
  const { loginDemo } = useOpenGrounds();
  const [email, setEmail] = useState("player@opengrounds.demo");
  const [error, setError] = useState("");

  function routeFor(role: string) {
    if (role === "organiser") return "/player/groups";
    return `/${role}`;
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-5">
        <h1 className="text-2xl font-bold text-white">Sign in to OpenGrounds</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = loginDemo(email);
            if (!res.ok) {
              setError(res.error || "Sign in failed");
              return;
            }
            const u = DEMO_USERS.find((x) => x.email.toLowerCase() === email.toLowerCase());
            router.push(u ? routeFor(u.role) : "/player");
          }}
          className="space-y-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-sm text-white"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button type="submit" className="w-full rounded-xl bg-[#84CC16] py-2.5 text-sm font-semibold text-[#071021]">
            Sign In
          </button>
        </form>

        <div className="border-t border-[#1C2D4F] pt-4 space-y-2">
          <p className="text-[11px] uppercase text-slate-400">Quick Demo Accounts</p>
          {DEMO_USERS.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => {
                loginDemo(u.email);
                router.push(routeFor(u.role));
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-xs"
            >
              <span className="text-white">{u.fullName}</span>
              <span className="text-[#84CC16] uppercase text-[10px] font-semibold">{u.role}</span>
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-slate-400">
          New player or campus? <Link href="/register" className="text-[#84CC16] hover:underline">Register</Link>
        </p>
      </div>
    </div>
  );
}
