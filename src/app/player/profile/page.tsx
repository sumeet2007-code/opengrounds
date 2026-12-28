"use client";

import { useState } from "react";
import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";

export default function PlayerProfilePage() {
  const { currentUser, updateProfile } = useOpenGrounds();
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [phone, setPhone] = useState(currentUser.phone);
  const [city, setCity] = useState(currentUser.city);

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Player Portal"
      title="Player Profile"
      navItems={PLAYER_NAV}
    >
      <div className="max-w-lg rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({ fullName, phone, city });
          }}
          className="space-y-4 text-xs"
        >
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white" />
          <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white" />
          <button type="submit" className="rounded-xl bg-[#84CC16] px-5 py-2.5 font-semibold text-[#071021]">
            Save Profile
          </button>
        </form>
      </div>
    </PortalShell>
  );
}
