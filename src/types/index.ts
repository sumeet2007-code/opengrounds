export type UserRole = "player" | "organiser" | "owner" | "admin";

export type SportCategory =
  | "Football"
  | "Cricket"
  | "Basketball"
  | "Volleyball"
  | "Badminton"
  | "Tennis"
  | "Table tennis"
  | "Futsal"
  | "Pickleball"
  | "Box cricket"
  | "Athletics";

export type FacilityType =
  | "Full football ground"
  | "Mini football ground"
  | "Cricket ground"
  | "Cricket practice nets"
  | "Basketball court"
  | "Volleyball court"
  | "Badminton court"
  | "Tennis court"
  | "Indoor sports hall"
  | "Multi-purpose ground"
  | "Turf ground";

export type BookingStatus =
  | "pending"
  | "held"
  | "awaiting_payment"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "expired"
  | "completed"
  | "refunded";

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
  institutionType: "School" | "College" | "University" | "Sports Complex";
  address: string;
  locality: string;
  city: string;
  postalCode: string;
  country: "India";
  latitude: number;
  longitude: number;
  visitorRules: string;
  supervisedAccessRequired: boolean;
  restrictedCampusZones: string;
  ageRestrictionNote: string;
  authorisationDocName: string;
  authorisationStoragePath: string;
  verificationStatus: "unverified" | "pending" | "verified" | "rejected";
  isDemo: boolean;
}

export interface Facility {
  id: string;
  institutionId: string;
  name: string;
  sport: SportCategory;
  facilityType: FacilityType;
  indoorOutdoor: "Indoor" | "Outdoor";
  surfaceType: string;
  dimensionsKnown?: string;
  capacity: number;
  hourlyPricePaise: number;
  weekendPricePaise: number;
  commissionRatePercent: number;
  locality: string;
  city: string;
  postalCode: string;
  country: "India";
  address: string;
  latitude: number;
  longitude: number;
  googlePlaceId?: string;
  lightingAvailable: boolean;
  changingRooms: boolean;
  washrooms: boolean;
  drinkingWater: boolean;
  parking: boolean;
  equipmentAvailable: boolean;
  amenities: string[];
  rules: string;
  safetyInfo: string;
  cancellationPolicy: string;
  openHour: number;
  closeHour: number;
  restrictedStartHour: number;
  restrictedEndHour: number;
  slotDurationMinutes: 60;
  blockedDates: string[];
  manualApprovalRequired: boolean;
  verificationStatus: "unverified" | "pending" | "verified" | "rejected";
  bookingEnabled: boolean;
  isDemo: boolean;
}

export interface VenueResearchLead {
  id: string;
  venueName: string;
  locality: string;
  address: string;
  latitude: number;
  longitude: number;
  website: string;
  contactDetails: string;
  managementType: "government" | "institution" | "private";
  facilityCategories: string[];
  publicBookingPermitted: string;
  restrictedOutsideVisitors: boolean;
  sourceUrl: string;
  researchDate: string;
  permissionStatus: "not_contacted" | "outreach_sent" | "restricted_no_public" | "docs_requested";
  verificationStatus: "unverified" | "pending" | "verified" | "rejected";
  bookingEnabled: boolean;
  internalNotes: string;
}

export interface BookingParticipant {
  id: string;
  name: string;
  email: string;
  rsvpStatus: "invited" | "accepted" | "confirmed" | "declined";
}

export interface BookingRecord {
  id: string;
  facilityId: string;
  customerId: string;
  bookingDate: string;
  startHour: number;
  durationHours: number;
  grossAmountPaise: number;
  commissionPaise: number;
  ownerSharePaise: number;
  isGroupBooking: boolean;
  maxPlayers: number;
  inviteCode?: string;
  participants: BookingParticipant[];
  paymentIdempotencyKey: string;
  paymentProvider: "razorpay_test" | "dev_bypass";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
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
  facilityQuality: number;
  cleanliness: number;
  safety: number;
  management: number;
  writtenReview: string;
  isModerated: boolean;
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
