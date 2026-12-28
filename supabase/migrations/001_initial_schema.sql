-- OpenGrounds Complete PostgreSQL Schema (27 Tables + Haversine + Hold/Booking Conflict Protection + RLS)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 1. profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  city TEXT NOT NULL DEFAULT 'Ahmedabad',
  preferred_sports TEXT[] NOT NULL DEFAULT '{}',
  avatar_url TEXT,
  role TEXT NOT NULL CHECK (role IN ('player', 'organiser', 'owner', 'admin')) DEFAULT 'player',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. institutions
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  institution_type TEXT NOT NULL,
  address TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Ahmedabad',
  postal_code TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  visitor_rules TEXT NOT NULL,
  supervised_access_required BOOLEAN NOT NULL DEFAULT TRUE,
  restricted_campus_zones TEXT,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')) DEFAULT 'pending',
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. institution_members
CREATE TABLE IF NOT EXISTS institution_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'staff',
  UNIQUE(institution_id, profile_id)
);

-- 4. institution_documents (Private Storage Only)
CREATE TABLE IF NOT EXISTS institution_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  document_type TEXT NOT NULL,
  is_private BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. sports
CREATE TABLE IF NOT EXISTS sports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL
);

-- 6. amenities
CREATE TABLE IF NOT EXISTS amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL
);

-- 7. facilities
CREATE TABLE IF NOT EXISTS facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sport TEXT NOT NULL,
  facility_type TEXT NOT NULL,
  indoor_outdoor TEXT NOT NULL CHECK (indoor_outdoor IN ('Indoor', 'Outdoor')),
  surface_type TEXT NOT NULL,
  dimensions_known TEXT,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  hourly_price_paise BIGINT NOT NULL CHECK (hourly_price_paise > 0),
  commission_rate_bps INTEGER NOT NULL DEFAULT 2000 CHECK (commission_rate_bps BETWEEN 0 AND 5000),
  address TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Ahmedabad',
  postal_code TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  google_place_id TEXT,
  lighting_available BOOLEAN NOT NULL DEFAULT FALSE,
  changing_rooms BOOLEAN NOT NULL DEFAULT FALSE,
  washrooms BOOLEAN NOT NULL DEFAULT FALSE,
  drinking_water BOOLEAN NOT NULL DEFAULT FALSE,
  parking BOOLEAN NOT NULL DEFAULT FALSE,
  equipment_available BOOLEAN NOT NULL DEFAULT FALSE,
  rules TEXT NOT NULL,
  safety_info TEXT NOT NULL,
  cancellation_policy TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')) DEFAULT 'pending',
  booking_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. facility_images
CREATE TABLE IF NOT EXISTS facility_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 9. facility_sports
CREATE TABLE IF NOT EXISTS facility_sports (
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  sport_id UUID NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  PRIMARY KEY (facility_id, sport_id)
);

-- 10. facility_amenities
CREATE TABLE IF NOT EXISTS facility_amenities (
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  amenity_id UUID NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  PRIMARY KEY (facility_id, amenity_id)
);

-- 11. operating_hours
CREATE TABLE IF NOT EXISTS operating_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  open_hour INTEGER NOT NULL CHECK (open_hour BETWEEN 0 AND 23),
  close_hour INTEGER NOT NULL CHECK (close_hour BETWEEN 1 AND 24),
  slot_duration_minutes INTEGER NOT NULL DEFAULT 60
);

-- 12. availability_rules
CREATE TABLE IF NOT EXISTS availability_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID UNIQUE NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  restricted_start_hour INTEGER NOT NULL CHECK (restricted_start_hour BETWEEN 0 AND 23),
  restricted_end_hour INTEGER NOT NULL CHECK (restricted_end_hour BETWEEN 0 AND 24),
  manual_approval_required BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by_institution_admin BOOLEAN NOT NULL DEFAULT TRUE
);

-- 13. blocked_dates
CREATE TABLE IF NOT EXISTS blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  blocked_date DATE NOT NULL,
  reason TEXT NOT NULL,
  UNIQUE(facility_id, blocked_date)
);

-- 14. pricing_rules
CREATE TABLE IF NOT EXISTS pricing_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  hourly_price_paise BIGINT NOT NULL CHECK (hourly_price_paise > 0),
  applies_weekend BOOLEAN NOT NULL DEFAULT FALSE
);

-- 15. bookings (Database-level double-booking protection)
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_hour INTEGER NOT NULL CHECK (start_hour BETWEEN 0 AND 23),
  duration_hours INTEGER NOT NULL DEFAULT 1 CHECK (duration_hours >= 1),
  slot_range INT4RANGE GENERATED ALWAYS AS (int4range(start_hour, start_hour + duration_hours)) STORED,
  gross_amount_paise BIGINT NOT NULL CHECK (gross_amount_paise > 0),
  commission_paise BIGINT NOT NULL DEFAULT 0,
  owner_share_paise BIGINT NOT NULL DEFAULT 0,
  is_group_booking BOOLEAN NOT NULL DEFAULT FALSE,
  max_players INTEGER NOT NULL DEFAULT 1,
  invite_code TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN (
    'pending', 'held', 'awaiting_payment', 'confirmed', 'rejected', 'cancelled', 'expired', 'completed', 'refunded'
  )) DEFAULT 'held',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_overlapping_active_bookings EXCLUDE USING gist (
    facility_id WITH =,
    booking_date WITH =,
    slot_range WITH &&
  ) WHERE (status IN ('pending', 'held', 'awaiting_payment', 'confirmed', 'completed'))
);

