-- OpenGrounds PostgreSQL Schema (25 Tables + Slot Conflict Constraint + RLS)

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
  visitor_rules TEXT NOT NULL,
  supervised_access_required BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. institution_members
CREATE TABLE IF NOT EXISTS institution_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'representative',
  UNIQUE(institution_id, profile_id)
);

-- 4. sports
CREATE TABLE IF NOT EXISTS sports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL
);

-- 5. amenities
CREATE TABLE IF NOT EXISTS amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL
);

-- 6. facilities
CREATE TABLE IF NOT EXISTS facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sport TEXT NOT NULL,
  facility_type TEXT NOT NULL,
  indoor_outdoor TEXT NOT NULL CHECK (indoor_outdoor IN ('Indoor', 'Outdoor')),
  surface_type TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  hourly_price_paise BIGINT NOT NULL CHECK (hourly_price_paise > 0),
  commission_rate_bps INTEGER NOT NULL DEFAULT 2000 CHECK (commission_rate_bps >= 0 AND commission_rate_bps <= 5000),
  locality TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Ahmedabad',
  address TEXT NOT NULL,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  amenities TEXT[] NOT NULL DEFAULT '{}',
  rules TEXT NOT NULL,
  cancellation_policy TEXT NOT NULL,
  manual_approval_required BOOLEAN NOT NULL DEFAULT FALSE,
  approval_status TEXT NOT NULL CHECK (approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. facility_images
CREATE TABLE IF NOT EXISTS facility_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 8. facility_sports
CREATE TABLE IF NOT EXISTS facility_sports (
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  sport_id UUID NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  PRIMARY KEY (facility_id, sport_id)
);

-- 9. operating_hours
CREATE TABLE IF NOT EXISTS operating_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  restricted_school_start TIME,
  restricted_school_end TIME,
  slot_duration_minutes INTEGER NOT NULL DEFAULT 60
);

-- 10. blocked_dates
CREATE TABLE IF NOT EXISTS blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  blocked_date DATE NOT NULL,
  reason TEXT NOT NULL,
  UNIQUE(facility_id, blocked_date)
);

-- 11. pricing_rules
CREATE TABLE IF NOT EXISTS pricing_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  multiplier_bps INTEGER NOT NULL DEFAULT 10000,
  applies_weekend BOOLEAN NOT NULL DEFAULT FALSE
);

-- 12. time_slots
CREATE TABLE IF NOT EXISTS time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  start_hour INTEGER NOT NULL CHECK (start_hour BETWEEN 0 AND 23),
  duration_hours INTEGER NOT NULL DEFAULT 1 CHECK (duration_hours >= 1),
  hold_expires_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('available', 'held', 'booked', 'blocked')) DEFAULT 'available',
  UNIQUE(facility_id, slot_date, start_hour)
);

-- 13. bookings (Database-level slot conflict protection via UNIQUE(facility_id, booking_date, start_hour) for active bookings)
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_hour INTEGER NOT NULL CHECK (start_hour BETWEEN 0 AND 23),
  duration_hours INTEGER NOT NULL DEFAULT 1 CHECK (duration_hours >= 1),
  gross_amount_paise BIGINT NOT NULL CHECK (gross_amount_paise > 0),
  commission_paise BIGINT NOT NULL DEFAULT 0,
  owner_share_paise BIGINT NOT NULL DEFAULT 0,
  is_group_booking BOOLEAN NOT NULL DEFAULT FALSE,
  group_size INTEGER DEFAULT 1,
  invite_code TEXT UNIQUE,
  hold_expires_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN (
    'Pending payment', 'Confirmed', 'Cancelled', 'Completed', 'Refund pending', 'Refunded', 'Disputed'
  )) DEFAULT 'Pending payment',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_slot_booking
  ON bookings(facility_id, booking_date, start_hour)
  WHERE status IN ('Pending payment', 'Confirmed', 'Completed');

-- 14. booking_participants
CREATE TABLE IF NOT EXISTS booking_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  participant_name TEXT NOT NULL,
  participant_email TEXT NOT NULL,
  rsvp_status TEXT NOT NULL CHECK (rsvp_status IN ('invited', 'joined', 'declined')) DEFAULT 'invited',
  share_paise BIGINT NOT NULL DEFAULT 0,
  payment_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. group_invitations
CREATE TABLE IF NOT EXISTS group_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  invite_code TEXT UNIQUE NOT NULL,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. payments
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  idempotency_key TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL DEFAULT 'simulated',
  provider_payment_ref TEXT,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  status TEXT NOT NULL CHECK (status IN ('initiated', 'verified_paid', 'failed')) DEFAULT 'initiated',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. refunds
CREATE TABLE IF NOT EXISTS refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  status TEXT NOT NULL CHECK (status IN ('Refund pending', 'Refunded', 'Failed')) DEFAULT 'Refund pending',
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. commissions
CREATE TABLE IF NOT EXISTS commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID UNIQUE NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  rate_bps INTEGER NOT NULL DEFAULT 2000 CHECK (rate_bps BETWEEN 0 AND 5000),
  agreement_notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. settlements
CREATE TABLE IF NOT EXISTS settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  gross_paise BIGINT NOT NULL,
  commission_paise BIGINT NOT NULL,
  net_payable_paise BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending_mvp_record', 'settled_demo')) DEFAULT 'pending_mvp_record',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. reviews
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id),
  overall_rating INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  cleanliness_rating INTEGER NOT NULL CHECK (cleanliness_rating BETWEEN 1 AND 5),
  surface_rating INTEGER NOT NULL CHECK (surface_rating BETWEEN 1 AND 5),
  amenities_rating INTEGER NOT NULL CHECK (amenities_rating BETWEEN 1 AND 5),
  staff_rating INTEGER NOT NULL CHECK (staff_rating BETWEEN 1 AND 5),
  feedback TEXT NOT NULL,
  is_moderated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. verification_requests
CREATE TABLE IF NOT EXISTS verification_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  document_ref TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  reviewed_by_admin_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. documents
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  is_private BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. disputes
CREATE TABLE IF NOT EXISTS disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  raised_by_id UUID NOT NULL REFERENCES profiles(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'resolved', 'dismissed')) DEFAULT 'open',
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

-- 25. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customer reads and manages own bookings"
  ON bookings FOR ALL
  USING (
    customer_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    OR facility_id IN (
      SELECT f.id FROM facilities f
      JOIN institutions i ON i.id = f.institution_id
      WHERE i.owner_profile_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    )
    OR EXISTS (SELECT 1 FROM profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Institution owner protects private documents"
  ON documents FOR ALL
  USING (
    institution_id IN (
      SELECT id FROM institutions WHERE owner_profile_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    )
    OR EXISTS (SELECT 1 FROM profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );
