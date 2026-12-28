import crypto from "crypto";
import { computeCommissionSplit } from "@/lib/money";
import {
  SEED_BOOKINGS,
  SEED_FACILITIES,
  SEED_REVIEWS,
} from "@/data/seedData";
import type { BookingRecord, Facility, ReviewRecord } from "@/types";

export interface ServerGroundsState {
  facilities: Map<string, Facility>;
  bookings: Map<string, BookingRecord>;
  reviews: Map<string, ReviewRecord>;
  processedPaymentKeys: Set<string>;
  rateLimits: Map<string, number[]>;
}

const g = globalThis as unknown as { __openGroundsServerState?: ServerGroundsState };

function getRazorpaySecret(): string {
  return process.env.RAZORPAY_KEY_SECRET || "opengrounds_test_secret_not_for_prod";
}

function initState(): ServerGroundsState {
  return {
    facilities: new Map(SEED_FACILITIES.map((f) => [f.id, { ...f }])),
    bookings: new Map(SEED_BOOKINGS.map((b) => [b.id, { ...b }])),
    reviews: new Map(SEED_REVIEWS.map((r) => [r.id, { ...r }])),
    processedPaymentKeys: new Set(SEED_BOOKINGS.map((b) => b.paymentIdempotencyKey)),
    rateLimits: new Map(),
  };
}

export function getServerGroundsState(): ServerGroundsState {
  if (!g.__openGroundsServerState) {
    g.__openGroundsServerState = initState();
  }
  return g.__openGroundsServerState;
}

export function checkRateLimit(key: string, max = 45, windowMs = 60_000): boolean {
  const s = getServerGroundsState();
  const now = Date.now();
  const prev = (s.rateLimits.get(key) || []).filter((ts) => now - ts < windowMs);
  if (prev.length >= max) {
    s.rateLimits.set(key, prev);
    return false;
  }
  prev.push(now);
  s.rateLimits.set(key, prev);
  return true;
}

export function signBookingPayment(bookingId: string, paymentRef: string): string {
  return crypto
    .createHmac("sha256", getRazorpaySecret())
    .update(`${bookingId}|${paymentRef}`)
    .digest("hex");
}

export function isSlotConflict(
  facilityId: string,
  bookingDate: string,
  startHour: number,
  durationHours: number
): boolean {
  const s = getServerGroundsState();
  const now = Date.now();
  const reqEnd = startHour + durationHours;

  for (const b of s.bookings.values()) {
    if (b.facilityId !== facilityId || b.bookingDate !== bookingDate) continue;
    if (b.status === "Cancelled" || b.status === "Refunded") continue;
    if (
      b.status === "Pending payment" &&
      b.holdExpiresAt &&
      new Date(b.holdExpiresAt).getTime() < now
    ) {
      continue;
    }
    const bEnd = b.startHour + b.durationHours;
    if (startHour < bEnd && reqEnd > b.startHour) {
      return true;
    }
  }
  return false;
}

export function isDuringRestrictedOrBlocked(
  facility: Facility,
  bookingDate: string,
  startHour: number,
  durationHours: number
): { blocked: boolean; reason?: string } {
  if (facility.blockedDates.includes(bookingDate)) {
    return { blocked: true, reason: "Selected date is blocked for maintenance or institutional holiday." };
  }
  const endHour = startHour + durationHours;
  if (startHour < facility.openHour || endHour > facility.closeHour) {
    return { blocked: true, reason: "Selected time is outside facility operating hours." };
  }
  if (startHour < facility.restrictedEndHour && endHour > facility.restrictedStartHour) {
    return {
      blocked: true,
      reason: `Public bookings are not permitted during restricted school hours (${facility.restrictedStartHour}:00–${facility.restrictedEndHour}:00).`,
    };
  }
  return { blocked: false };
}

export function computeBookingPrice(
  facility: Facility,
  bookingDate: string,
  durationHours: number
) {
  const day = new Date(bookingDate).getDay();
  const isWeekend = day === 0 || day === 6;
  const hourlyPaise = isWeekend ? facility.weekendPricePaise : facility.hourlyPricePaise;
  const grossPaise = hourlyPaise * durationHours;
  return computeCommissionSplit(grossPaise, facility.commissionRatePercent);
}
