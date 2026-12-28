"use client";

import { useState } from "react";
import { PortalShell, PLAYER_NAV } from "@/components/PortalShell";
import { useOpenGrounds } from "@/lib/store";
import { formatHourSlot, formatPaiseINR } from "@/lib/money";

export default function PlayerBookingsPage() {
  const { state, cancelBooking, submitReview } = useOpenGrounds();
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);

  return (
    <PortalShell
      requiredRole="player"
      eyebrow="Player Portal"
      title="My Bookings & Verified Reviews"
      navItems={PLAYER_NAV}
    >
      <div className="space-y-4">
        {state.bookings.map((b) => {
          const fac = state.facilities.find((f) => f.id === b.facilityId);
          const reviewed = state.reviews.some((r) => r.bookingId === b.id);
          return (
            <div key={b.id} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-white">{fac?.name || b.facilityId}</h3>
                  <p className="text-slate-400">
                    {b.bookingDate} · {formatHourSlot(b.startHour)} ({b.durationHours}h) ·{" "}
                    <strong className="text-white">{formatPaiseINR(b.grossAmountPaise)}</strong>
                  </p>
                </div>
                <span className="rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 px-3 py-1 font-semibold text-[#A3E635]">
                  {b.status}
                </span>
              </div>

              {b.status === "Confirmed" && (
                <button
                  type="button"
                  onClick={() => cancelBooking(b.id)}
                  className="rounded-xl border border-red-500/40 px-3 py-1.5 text-red-300"
                >
                  Cancel According to Policy
                </button>
              )}

              {b.status === "Completed" && !reviewed && (
                <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-4 space-y-2">
                  <p className="font-semibold text-[#84CC16]">
                    Leave Verified Review (Allowed Only After Completed Booking)
                  </p>
                  <div className="flex gap-2">
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="rounded-lg border border-[#1C2D4F] bg-[#0D1A33] px-2 py-1 text-white"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Stars</option>
                      ))}
                    </select>
                    <input
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share cleanliness, surface, lighting & staff experience..."
                      className="flex-1 rounded-lg border border-[#1C2D4F] bg-[#0D1A33] px-3 py-1 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        submitReview({
                          bookingId: b.id,
                          facilityId: b.facilityId,
                          overallRating: rating,
                          cleanliness: rating,
                          surfaceQuality: rating,
                          amenitiesRating: rating,
                          staffExperience: rating,
                          feedback: reviewText,
                        });
                        setReviewText("");
                      }}
                      className="rounded-lg bg-[#84CC16] px-3 py-1 font-semibold text-[#071021]"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PortalShell>
  );
}
