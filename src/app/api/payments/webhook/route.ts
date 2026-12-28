import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerGroundsState, signRazorpayWebhook } from "@/lib/server-bookings";

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const sig = req.headers.get("x-razorpay-signature") || "";
    const expected = signRazorpayWebhook(raw);

    if (!sig || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const payload = JSON.parse(raw);
    const { webhookEventId, orderId, paymentId, eventType } = payload ?? {};
    if (!webhookEventId || !orderId || !eventType) {
      return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
    }

    const s = getServerGroundsState();
    if (s.processedWebhooks.has(webhookEventId)) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }
    s.processedWebhooks.add(webhookEventId);

    const booking = Array.from(s.bookings.values()).find((b) => b.razorpayOrderId === orderId);
    if (!booking) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (eventType === "payment.captured") {
      booking.paymentVerified = true;
      booking.razorpayPaymentId = paymentId || booking.razorpayPaymentId;
      booking.status = "confirmed";
    } else if (eventType === "payment.failed") {
      booking.status = "awaiting_payment";
    }

    return NextResponse.json({ ok: true, status: booking.status });
  } catch {
    return NextResponse.json({ error: "Webhook processing error" }, { status: 400 });
  }
}
