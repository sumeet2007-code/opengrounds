# OpenGrounds — Complete Ahmedabad Sports Booking Platform

**Tagline:** *Find Your Ground. Book Your Game.*

OpenGrounds connects players and team organisers in Ahmedabad, Gujarat with verified schools, colleges, and institutional sports facilities during approved non-school hours.

## Core Architecture & Engineering Highlights

- **Real Ahmedabad Geography & Map (`23.0225, 72.5714`):** Supports all 31 Ahmedabad localities across West, North, East, South, and Central Ahmedabad ([ahmedabad.ts](src/lib/ahmedabad.ts)) with Haversine distance calculations, `/api/geo/search`, Google Maps JS API integration when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is provided, and an honest Ahmedabad coordinate fallback otherwise ([AhmedabadMap.tsx](src/components/AhmedabadMap.tsx)).
- **Admin-Only Venue Research Module:** Tracks initial Ahmedabad leads (e.g., Sabarmati Riverfront Sports Complex, Veer Savarkar Sports Complex, Gujarat College Ground, LDCE Ground, EKA Arena, etc.) in `venue_research_leads` with `verification_status = 'unverified'` and `booking_enabled = false` until formal institutional review ([admin/research/page.tsx](src/app/admin/research/page.tsx)).
- **Database Conflict Locking & Holds:** PostgreSQL partial exclusion constraint `no_overlapping_active_bookings` (`EXCLUDE USING gist`) and server-side slot hold validation ([001_initial_schema.sql](supabase/migrations/001_initial_schema.sql), `/api/bookings`).
- **Razorpay Test Mode & Configurable Commission:** Server-side order creation (`/api/payments/order`), HMAC verification (`/api/payments/verify`), idempotent webhooks (`/api/payments/webhook`), and per-facility configurable commission rates.
- **Single-Organiser Group Bookings & Private Document Vault:** Upfront organiser reservation MVP with player capacity locking (`/api/groups`), plus private institutional document signed URLs (`/api/documents/signed-url`).

## Local Run & Verification

```bash
npm install
npm run lint
npm run build
node scripts/verify-opengrounds.mjs
```
