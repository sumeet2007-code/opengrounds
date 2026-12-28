import { NextRequest, NextResponse } from "next/server";
import { getServerGroundsState, isDuringRestrictedOrBlocked, isSlotConflict } from "@/lib/server-bookings";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sport, groupSize = 10, date } = body ?? {};
    const state = getServerGroundsState();
    const targetDate = date || new Date(Date.now() + 86400_000).toISOString().slice(0, 10);

    const candidates = Array.from(state.facilities.values()).filter(
      (f) =>
        f.verificationStatus === "verified" &&
        f.bookingEnabled &&
        f.capacity >= groupSize &&
        (!sport || f.sport.toLowerCase() === String(sport).toLowerCase())
    );

    const recommendations = candidates.map((f) => {
      const openHours: number[] = [];
      for (let h = f.openHour; h < f.closeHour; h++) {
        const res = isDuringRestrictedOrBlocked(f, targetDate, h, 1);
        if (!res.blocked && !isSlotConflict(f.id, targetDate, h, 1)) {
          openHours.push(h);
        }
      }
      return {
        facilityId: f.id,
        facilityName: f.name,
        sport: f.sport,
        capacity: f.capacity,
        hourlyPricePaise: f.hourlyPricePaise,
        suggestedOpenSlots: openHours.slice(0, 4).map((h) => `${h}:00–${h + 1}:00`),
        isDemo: f.isDemo,
      };
    });

    return NextResponse.json({
      source: "live-inventory-heuristic",
      date: targetDate,
      note: "Recommendations computed strictly from verified, booking-enabled facilities.",
      recommendations,
    });
  } catch {
    return NextResponse.json({ error: "Recommendation failed" }, { status: 400 });
  }
}
