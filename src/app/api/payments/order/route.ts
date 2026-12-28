import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerGroundsState, signBookingPayment } from "@/lib/server-bookings";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId } = body ?? {};
    if (!bookingId) {
      return NextResponse.json({ error: "bookingId is required" }, { status: 400 });
    }

    const s = getServerGroundsState();
    const b = s.bookings.get(bookingId);
    if (!b) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const orderId = b.razorpayOrderId || `order_test_${crypto.randomBytes(5).toString("hex")}`;
    const paymentId = `pay_test_${crypto.randomBytes(5).toString("hex")}`;
    b.razorpayOrderId = orderId;

    return NextResponse.json({
      provider: "razorpay_test",
      orderId,
      amountPaise: b.grossAmountPaise,
      currency: "INR",
      testPaymentVerifyPreview: {
        bookingId: b.id,
        orderId,
        paymentId,
        signature: signBookingPayment(orderId, paymentId),
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to create test order" }, { status: 400 });
  }
}
