export type UserRole = "player" | "organiser" | "owner" | "admin";

export type SportCategory =
  | "Football"
  | "Cricket"
  | "Basketball"
  | "Badminton"
  | "Volleyball"
  | "Tennis"
  | "Indoor Sports Hall"
  | "Multipurpose Ground"
  | "Swimming";

export type BookingStatus =
  | "Pending payment"
  | "Confirmed"
  | "Cancelled"
  | "Completed"
  | "Refund pending"
  | "Refunded"
  | "Disputed";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  preferredSports: SportCategory[];
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Institution {
  id: string;
  ownerUserId: string;
  name: string;
  institutionType: "School" | "College" | "University" | "Sports Trust";
  address: string;
  locality: string;
  city: string;
  visitorRules: string;
  supervisedAccessRequired: boolean;
  ageRestrictionNote: string;
  authorisationDocName: string;
  verificationStatus: "pending" | "verified" | "rejected";
  isDemo: boolean;
}

export interface Facility {
  id: string;
  institutionId: string;
  name: string;
  sport: SportCategory;
  facilityType: string;
  indoorOutdoor: "Indoor" | "Outdoor";
  surfaceType: string;
  capacity: number;
  hourlyPricePaise: number;
  weekendPricePaise: number;
  commissionRatePercent: number; // default 20%, configurable by admin
  locality: string;
  city: string;
  address: string;
  distanceKm: number;
  mapX: number; // 0..100 for demo map plot
  mapY: number; // 0..100 for demo map plot
  amenities: string[];
  rules: string;
  cancellationPolicy: string;
  openHour: number; // e.g., 6
  closeHour: number; // e.g., 22
  restrictedStartHour: number; // school hours e.g., 8
  restrictedEndHour: number; // school hours e.g., 15
  slotDurationMinutes: 60;
  blockedDates: string[];
  manualApprovalRequired: boolean;
  approvalStatus: "pending" | "approved" | "rejected";
  isDemo: boolean;
}

export interface BookingParticipant {
  id: string;
  name: string;
  email: string;
  rsvpStatus: "invited" | "joined" | "declined";
  sharePaise: number;
  paymentVerified: boolean;
}

export interface BookingRecord {
  id: string;
  facilityId: string;
  customerId: string;
  bookingDate: string; // YYYY-MM-DD
  startHour: number; // 0..23
  durationHours: number;
  grossAmountPaise: number;
  commissionPaise: number;
  ownerSharePaise: number;
  isGroupBooking: boolean;
  groupSize: number;
  inviteCode?: string;
  participants: BookingParticipant[];
  paymentIdempotencyKey: string;
  paymentMode: "simulated" | "razorpay_test";
  paymentVerified: boolean;
  holdExpiresAt?: string;
  status: BookingStatus;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  bookingId: string;
  facilityId: string;
  authorId: string;
  authorName: string;
  overallRating: number;
  cleanliness: number;
  surfaceQuality: number;
  amenitiesRating: number;
  staffExperience: number;
  feedback: string;
  createdAt: string;
}

export interface DisputeRecord {
  id: string;
  bookingId: string;
  raisedByName: string;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}
