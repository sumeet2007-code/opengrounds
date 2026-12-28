import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerGroundsState } from "@/lib/server-bookings";
import type { ReviewRecord } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      bookingId,
      authorId,
      authorName,
      overallRating,
      facilityQuality,
      cleanliness,
      safety,
      management,
      writtenReview,
    } = body ?? {};

    if (!bookingId || !authorId || !writtenReview) {
      return NextResponse.json({ error: "Missing required review fields" }, { status: 400 });
    }

    const state = getServerGroundsState();
    const booking = state.bookings.get(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (booking.status !== "completed") {
      return NextResponse.json(
        { error: "Forbidden: reviews require a completed booking." },
        { status: 403 }
      );
    }
    const alreadyReviewed = Array.from(state.reviews.values()).some((r) => r.bookingId === bookingId);
    if (alreadyReviewed) {
      return NextResponse.json({ error: "Review already submitted" }, { status: 409 });
    }

    const review: ReviewRecord = {
      id: `rev_${crypto.randomBytes(5).toString("hex")}`,
      bookingId,
      facilityId: booking.facilityId,
      authorId,
      authorName: authorName || "Verified Player",
      overallRating: Number(overallRating) || 5,
      facilityQuality: Number(facilityQuality) || 5,
      cleanliness: Number(cleanliness) || 5,
      safety: Number(safety) || 5,
      management: Number(management) || 5,
      writtenReview: String(writtenReview).trim(),
      isModerated: false,
      createdAt: new Date().toISOString(),
    };

    state.reviews.set(review.id, review);
    return NextResponse.json({ ok: true, review });
  } catch {
    return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
  }
}