-- 16. booking_holds
CREATE TABLE IF NOT EXISTS booking_holds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  released_at TIMESTAMPTZ
);

-- 17. booking_participants
CREATE TABLE IF NOT EXISTS booking_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  participant_name TEXT NOT NULL,
  participant_email TEXT NOT NULL,
  rsvp_status TEXT NOT NULL CHECK (rsvp_status IN ('invited', 'accepted', 'confirmed', 'declined')) DEFAULT 'invited',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(booking_id, participant_email)
);

-- 18. group_invitations
CREATE TABLE IF NOT EXISTS group_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  invite_code TEXT UNIQUE NOT NULL,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. payments
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  idempotency_key TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL DEFAULT 'razorpay_test',
  provider_order_id TEXT,
  provider_payment_id TEXT,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  status TEXT NOT NULL CHECK (status IN ('initiated', 'verified_paid', 'failed')) DEFAULT 'initiated',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. refunds
CREATE TABLE IF NOT EXISTS refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed')) DEFAULT 'pending',
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. commissions
CREATE TABLE IF NOT EXISTS commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID UNIQUE NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  rate_bps INTEGER NOT NULL DEFAULT 2000 CHECK (rate_bps BETWEEN 0 AND 5000),
  agreement_notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. settlements
CREATE TABLE IF NOT EXISTS settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  gross_paise BIGINT NOT NULL,
  commission_paise BIGINT NOT NULL,
  owner_share_paise BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('test_recorded', 'disbursed')) DEFAULT 'test_recorded',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. reviews
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id),
  overall_rating INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  facility_quality INTEGER NOT NULL CHECK (facility_quality BETWEEN 1 AND 5),
  cleanliness INTEGER NOT NULL CHECK (cleanliness BETWEEN 1 AND 5),
  safety INTEGER NOT NULL CHECK (safety BETWEEN 1 AND 5),
  management INTEGER NOT NULL CHECK (management BETWEEN 1 AND 5),
  written_review TEXT NOT NULL,
  is_moderated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. verification_requests
CREATE TABLE IF NOT EXISTS verification_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  document_id UUID REFERENCES institution_documents(id),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  reviewed_by_admin_id UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 26. venue_research_leads (Admin-Only Discovery Leads - Always unverified & booking_enabled = false until approved)
CREATE TABLE IF NOT EXISTS venue_research_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_name TEXT NOT NULL,
  locality TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  website TEXT,
  contact_details TEXT,
  management_type TEXT NOT NULL CHECK (management_type IN ('government', 'institution', 'private')),
  facility_categories TEXT[] NOT NULL DEFAULT '{}',
  public_booking_permitted TEXT NOT NULL,
  restricted_outside_visitors BOOLEAN NOT NULL DEFAULT TRUE,
  source_url TEXT NOT NULL,
  research_date DATE NOT NULL,
  permission_status TEXT NOT NULL DEFAULT 'not_contacted',
  verification_status TEXT NOT NULL CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')) DEFAULT 'unverified',
  booking_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 27. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Haversine Geospatial Distance Helper Function (No PostGIS required)
CREATE OR REPLACE FUNCTION opengrounds_distance_km(
  lat1 DOUBLE PRECISION,
  lon1 DOUBLE PRECISION,
  lat2 DOUBLE PRECISION,
  lon2 DOUBLE PRECISION
) RETURNS DOUBLE PRECISION AS $$
  SELECT 6371 * 2 * ASIN(
    SQRT(
      POWER(SIN(RADIANS(lat2 - lat1) / 2), 2) +
      COS(RADIANS(lat1)) * COS(RADIANS(lat2)) *
      POWER(SIN(RADIANS(lon2 - lon1) / 2), 2)
    )
  );
$$ LANGUAGE SQL IMMUTABLE;

CREATE INDEX IF NOT EXISTS idx_facilities_locality ON facilities(locality, verification_status, booking_enabled);
CREATE INDEX IF NOT EXISTS idx_bookings_lookup ON bookings(facility_id, booking_date, status);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_research_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can read/write venue_research_leads"
  ON venue_research_leads FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE auth_user_id = auth.uid() AND role = 'admin'));

CREATE POLICY "Players never see private owner documents"
  ON institution_documents FOR ALL
  USING (
    institution_id IN (
      SELECT id FROM institutions WHERE owner_profile_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    )
    OR EXISTS (SELECT 1 FROM profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );
