import { NextResponse } from "next/server";
import { getServerGroundsState } from "@/lib/server-bookings";

export async function GET() {
  const s = getServerGroundsState();
  return NextResponse.json({
    ok: true,
    service: "opengrounds-api",
    market: "Ahmedabad, Gujarat, India",
    facilitiesCount: s.facilities.size,
    bookingsCount: s.bookings.size,
    timestamp: new Date().toISOString(),
  });
}
