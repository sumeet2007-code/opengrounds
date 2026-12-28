"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useOpenGrounds } from "@/lib/store";
import { AhmedabadMap } from "@/components/AhmedabadMap";
import { formatHourSlot, formatPaiseINR } from "@/lib/money";
import { todayPlusDays } from "@/data/seedData";
import { ShieldCheck, Lock, Users, Star, AlertCircle, Navigation } from "lucide-react";

export default function FacilityDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state, createBooking } = useOpenGrounds();

  const facility =
    state.facilities.find((f) => f.id === params.id) || state.facilities[0];
  const institution = state.institutions.find((i) => i.id === facility.institutionId);
  const reviews = state.reviews.filter((r) => r.facilityId === facility.id);

  const [bookingDate, setBookingDate] = useState(todayPlusDays(2));
  const [selectedHour, setSelectedHour] = useState<number>(18);
  const [durationHours, setDurationHours] = useState<number>(1);
  const [isGroup, setIsGroup] = useState(false);
  const [maxPlayers, setMaxPlayers] = useState(String(Math.min(15, facility.capacity)));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hours: number[] = [];
  for (let h = facility.openHour; h < facility.closeHour; h++) {
    hours.push(h);
  }

  function slotState(h: number): "restricted" | "booked" | "available" {
    if (h >= facility.restrictedStartHour && h < facility.restrictedEndHour) {
      return "restricted";
    }
    const taken = state.bookings.some(
      (b) =>
        b.facilityId === facility.id &&
        b.bookingDate === bookingDate &&
        b.status !== "cancelled" &&
        b.status !== "refunded" &&
        b.status !== "rejected" &&
        b.status !== "expired" &&
        h >= b.startHour &&
        h < b.startHour + b.durationHours
    );
    return taken ? "booked" : "available";
  }

  const day = new Date(bookingDate).getDay();
  const unitPaise = day === 0 || day === 6 ? facility.weekendPricePaise : facility.hourlyPricePaise;
  const totalPaise = unitPaise * durationHours;

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await createBooking({
      facilityId: facility.id,
      bookingDate,
      startHour: selectedHour,
      durationHours,
      isGroupBooking: isGroup,
      maxPlayers: Number(maxPlayers) || 10,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Unable to confirm slot");
      return;
    }
    router.push(isGroup ? "/player/groups" : "/player/bookings");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 px-3 py-1 text-[11px] font-semibold uppercase text-[#A3E635]">
            DEMO LISTING · {facility.sport} · {facility.facilityType}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#A3E635]">
            <ShieldCheck className="h-4 w-4" />
            {institution?.name} ({institution?.verificationStatus})
          </span>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-white">{facility.name}</h1>
            <p className="text-sm text-slate-300 mt-1">
              {facility.address} ({facility.latitude.toFixed(4)}, {facility.longitude.toFixed(4)})
            </p>
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C2D4F] bg-[#071021] px-4 py-2 text-xs font-semibold text-white"
          >
            <Navigation className="h-3.5 w-3.5 text-[#84CC16]" /> Google Maps Directions
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
          <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3">
            <p className="text-slate-400">Hourly Rate</p>
            <p className="mt-1 text-base font-bold text-white">{formatPaiseINR(facility.hourlyPricePaise)}</p>
          </div>
          <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3">
            <p className="text-slate-400">Surface & Class</p>
            <p className="mt-1 font-semibold text-white">{facility.surfaceType} ({facility.indoorOutdoor})</p>
          </div>
          <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3">
            <p className="text-slate-400">Capacity</p>
            <p className="mt-1 font-semibold text-white">{facility.capacity} players</p>
          </div>
          <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-3">
            <p className="text-slate-400">Restricted School Hours</p>
            <p className="mt-1 font-semibold text-amber-300">
              {facility.restrictedStartHour}:00–{facility.restrictedEndHour}:00
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">Availability Calendar & Slots</h2>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => {
                  setBookingDate(e.target.value);
                  setError("");
                }}
                className="rounded-xl border border-[#1C2D4F] bg-[#071021] px-3 py-1.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {hours.map((h) => {
                const st = slotState(h);
                const selected = selectedHour === h;
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={st !== "available"}
                    onClick={() => {
                      setSelectedHour(h);
                      setError("");
                    }}
                    className={`rounded-xl border px-2.5 py-2 text-center font-medium transition ${
                      selected
                        ? "border-[#84CC16] bg-[#84CC16] text-[#071021] font-semibold"
                        : st === "available"
                          ? "border-[#1C2D4F] bg-[#071021] text-white hover:border-[#84CC16]/60"
                          : "border-[#1C2D4F] bg-[#071021]/40 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <div>{formatHourSlot(h)}</div>
                    <div className="text-[10px] uppercase">
                      {st === "restricted" ? "School Hours" : st === "booked" ? "Booked" : "Open"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <AhmedabadMap
            facilities={[facility]}
            focusLat={facility.latitude}
            focusLng={facility.longitude}
            focusZoom={14}
            heightClass="h-64"
          />

          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-white">Rules, Safety & Cancellation Policy</h2>
            <p className="text-slate-300">{facility.rules}</p>
            <p className="text-slate-400">Safety: {facility.safetyInfo}</p>
            <p className="text-slate-400">Visitor Entry: {institution?.visitorRules}</p>
            <p className="text-slate-400">Cancellation: {facility.cancellationPolicy}</p>
          </div>

          <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              Verified Reviews from Completed Bookings ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400">
                No completed-booking reviews yet.
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-4 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-white">{r.authorName}</strong>
                    <span className="inline-flex items-center gap-1 text-[#84CC16]">
                      <Star className="h-3.5 w-3.5 fill-current" /> {r.overallRating}/5
                    </span>
                  </div>
                  <p className="text-slate-300">{r.writtenReview}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleConfirm} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4 sticky top-24">
            <h2 className="text-base font-semibold text-white">Reserve Time Slot (Razorpay Test Mode)</h2>

            <div className="text-xs space-y-2 rounded-xl border border-[#1C2D4F] bg-[#071021] p-4">
              <div className="flex justify-between"><span className="text-slate-400">Date</span><strong className="text-white">{bookingDate}</strong></div>
              <div className="flex justify-between"><span className="text-slate-400">Time Slot</span><strong className="text-[#84CC16]">{formatHourSlot(selectedHour)}</strong></div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Duration</span>
                <select value={durationHours} onChange={(e) => setDurationHours(Number(e.target.value))} className="rounded-lg border border-[#1C2D4F] bg-[#0D1A33] px-2 py-1 text-white">
                  <option value={1}>1 Hour</option>
                  <option value={2}>2 Hours</option>
                </select>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#1C2D4F]">
                <span className="text-slate-300">Organiser Reservation Total</span>
                <strong className="text-lg text-white tabular-nums">{formatPaiseINR(totalPaise)}</strong>
              </div>
            </div>

            <div className="rounded-xl border border-[#1C2D4F] bg-[#071021] p-4 space-y-3 text-xs">
              <label className="flex items-center gap-2 font-semibold text-white">
                <input type="checkbox" checked={isGroup} onChange={(e) => setIsGroup(e.target.checked)} />
                <Users className="h-4 w-4 text-[#84CC16]" /> Organise Group Game
              </label>
              {isGroup && (
                <div className="space-y-1.5">
                  <label className="block text-slate-400">Max Players (Facility Cap: {facility.capacity})</label>
                  <input type="number" min={2} max={facility.capacity} value={maxPlayers} onChange={(e) => setMaxPlayers(e.target.value)} className="w-full rounded-lg border border-[#1C2D4F] bg-[#0D1A33] px-3 py-1.5 text-white" />
                  <p className="text-slate-400 text-[11px]">
                    MVP Policy: Organiser pays for the reservation upfront and invites players via shareable link without P2P payment splitting.
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !facility.bookingEnabled}
              className="w-full rounded-xl bg-[#84CC16] py-3 text-sm font-semibold text-[#071021] hover:bg-[#A3E635] disabled:opacity-50"
            >
              {!facility.bookingEnabled
                ? "Awaiting Admin Verification"
                : submitting
                  ? "Verifying Hold & Slot..."
                  : "Confirm Booking (Test Mode)"}
            </button>

            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#84CC16]" />
              Server-verified Razorpay Test Mode; no real funds are moved.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
