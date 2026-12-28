import { NextRequest, NextResponse } from "next/server";
import { computePerPersonPaise } from "@/lib/money";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { grossAmountPaise, groupSize } = body ?? {};
    if (!Number.isInteger(grossAmountPaise) || grossAmountPaise <= 0 || !Number.isInteger(groupSize) || groupSize < 2) {
      return NextResponse.json(
        { error: "grossAmountPaise must be > 0 and groupSize >= 2" },
        { status: 400 }
      );
    }

    const perPersonPaise = computePerPersonPaise(grossAmountPaise, groupSize);
    return NextResponse.json({
      grossAmountPaise,
      groupSize,
      approxPerPersonPaise: perPersonPaise,
      approxPerPersonINR: (perPersonPaise / 100).toFixed(2),
      note: "Approximate manual split; participant payments are only marked paid once verified.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid group calculation input" }, { status: 400 });
  }
}
