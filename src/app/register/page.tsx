"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOpenGrounds } from "@/lib/store";
import type { SportCategory } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { registerDemo } = useOpenGrounds();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Ahmedabad");
  const [sport, setSport] = useState<SportCategory>("Football");
  const [role, setRole] = useState<"player" | "organiser" | "owner">("player");
  const [error, setError] = useState("");

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-white">Create OpenGrounds Account</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = registerDemo({
              fullName,
              email,
              phone,
              city,
              preferredSports: [sport],
              role,
            });
            if (!res.ok) {
              setError(res.error || "Registration error");
              return;
            }
            router.push(role === "owner" ? "/owner" : "/player");
          }}
          className="space-y-3 text-xs"
        >
          <input required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white" />
          <input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
            <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2 text-white" />
          </div>
          <select value={sport} onChange={(e) => setSport(e.target.value as SportCategory)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-2.5 text-white">
            <option value="Football">Football</option>
            <option value="Cricket">Cricket</option>
            <option value="Basketball">Basketball</option>
            <option value="Badminton">Badminton</option>
            <option value="Volleyball">Volleyball</option>
          </select>
          <div className="grid grid-cols-3 gap-2">
            {(["player", "organiser", "owner"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-xl py-2 font-semibold capitalize border ${
                  role === r ? "border-[#84CC16] bg-[#84CC16]/15 text-[#A3E635]" : "border-[#1C2D4F] bg-[#071021] text-slate-400"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          {error && <p className="text-red-400">{error}</p>}
          <button type="submit" className="w-full rounded-xl bg-[#84CC16] py-2.5 text-sm font-semibold text-[#071021]">
            Register Account
          </button>
        </form>
      </div>
    </div>
  );
}
