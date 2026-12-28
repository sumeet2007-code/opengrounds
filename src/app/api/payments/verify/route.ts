import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerGroundsState, signBookingPayment } from "@/lib/server-bookings";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, orderId, paymentId, signature } = body ?? {};
    if (!bookingId || !orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Missing bookingId, orderId, paymentId, or signature" }, { status: 400 });
    }

    const expected = signBookingPayment(orderId, paymentId);
    const valid =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

    if (!valid) {
      return NextResponse.json({ error: "Invalid Razorpay test signature" }, { status: 401 });
    }

    const s = getServerGroundsState();
    const b = s.bookings.get(bookingId);
    if (!b) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    b.paymentVerified = true;
    b.razorpayOrderId = orderId;
    b.razorpayPaymentId = paymentId;
    b.status = "confirmed";
    return NextResponse.json({ ok: true, verified: true, booking: b });
  } catch {
    return NextResponse.json({ error: "Payment verification error" }, { status: 400 });
  }
}
