"use client";

import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { Bell } from "lucide-react";

export default function PlayerNotificationsPage() {
  const { state, markNotificationRead } = useOpenGrounds();

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Player Portal"
      title="Notifications"
      navItems={PLAYER_NAV}
    >
      <div className="space-y-3">
        {state.notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`cursor-pointer rounded-2xl border p-5 ${
              n.read ? "border-[#1C2D4F] bg-[#0D1A33]" : "border-[#84CC16] bg-[#0D1A33]"
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Bell className="h-4 w-4 text-[#84CC16]" /> {n.title}
            </div>
            <p className="mt-1.5 text-xs text-slate-300">{n.message}</p>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
