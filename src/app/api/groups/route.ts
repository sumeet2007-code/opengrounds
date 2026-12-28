import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerGroundsState } from "@/lib/server-bookings";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, participantName, participantEmail } = body ?? {};
    if (!bookingId || !participantName || !participantEmail) {
      return NextResponse.json(
        { error: "bookingId, participantName, and participantEmail are required" },
        { status: 400 }
      );
    }

    const state = getServerGroundsState();
    const booking = state.bookings.get(bookingId);
    if (!booking || !booking.isGroupBooking) {
      return NextResponse.json({ error: "Group booking not found" }, { status: 404 });
    }

    if (booking.participants.length >= booking.maxPlayers) {
      return NextResponse.json(
        { error: `Capacity exceeded: group is full (${booking.maxPlayers}/${booking.maxPlayers}).` },
        { status: 409 }
      );
    }

    const dup = booking.participants.some(
      (p) => p.email.toLowerCase() === String(participantEmail).trim().toLowerCase()
    );
    if (dup) {
      return NextResponse.json({ error: "Participant already on roster" }, { status: 409 });
    }

    booking.participants.push({
      id: `part_${crypto.randomBytes(4).toString("hex")}`,
      name: String(participantName).trim(),
      email: String(participantEmail).trim().toLowerCase(),
      rsvpStatus: "accepted",
    });

    return NextResponse.json({
      ok: true,
      spotsFilled: booking.participants.length,
      maxPlayers: booking.maxPlayers,
      remainingSpaces: Math.max(0, booking.maxPlayers - booking.participants.length),
    });
  } catch {
    return NextResponse.json({ error: "Group join failed" }, { status: 400 });
  }
}
