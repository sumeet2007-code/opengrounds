import { NextRequest, NextResponse } from "next/server";
import { AHMEDABAD_CENTER, AHMEDABAD_LOCALITIES } from "@/lib/ahmedabad";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") || "").trim();
  const googleKey =
    process.env.GOOGLE_MAPS_SERVER_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  if (!query) {
    return NextResponse.json({
      mode: googleKey ? "google-places-ready" : "ahmedabad-locality-fallback",
      center: AHMEDABAD_CENTER,
      localities: AHMEDABAD_LOCALITIES,
    });
  }

  if (googleKey) {
    try {
      const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        `${query}, Ahmedabad, Gujarat, India`
      )}&key=${encodeURIComponent(googleKey)}`;
      const res = await fetch(geoUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.results?.length) {
          const loc = data.results[0].geometry.location;
          return NextResponse.json({
            mode: "google-geocoding-live",
            formattedAddress: data.results[0].formatted_address,
            latitude: loc.lat,
            longitude: loc.lng,
          });
        }
      }
    } catch {
      // fall through cleanly to local Ahmedabad directory
    }
  }

  const matched = AHMEDABAD_LOCALITIES.filter((l) =>
    l.name.toLowerCase().includes(query.toLowerCase()) ||
    l.zone.toLowerCase().includes(query.toLowerCase())
  );

  return NextResponse.json({
    mode: "ahmedabad-locality-fallback",
    note: googleKey
      ? "No live geocode hit; matched verified Ahmedabad locality list."
      : "GOOGLE_MAPS_API_KEY not configured — using verified Ahmedabad locality coordinates.",
    matches: matched.length ? matched : [AHMEDABAD_LOCALITIES[0]],
  });
}
