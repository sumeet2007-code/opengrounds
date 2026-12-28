"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEMO_USERS,
  SEED_AUDIT_LOGS,
  SEED_BOOKINGS,
  SEED_DISPUTES,
  SEED_FACILITIES,
  SEED_INSTITUTIONS,
  SEED_NOTIFICATIONS,
  SEED_REVIEWS,
} from "@/data/seedData";
import { computeCommissionSplit, computePerPersonPaise } from "@/lib/money";
import type {
  AuditLog,
  BookingRecord,
  BookingStatus,
  DisputeRecord,
  Facility,
  Institution,
  NotificationItem,
  ReviewRecord,
  SportCategory,
  UserProfile,
  UserRole,
} from "@/types";

const STORAGE_KEY = "opengrounds_demo_v1";

let seq = 800;
function uid(prefix: string): string {
  seq += 1;
  return `${prefix}_${seq}_${Math.floor(Math.random() * 900 + 100)}`;
}

export interface ToastNotice {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

export interface OpenGroundsState {
  currentUserId: string;
  users: UserProfile[];
  institutions: Institution[];
  facilities: Facility[];
  bookings: BookingRecord[];
  reviews: ReviewRecord[];
  disputes: DisputeRecord[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  savedFacilityIds: string[];
}

function createInitialState(): OpenGroundsState {
  return {
    currentUserId: "usr_player_1",
    users: DEMO_USERS,
    institutions: SEED_INSTITUTIONS,
    facilities: SEED_FACILITIES,
    bookings: SEED_BOOKINGS,
    reviews: SEED_REVIEWS,
    disputes: SEED_DISPUTES,
    notifications: SEED_NOTIFICATIONS,
    auditLogs: SEED_AUDIT_LOGS,
    savedFacilityIds: ["fac_fb_1", "fac_bb_1"],
  };
}

interface OpenGroundsContextValue {
  state: OpenGroundsState;
  currentUser: UserProfile;
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  toast: (type: ToastNotice["type"], message: string) => void;
  switchRole: (role: UserRole) => void;
  loginDemo: (email: string) => { ok: boolean; error?: string };
  registerDemo: (input: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    preferredSports: SportCategory[];
    role: Exclude<UserRole, "admin">;
  }) => { ok: boolean; error?: string };
  updateProfile: (updates: Partial<Pick<UserProfile, "fullName" | "phone" | "city">>) => void;
  toggleSaveFacility: (facilityId: string) => void;
  createBooking: (input: {
    facilityId: string;
    bookingDate: string;
    startHour: number;
    durationHours: number;
    isGroupBooking?: boolean;
    groupSize?: number;
  }) => Promise<{ ok: boolean; error?: string; booking?: BookingRecord }>;
  cancelBooking: (bookingId: string) => void;
  updateBookingStatusByOwner: (bookingId: string, status: BookingStatus) => void;
  joinGroupBooking: (inviteCode: string, participantName: string, email: string) => { ok: boolean; error?: string };
  verifyGroupParticipantPaid: (bookingId: string, participantId: string) => void;
  submitReview: (input: {
    bookingId: string;
    facilityId: string;
    overallRating: number;
    cleanliness: number;
    surfaceQuality: number;
    amenitiesRating: number;
    staffExperience: number;
    feedback: string;
  }) => { ok: boolean; error?: string };
  addFacilityByOwner: (input: {
    name: string;
    sport: SportCategory;
    facilityType: string;
    indoorOutdoor: "Indoor" | "Outdoor";
    surfaceType: string;
    capacity: number;
    hourlyPricePaise: number;
    locality: string;
    restrictedStartHour: number;
    restrictedEndHour: number;
  }) => void;
  toggleBlockDateByOwner: (facilityId: string, dateStr: string) => void;
  verifyInstitutionByAdmin: (institutionId: string, decision: "verified" | "rejected") => void;
  setFacilityCommissionByAdmin: (facilityId: string, ratePercent: number) => void;
  resolveDisputeByAdmin: (disputeId: string) => void;
  markNotificationRead: (id: string) => void;
  resetDemo: () => void;
}

const OpenGroundsContext = createContext<OpenGroundsContextValue | null>(null);

export function OpenGroundsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<OpenGroundsState>(() => createInitialState());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OpenGroundsState;
        if (parsed && Array.isArray(parsed.facilities) && Array.isArray(parsed.bookings)) {
          queueMicrotask(() => setState(parsed));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) || state.users[0];

