import assert from "node:assert/strict";
import crypto from "node:crypto";
import { execSync, spawn } from "node:child_process";

const PORT = 3211;
const BASE = `http://127.0.0.1:${PORT}`;
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "opengrounds_webhook_secret_not_for_prod";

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
  "/admin/research",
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

    // 1. All 34 UI routes return HTTP 200
    for (const r of ROUTES) {
      const res = await fetch(`${BASE}${r}`);
      assert.equal(res.status, 200, `Expected 200 on ${r}, got ${res.status}`);
    }
    console.log(`PASS: All ${ROUTES.length} UI pages returned HTTP 200`);

    // 2. Geo locality search
    const geoRes = await fetch(`${BASE}/api/geo/search?q=Navrangpura`);
    assert.equal(geoRes.status, 200);
    const geoJson = await geoRes.json();
    assert.ok(geoJson.matches?.[0]?.name === "Navrangpura" || geoJson.latitude);
    console.log("PASS: Ahmedabad locality search & coordinates verified");

    // 3. Unverified facility booking blocked (403)
    const testDate = new Date(Date.now() + 5 * 86400_000).toISOString().slice(0, 10);
    const unverifiedRes = await fetch(`${BASE}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facilityId: "fac_pk_1",
        customerId: "usr_player_1",
        bookingDate: testDate,
        startHour: 18,
        durationHours: 1,
        idempotencyKey: "v_unverified_1",
      }),
    });
    assert.equal(unverifiedRes.status, 403);

    // 4. Restricted school-hours booking blocked (409)
    const schoolRes = await fetch(`${BASE}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facilityId: "fac_fb_1",
        customerId: "usr_player_1",
        bookingDate: testDate,
        startHour: 10,
        durationHours: 1,
        idempotencyKey: "v_school_1",
      }),
    });
    assert.equal(schoolRes.status, 409);

    // 5. Simultaneous race-condition slot booking test -> 1 succeeds (200), 1 conflicts (409)
    const [raceA, raceB] = await Promise.all([
      fetch(`${BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId: "fac_fb_1",
          customerId: "usr_player_1",
          bookingDate: testDate,
          startHour: 18,
          durationHours: 1,
          isGroupBooking: true,
          maxPlayers: 2,
          idempotencyKey: "v_race_a",
        }),
      }),
      fetch(`${BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId: "fac_fb_1",
          customerId: "usr_org_1",
          bookingDate: testDate,
          startHour: 18,
          durationHours: 1,
          idempotencyKey: "v_race_b",
        }),
      }),
    ]);
    const statuses = [raceA.status, raceB.status].sort();
    assert.deepEqual(statuses, [200, 409], `Expected one 200 and one 409, got ${statuses}`);
    const winnerBody = raceA.status === 200 ? await raceA.json() : await raceB.json();
    console.log("PASS: Unverified block, school-hour block, and simultaneous conflict prevention [200, 409] verified");

    // 6. Group booking maxPlayers capacity lock (maxPlayers=2)
    const g1 = await fetch(`${BASE}/api/groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: winnerBody.booking.id, participantName: "P1", participantEmail: "p1@demo.in" }),
    });
    const g2 = await fetch(`${BASE}/api/groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: winnerBody.booking.id, participantName: "P2", participantEmail: "p2@demo.in" }),
    });
    const g3 = await fetch(`${BASE}/api/groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: winnerBody.booking.id, participantName: "P3", participantEmail: "p3@demo.in" }),
    });
    assert.equal(g1.status, 200);
    assert.equal(g2.status, 200);
    assert.equal(g3.status, 409);
    console.log("PASS: Group booking player capacity lock verified");

    // 7. Razorpay Test order, forged HMAC reject, valid verify, and webhook deduplication
    const ordRes = await fetch(`${BASE}/api/payments/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: winnerBody.booking.id }),
    });
    const ordJson = await ordRes.json();
    const badVerify = await fetch(`${BASE}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: winnerBody.booking.id,
        orderId: ordJson.orderId,
        paymentId: ordJson.testPaymentVerifyPreview.paymentId,
        signature: "0".repeat(64),
      }),
    });
    assert.equal(badVerify.status, 401);
    const okVerify = await fetch(`${BASE}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ordJson.testPaymentVerifyPreview),
    });
    assert.equal(okVerify.status, 200);

    const whPayload = JSON.stringify({
      webhookEventId: "wh_og_1",
      orderId: ordJson.orderId,
      paymentId: ordJson.testPaymentVerifyPreview.paymentId,
      eventType: "payment.captured",
    });
    const whSig = crypto.createHmac("sha256", WEBHOOK_SECRET).update(whPayload).digest("hex");
    const wh1 = await fetch(`${BASE}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-razorpay-signature": whSig },
      body: whPayload,
    });
    assert.equal(wh1.status, 200);
    const wh2 = await fetch(`${BASE}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-razorpay-signature": whSig },
      body: whPayload,
    });
    const wh2Json = await wh2.json();
    assert.equal(wh2Json.deduplicated, true);
    console.log("PASS: Razorpay Test Mode HMAC verification & webhook deduplication verified");

    // 8. Private institution documents blocked for players (403) + allowed for admin (200)
    const docPlayer = await fetch(`${BASE}/api/documents/signed-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institutionId: "inst_navrang",
        storagePath: "private/inst_navrang/doc.pdf",
        actorRole: "player",
      }),
    });
    assert.equal(docPlayer.status, 403);
    const docAdmin = await fetch(`${BASE}/api/documents/signed-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institutionId: "inst_navrang",
        storagePath: "private/inst_navrang/doc.pdf",
        actorRole: "admin",
      }),
    });
    assert.equal(docAdmin.status, 200);
    console.log("PASS: Private institution doc ACL & signed URL verified");

    // 9. Reviews blocked for non-completed booking (403) & honest Resend check
    const revBad = await fetch(`${BASE}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: winnerBody.booking.id,
        authorId: "usr_player_1",
        overallRating: 5,
        writtenReview: "Cannot review confirmed booking",
      }),
    });
    assert.equal(revBad.status, 403);

    const emailRes = await fetch(`${BASE}/api/notifications/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: "player@opengrounds.demo", subject: "Booking Confirmed" }),
    });
    const emailJson = await emailRes.json();
    assert.equal(emailJson.sent, false);
    console.log("PASS: Completed-booking review lock & honest email notification check verified");
  } finally {
    if (process.platform === "win32" && proc.pid) {
      try {
        execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: "ignore" });
      } catch {
        // stopped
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
