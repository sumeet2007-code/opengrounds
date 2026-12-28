import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, subject, html } = body ?? {};
    if (!to || !subject) {
      return NextResponse.json({ error: "Recipient and subject are required" }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        sent: false,
        mode: "unconfigured-resend-key",
        note: "RESEND_API_KEY is not configured. No fake confirmation email was sent.",
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "bookings@opengrounds.in",
        to,
        subject,
        html: html || `<p>${subject}</p>`,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ sent: false, error: "Resend API rejected request" }, { status: 502 });
    }

    const data = await res.json();
    return NextResponse.json({ sent: true, id: data.id });
  } catch {
    return NextResponse.json({ error: "Email dispatch error" }, { status: 400 });
  }
}
