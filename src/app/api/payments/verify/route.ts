import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerGroundsState, signBookingPayment } from "@/lib/server-bookings";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, paymentRef, signature } = body ?? {};
    if (!bookingId || !paymentRef || !signature) {
      return NextResponse.json({ error: "Missing bookingId, paymentRef, or signature" }, { status: 400 });
    }

    const expected = signBookingPayment(bookingId, paymentRef);
    const valid =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

    if (!valid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 401 });
    }

    const s = getServerGroundsState();
    const b = s.bookings.get(bookingId);
    if (!b) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    b.paymentVerified = true;
    b.status = "Confirmed";
    return NextResponse.json({ ok: true, verified: true, booking: b });
  } catch {
    return NextResponse.json({ error: "Payment verification error" }, { status: 400 });
  }
}
