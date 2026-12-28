# OpenGrounds — AI-Ready Sports Facility Discovery & Booking Marketplace

**Tagline:** *Find Your Ground. Book Your Game.*

OpenGrounds unlocks underutilised school grounds, college courts, and institutional sports facilities in Ahmedabad during non-school hours, featuring conflict-free slot booking, group cost-splitting, configurable platform commissions, and role-based player, organiser, owner, and admin consoles.

## Core Safeguards & Architecture

- **Database Slot-Conflict Prevention:** Enforced in [001_initial_schema.sql](supabase/migrations/001_initial_schema.sql) via partial unique index `uniq_active_slot_booking` on `(facility_id, booking_date, start_hour)` and server-side check in `POST /api/bookings`.
- **Restricted School Hours & Blocked Dates:** Public bookings are blocked during institutional school timetables (`restrictedStartHour`–`restrictedEndHour`) and owner-defined maintenance dates.
- **Configurable Commission Engine:** Default 20% demo commission (`₹1,000` gross = `₹800` owner share + `₹200` platform commission), configurable per facility by Admins.
- **Group Booking Split & Verified Payments:** Calculates per-player share (e.g., `₹1,000 / 15 = ₹66.67`), tracks participant responses, and marks participant contributions paid only when verified.
- **Completed-Booking Review Enforcement:** `POST /api/reviews` rejects reviews unless the booking status is `Completed`.

## Local Run & Verification

```bash
npm install
npm run lint
npm run build
node scripts/verify-opengrounds.mjs
```
