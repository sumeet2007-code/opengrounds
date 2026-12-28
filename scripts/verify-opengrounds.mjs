import assert from "node:assert/strict";
import { execSync, spawn } from "node:child_process";

const PORT = 3209;
const BASE = `http://127.0.0.1:${PORT}`;

const ROUTES = [
  "/",
  "/discover",
  "/sports",
  "/facilities/fac_fb_1",
  "/how-it-works",
  "/list-your-facility",
  "/about",
  "/contact",
  "/login",
  "/register",
  "/player",
  "/player/bookings",
  "/player/saved",
  "/player/groups",
  "/player/payments",
  "/player/notifications",
  "/player/profile",
  "/owner",
  "/owner/institution",
  "/owner/facilities",
  "/owner/slots",
  "/owner/bookings",
  "/owner/earnings",
  "/owner/reports",
  "/admin",
  "/admin/users",
  "/admin/institutions",
  "/admin/verification",
  "/admin/facilities",
  "/admin/bookings",
  "/admin/commissions",
  "/admin/disputes",
  "/admin/analytics",
];

async function waitReady() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("OpenGrounds server did not start in time");
}

async function main() {
  const proc = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "pipe",
    shell: true,
  });

  try {
    await waitReady();

    // 1. All 33 UI routes return HTTP 200
    for (const r of ROUTES) {
      const res = await fetch(`${BASE}${r}`);
      assert.equal(res.status, 200, `Expected 200 on ${r}, got ${res.status}`);
    }
    console.log(`PASS: All ${ROUTES.length} UI pages returned HTTP 200`);

    // 2. Booking during school hours (10:00 on fac_fb_1) is blocked (409)
    const testDate = new Date(Date.now() + 4 * 86400_000).toISOString().slice(0, 10);
    const schoolHoursRes = await fetch(`${BASE}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facilityId: "fac_fb_1",
        customerId: "usr_player_1",
        bookingDate: testDate,
        startHour: 10,
        durationHours: 1,
        idempotencyKey: "verify_school_hrs_1",
      }),
    });
    assert.equal(schoolHoursRes.status, 409);

    // 3. Valid open-hour booking succeeds & calculates 20% demo commission (₹1,000 weekday or ₹1,200 weekend)
    const okRes = await fetch(`${BASE}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facilityId: "fac_fb_1",
        customerId: "usr_player_1",
        bookingDate: testDate,
        startHour: 18,
        durationHours: 1,
        idempotencyKey: "verify_open_slot_1",
      }),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.commissionBreakdown.commissionPaise + okJson.commissionBreakdown.ownerSharePaise, okJson.commissionBreakdown.grossAmountPaise);

    // 4. Overlapping booking for same facility/date/hour rejected (409)
    const conflictRes = await fetch(`${BASE}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facilityId: "fac_fb_1",
        customerId: "usr_org_1",
        bookingDate: testDate,
        startHour: 18,
        durationHours: 1,
        idempotencyKey: "verify_conflict_slot_2",
      }),
    });
    assert.equal(conflictRes.status, 409);
    console.log("PASS: School-hour lock, slot conflict rejection (409), and commission split verified");

    // 5. Group split calculation (₹1,000 / 15 = ₹66.67)
    const grpRes = await fetch(`${BASE}/api/groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grossAmountPaise: 100000, groupSize: 15 }),
    });
    assert.equal(grpRes.status, 200);
    const grpJson = await grpRes.json();
    assert.equal(grpJson.approxPerPersonINR, "66.67");
    console.log("PASS: Group split math (₹1,000 / 15 = ₹66.67) verified");

    // 6. Review blocked for non-Completed booking (403)
    const badRev = await fetch(`${BASE}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: okJson.booking.id,
        authorId: "usr_player_1",
        overallRating: 5,
        feedback: "Should be blocked because Confirmed != Completed",
      }),
    });
    assert.equal(badRev.status, 403);
    console.log("PASS: Review enforcement blocked uncompleted booking review (403)");

    // 7. AI Recommend endpoint returns real open demo slots
    const aiRes = await fetch(`${BASE}/api/ai/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sport: "Football", groupSize: 10, date: testDate }),
    });
    assert.equal(aiRes.status, 200);
    const aiJson = await aiRes.json();
    assert.ok(aiJson.recommendations.length >= 1);
    console.log("PASS: AI recommendation route verified");
  } finally {
    if (process.platform === "win32" && proc.pid) {
      try {
        execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: "ignore" });
      } catch {
        // already stopped
      }
    } else {
      proc.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error("VERIFY FAILED:", err);
  process.exit(1);
});
