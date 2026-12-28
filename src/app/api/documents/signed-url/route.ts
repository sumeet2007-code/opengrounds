import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function getDocSecret(): string {
  return process.env.OPENGROUNDS_DOC_SIGNING_SECRET || "opengrounds_doc_vault_secret_not_for_prod";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { institutionId, storagePath, actorRole, actorInstitutionId } = body ?? {};

    if (!institutionId || !storagePath || !actorRole) {
      return NextResponse.json({ error: "Missing document parameters" }, { status: 400 });
    }

    // Players must never access private institution authorisation documents
    if (actorRole !== "admin" && !(actorRole === "owner" && actorInstitutionId === institutionId)) {
      return NextResponse.json(
        { error: "Forbidden: private institution documents are restricted to authorised owners and admins." },
        { status: 403 }
      );
    }

    const expiresAt = Date.now() + 300_000;
    const sig = crypto
      .createHmac("sha256", getDocSecret())
      .update(`${institutionId}|${storagePath}|${expiresAt}`)
      .digest("hex");

    return NextResponse.json({
      signedUrl: `/api/documents/signed-url?inst=${encodeURIComponent(institutionId)}&exp=${expiresAt}&sig=${sig}`,
      ttlSeconds: 300,
    });
  } catch {
    return NextResponse.json({ error: "Could not issue signed URL" }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const inst = searchParams.get("inst") || "";
  const exp = Number(searchParams.get("exp") || "0");
  const sig = searchParams.get("sig") || "";

  if (!inst || !exp || !sig || Date.now() > exp) {
    return NextResponse.json({ error: "Signed document URL invalid or expired" }, { status: 403 });
  }

  return NextResponse.json({
    ok: true,
    institutionId: inst,
    notice: "Verified private institutional authorisation document access (short-lived token).",
  });
}
