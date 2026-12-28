import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import {
  checkRateLimit,
  computeBookingPrice,
  getServerGroundsState,
  isDuringRestrictedOrBlocked,
  isSlotConflict,
  signBookingPayment,
} from "@/lib/server-bookings";
import type { BookingRecord } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(`booking:${ip}`, 40, 60_000)) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const body = await req.json();
    const {
      facilityId,
      customerId,
      bookingDate,
      startHour,
      durationHours = 1,
      isGroupBooking = false,
      groupSize = 1,
      idempotencyKey,
    } = body ?? {};

    if (!facilityId || !customerId || !bookingDate || typeof startHour !== "number" || !idempotencyKey) {
      return NextResponse.json({ error: "Missing required booking fields" }, { status: 400 });
    }

    const state = getServerGroundsState();
    if (state.processedPaymentKeys.has(idempotencyKey)) {
      const existing = Array.from(state.bookings.values()).find(
        (b) => b.paymentIdempotencyKey === idempotencyKey
      );
      return NextResponse.json({ booking: existing, deduplicated: true });
    }

    const facility = state.facilities.get(facilityId);
    if (!facility) {
      return NextResponse.json({ error: "Facility not found" }, { status: 404 });
    }
    if (facility.approvalStatus !== "approved") {
      return NextResponse.json(
        { error: "Facility is not yet approved by platform administrator" },
        { status: 403 }
      );
    }

    const restricted = isDuringRestrictedOrBlocked(facility, bookingDate, startHour, durationHours);
    if (restricted.blocked) {
      return NextResponse.json({ error: restricted.reason }, { status: 409 });
    }

    if (isSlotConflict(facilityId, bookingDate, startHour, durationHours)) {
      return NextResponse.json(
        { error: "Slot conflict: another active hold or confirmed booking already occupies this time." },
        { status: 409 }
      );
    }

    const split = computeBookingPrice(facility, bookingDate, durationHours);
    const id = `bkg_${crypto.randomBytes(5).toString("hex")}`;
    const paymentRef = `pay_sim_${crypto.randomBytes(5).toString("hex")}`;

    const booking: BookingRecord = {
      id,
      facilityId,
      customerId,
      bookingDate,
      startHour,
      durationHours,
      grossAmountPaise: split.grossAmountPaise,
      commissionPaise: split.commissionPaise,
      ownerSharePaise: split.ownerSharePaise,
      isGroupBooking: Boolean(isGroupBooking),
      groupSize: isGroupBooking ? Math.max(2, groupSize) : 1,
      inviteCode: isGroupBooking ? `OG-${crypto.randomBytes(3).toString("hex").toUpperCase()}` : undefined,
      participants: [],
      paymentIdempotencyKey: idempotencyKey,
      paymentMode: "simulated",
      paymentVerified: true,
      holdExpiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      status: facility.manualApprovalRequired ? "Pending payment" : "Confirmed",
      createdAt: new Date().toISOString(),
    };

    state.bookings.set(booking.id, booking);
    state.processedPaymentKeys.add(idempotencyKey);

    return NextResponse.json({
      ok: true,
      booking,
      commissionBreakdown: split,
      testPaymentVerifyPreview: {
        bookingId: booking.id,
        paymentRef,
        signature: signBookingPayment(booking.id, paymentRef),
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid booking request" }, { status: 400 });
  }
}
