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
      cleanliness,
      surfaceQuality,
      amenitiesRating,
      staffExperience,
      feedback,
    } = body ?? {};

    if (!bookingId || !authorId || !feedback) {
      return NextResponse.json({ error: "Missing required review fields" }, { status: 400 });
    }

    const state = getServerGroundsState();
    const booking = state.bookings.get(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (booking.status !== "Completed") {
      return NextResponse.json(
        { error: "Forbidden: reviews can only be submitted after a Completed booking." },
        { status: 403 }
      );
    }
    const alreadyReviewed = Array.from(state.reviews.values()).some(
      (r) => r.bookingId === bookingId
    );
    if (alreadyReviewed) {
      return NextResponse.json(
        { error: "Review already exists for this booking." },
        { status: 409 }
      );
    }

    const review: ReviewRecord = {
      id: `rev_${crypto.randomBytes(5).toString("hex")}`,
      bookingId,
      facilityId: booking.facilityId,
      authorId,
      authorName: authorName || "Verified Player",
      overallRating: Number(overallRating) || 5,
      cleanliness: Number(cleanliness) || 5,
      surfaceQuality: Number(surfaceQuality) || 5,
      amenitiesRating: Number(amenitiesRating) || 5,
      staffExperience: Number(staffExperience) || 5,
      feedback: String(feedback).trim(),
      createdAt: new Date().toISOString(),
    };

    state.reviews.set(review.id, review);
    return NextResponse.json({ ok: true, review });
  } catch {
    return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
  }
}
