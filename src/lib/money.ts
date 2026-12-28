export function formatPaiseINR(paise: number, showDecimals = false): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rupees);
}

export function formatHourSlot(hour: number): string {
  const pad = (h: number) => `${String(h).padStart(2, "0")}:00`;
  return `${pad(hour)} – ${pad(hour + 1)}`;
}

export function computeCommissionSplit(
  grossAmountPaise: number,
  commissionRatePercent: number
): {
  grossAmountPaise: number;
  commissionPaise: number;
  ownerSharePaise: number;
} {
  const commissionPaise = Math.round((grossAmountPaise * commissionRatePercent) / 100);
  const ownerSharePaise = grossAmountPaise - commissionPaise;
  return { grossAmountPaise, commissionPaise, ownerSharePaise };
}

export function computePerPersonPaise(grossAmountPaise: number, groupSize: number): number {
  if (groupSize <= 0) return grossAmountPaise;
  return Math.round(grossAmountPaise / groupSize);
}