  function dismissToast(id: string) {
    setToasts((p) => p.filter((t) => t.id !== id));
  }

  function toast(type: ToastNotice["type"], message: string) {
    const id = uid("tst");
    setToasts((p) => [...p, { id, type, message }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4200);
  }

  function makeAudit(action: string, entityType: string, entityId: string, details: string): AuditLog {
    return {
      id: uid("aud"),
      actorRole: currentUser.role,
      action,
      entityType,
      entityId,
      details,
      createdAt: new Date().toISOString(),
    };
  }

  function switchRole(role: UserRole) {
    const target = state.users.find((u) => u.role === role);
    if (!target) return;
    setState((p) => ({ ...p, currentUserId: target.id }));
    toast("info", `Switched to ${target.fullName}`);
  }

  function loginDemo(email: string) {
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) return { ok: false, error: "No account found for that email." };
    setState((p) => ({ ...p, currentUserId: found.id }));
    toast("success", `Signed in as ${found.fullName}`);
    return { ok: true };
  }

  function registerDemo(input: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    preferredSports: SportCategory[];
    role: Exclude<UserRole, "admin">;
  }) {
    if (state.users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
      return { ok: false, error: "Email is already registered." };
    }
    const newUser: UserProfile = {
      id: uid("usr"),
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone || "+91 98250 00000",
      city: input.city || "Ahmedabad",
      preferredSports: input.preferredSports,
      role: input.role,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    setState((p) => ({
      ...p,
      currentUserId: newUser.id,
      users: [...p.users, newUser],
      auditLogs: [makeAudit("USER_REGISTERED", "profile", newUser.id, `Registered ${newUser.role}`), ...p.auditLogs],
    }));
    toast("success", `Welcome to OpenGrounds, ${newUser.fullName}`);
    return { ok: true };
  }

  function updateProfile(updates: Partial<Pick<UserProfile, "fullName" | "phone" | "city">>) {
    setState((p) => ({
      ...p,
      users: p.users.map((u) => (u.id === p.currentUserId ? { ...u, ...updates } : u)),
    }));
    toast("success", "Profile updated");
  }

  function toggleSaveFacility(facilityId: string) {
    setState((p) => {
      const exists = p.savedFacilityIds.includes(facilityId);
      return {
        ...p,
        savedFacilityIds: exists
          ? p.savedFacilityIds.filter((x) => x !== facilityId)
          : [...p.savedFacilityIds, facilityId],
      };
    });
  }

  async function createBooking(input: {
    facilityId: string;
    bookingDate: string;
    startHour: number;
    durationHours: number;
    isGroupBooking?: boolean;
    groupSize?: number;
  }) {
    const facility = state.facilities.find((f) => f.id === input.facilityId);
    if (!facility) return { ok: false, error: "Facility not found." };
    if (facility.approvalStatus !== "approved") {
      return { ok: false, error: "Facility is pending admin approval and cannot accept bookings yet." };
    }
    if (facility.blockedDates.includes(input.bookingDate)) {
      return { ok: false, error: "Selected date is blocked for maintenance or institutional holiday." };
    }

    const endHour = input.startHour + input.durationHours;
    if (input.startHour < facility.openHour || endHour > facility.closeHour) {
      return { ok: false, error: "Selected hours are outside operating hours." };
    }
    if (input.startHour < facility.restrictedEndHour && endHour > facility.restrictedStartHour) {
      return {
        ok: false,
        error: `Blocked: restricted school hours (${facility.restrictedStartHour}:00–${facility.restrictedEndHour}:00).`,
      };
    }

    const conflict = state.bookings.some(
      (b) =>
        b.facilityId === input.facilityId &&
        b.bookingDate === input.bookingDate &&
        b.status !== "Cancelled" &&
        b.status !== "Refunded" &&
        input.startHour < b.startHour + b.durationHours &&
        endHour > b.startHour
    );
    if (conflict) {
      return { ok: false, error: "Slot already booked or held — overlapping bookings are blocked." };
    }

    const idemKey = uid("idem_pay");
    const day = new Date(input.bookingDate).getDay();
    const hourly = day === 0 || day === 6 ? facility.weekendPricePaise : facility.hourlyPricePaise;
    const gross = hourly * input.durationHours;
    const split = computeCommissionSplit(gross, facility.commissionRatePercent);
    const groupSize = input.isGroupBooking ? Math.max(2, input.groupSize || 10) : 1;
    const inviteCode = input.isGroupBooking ? `OG-${Math.random().toString(36).slice(2, 8).toUpperCase()}` : undefined;

    try {
      const apiRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId: input.facilityId,
          customerId: currentUser.id,
          bookingDate: input.bookingDate,
          startHour: input.startHour,
          durationHours: input.durationHours,
          isGroupBooking: Boolean(input.isGroupBooking),
          groupSize,
          idempotencyKey: idemKey,
        }),
      });
      if (apiRes.status === 409) {
        const err = await apiRes.json();
        return { ok: false, error: err.error || "Slot conflict detected by server." };
      }
    } catch {
      // client store remains consistent
    }

    const perPerson = computePerPersonPaise(split.grossAmountPaise, groupSize);
    const booking: BookingRecord = {
      id: uid("bkg"),
      facilityId: input.facilityId,
      customerId: currentUser.id,
      bookingDate: input.bookingDate,
      startHour: input.startHour,
      durationHours: input.durationHours,
      grossAmountPaise: split.grossAmountPaise,
      commissionPaise: split.commissionPaise,
      ownerSharePaise: split.ownerSharePaise,
      isGroupBooking: Boolean(input.isGroupBooking),
      groupSize,
      inviteCode,
      participants: input.isGroupBooking
        ? [
            {
              id: uid("part"),
              name: currentUser.fullName,
              email: currentUser.email,
              rsvpStatus: "joined",
              sharePaise: perPerson,
              paymentVerified: true,
            },
          ]
        : [],
      paymentIdempotencyKey: idemKey,
      paymentMode: "simulated",
      paymentVerified: true,
      status: facility.manualApprovalRequired ? "Pending payment" : "Confirmed",
      createdAt: new Date().toISOString(),
    };

    setState((p) => ({
      ...p,
      bookings: [booking, ...p.bookings],
      notifications: [
        {
          id: uid("ntf"),
          userId: currentUser.id,
          title: `Booking ${booking.status}: ${facility.name}`,
          message: `Slot ${booking.bookingDate} at ${booking.startHour}:00 confirmed (Simulated Payment).`,
          category: "Booking",
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...p.notifications,
      ],
      auditLogs: [
        makeAudit("BOOKING_CREATED", "booking", booking.id, `Booked ${facility.name} on ${booking.bookingDate}`),
        ...p.auditLogs,
      ],
    }));

    toast("success", `Booking confirmed (${facility.name})!`);
    return { ok: true, booking };
  }

  function cancelBooking(bookingId: string) {
    setState((p) => ({
      ...p,
      bookings: p.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: "Refunded" } : b
      ),
      notifications: [
        {
          id: uid("ntf"),
          userId: currentUser.id,
          title: "Booking Cancelled & Demo Refund Recorded",
          message: `Booking ${bookingId} cancelled according to facility policy (simulated refund).`,
          category: "Refund",
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...p.notifications,
      ],
    }));
    toast("info", "Booking cancelled and simulated refund recorded");
  }

  function updateBookingStatusByOwner(bookingId: string, status: BookingStatus) {
    setState((p) => ({
      ...p,
      bookings: p.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      auditLogs: [makeAudit("OWNER_BOOKING_STATUS", "booking", bookingId, `Owner set status to ${status}`), ...p.auditLogs],
    }));
    toast("success", `Booking updated to ${status}`);
  }

  function joinGroupBooking(inviteCode: string, participantName: string, email: string) {
    const target = state.bookings.find(
      (b) => b.inviteCode?.toUpperCase() === inviteCode.trim().toUpperCase()
    );
    if (!target) return { ok: false, error: "Invalid or unknown group invite code." };
    const share = computePerPersonPaise(target.grossAmountPaise, target.groupSize);

    setState((p) => ({
      ...p,
      bookings: p.bookings.map((b) =>
        b.id === target.id
          ? {
              ...b,
              participants: [
                ...b.participants,
                {
                  id: uid("part"),
                  name: participantName.trim(),
                  email: email.trim().toLowerCase(),
                  rsvpStatus: "joined",
                  sharePaise: share,
                  paymentVerified: false,
                },
              ],
            }
          : b
      ),
    }));
    toast("success", `Joined group booking (${target.inviteCode})`);
    return { ok: true };
  }

  function verifyGroupParticipantPaid(bookingId: string, participantId: string) {
    setState((p) => ({
      ...p,
      bookings: p.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              participants: b.participants.map((pt) =>
                pt.id === participantId ? { ...pt, paymentVerified: !pt.paymentVerified } : pt
              ),
            }
          : b
      ),
    }));
    toast("success", "Updated participant contribution status");
  }

  function submitReview(input: {
    bookingId: string;
    facilityId: string;
    overallRating: number;
    cleanliness: number;
    surfaceQuality: number;
    amenitiesRating: number;
    staffExperience: number;
    feedback: string;
  }) {
    const b = state.bookings.find((x) => x.id === input.bookingId);
    if (!b || b.status !== "Completed") {
      return { ok: false, error: "Only players with a Completed booking can submit a verified review." };
    }
    if (state.reviews.some((r) => r.bookingId === input.bookingId)) {
      return { ok: false, error: "A review has already been submitted for this booking." };
    }
    const review: ReviewRecord = {
      id: uid("rev"),
      authorId: currentUser.id,
      authorName: `${currentUser.fullName} (Verified Completed Booking)`,
      createdAt: new Date().toISOString(),
      ...input,
    };
    setState((p) => ({ ...p, reviews: [review, ...p.reviews] }));
    toast("success", "Verified facility review published");
    return { ok: true };
  }

  function addFacilityByOwner(input: {
    name: string;
    sport: SportCategory;
    facilityType: string;
    indoorOutdoor: "Indoor" | "Outdoor";
    surfaceType: string;
    capacity: number;
    hourlyPricePaise: number;
    locality: string;
    restrictedStartHour: number;
    restrictedEndHour: number;
  }) {
    const fac: Facility = {
      id: uid("fac"),
      institutionId: state.institutions[0].id,
      name: `${input.name.trim()} (Demo)`,
      sport: input.sport,
      facilityType: input.facilityType,
      indoorOutdoor: input.indoorOutdoor,
      surfaceType: input.surfaceType,
      capacity: input.capacity,
      hourlyPricePaise: input.hourlyPricePaise,
      weekendPricePaise: Math.round(input.hourlyPricePaise * 1.15),
      commissionRatePercent: 20,
      locality: input.locality,
      city: "Ahmedabad",
      address: `${input.locality}, Ahmedabad (Demo)`,
      distanceKm: 3.5,
      mapX: 52,
      mapY: 50,
      amenities: ["Drinking Water", "Washrooms", "Parking"],
      rules: `School supervised hours restricted ${input.restrictedStartHour}:00–${input.restrictedEndHour}:00.`,
      cancellationPolicy: "Full demo refund >= 24h before slot.",
      openHour: 6,
      closeHour: 22,
      restrictedStartHour: input.restrictedStartHour,
      restrictedEndHour: input.restrictedEndHour,
      slotDurationMinutes: 60,
      blockedDates: [],
      manualApprovalRequired: false,
      approvalStatus: "pending",
      isDemo: true,
    };
    setState((p) => ({
      ...p,
      facilities: [...p.facilities, fac],
      auditLogs: [makeAudit("FACILITY_SUBMITTED", "facility", fac.id, `Owner submitted ${fac.name}`), ...p.auditLogs],
    }));
    toast("success", "Facility submitted for admin approval");
  }

  function toggleBlockDateByOwner(facilityId: string, dateStr: string) {
    setState((p) => ({
      ...p,
      facilities: p.facilities.map((f) => {
        if (f.id !== facilityId) return f;
        const exists = f.blockedDates.includes(dateStr);
        return {
          ...f,
          blockedDates: exists
            ? f.blockedDates.filter((d) => d !== dateStr)
            : [...f.blockedDates, dateStr],
        };
      }),
    }));
    toast("info", `Updated blocked dates for ${dateStr}`);
  }

  function verifyInstitutionByAdmin(institutionId: string, decision: "verified" | "rejected") {
    if (currentUser.role !== "admin") {
      toast("error", "Only administrators can verify institutions.");
      return;
    }
    setState((p) => ({
      ...p,
      institutions: p.institutions.map((i) =>
        i.id === institutionId ? { ...i, verificationStatus: decision } : i
      ),
      facilities: p.facilities.map((f) =>
        f.institutionId === institutionId
          ? { ...f, approvalStatus: decision === "verified" ? "approved" : "rejected" }
          : f
      ),
      auditLogs: [makeAudit("ADMIN_INSTITUTION_VERIFY", "institution", institutionId, `Decision: ${decision}`), ...p.auditLogs],
    }));
    toast("success", `Institution verification marked ${decision}`);
  }

  function setFacilityCommissionByAdmin(facilityId: string, ratePercent: number) {
    if (currentUser.role !== "admin") {
      toast("error", "Only administrators can configure commission rates.");
      return;
    }
    setState((p) => ({
      ...p,
      facilities: p.facilities.map((f) =>
        f.id === facilityId ? { ...f, commissionRatePercent: ratePercent } : f
      ),
      auditLogs: [makeAudit("COMMISSION_UPDATED", "facility", facilityId, `Rate set to ${ratePercent}%`), ...p.auditLogs],
    }));
    toast("success", `Updated facility commission rate to ${ratePercent}%`);
  }

  function resolveDisputeByAdmin(disputeId: string) {
    if (currentUser.role !== "admin") return;
    setState((p) => ({
      ...p,
      disputes: p.disputes.map((d) => (d.id === disputeId ? { ...d, status: "resolved" } : d)),
      auditLogs: [makeAudit("DISPUTE_RESOLVED", "dispute", disputeId, "Admin marked dispute resolved"), ...p.auditLogs],
    }));
    toast("success", "Dispute marked resolved");
  }

  function markNotificationRead(id: string) {
    setState((p) => ({
      ...p,
      notifications: p.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }

  function resetDemo() {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    toast("info", "Reset OpenGrounds Ahmedabad demo data");
  }

  return (
    <OpenGroundsContext.Provider
      value={{
        state,
        currentUser,
        toasts,
        dismissToast,
        toast,
        switchRole,
        loginDemo,
        registerDemo,
        updateProfile,
        toggleSaveFacility,
        createBooking,
        cancelBooking,
        updateBookingStatusByOwner,
        joinGroupBooking,
        verifyGroupParticipantPaid,
        submitReview,
        addFacilityByOwner,
        toggleBlockDateByOwner,
        verifyInstitutionByAdmin,
        setFacilityCommissionByAdmin,
        resolveDisputeByAdmin,
        markNotificationRead,
        resetDemo,
      }}
    >
      {children}
    </OpenGroundsContext.Provider>
  );
}

export function useOpenGrounds() {
  const ctx = useContext(OpenGroundsContext);
  if (!ctx) throw new Error("useOpenGrounds must be used inside OpenGroundsProvider");
  return ctx;
}
