"use client";

import { useOpenGrounds } from "@/lib/store";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export function ToastContainer() {
  const { toasts, dismissToast } = useOpenGrounds();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-2.5 rounded-xl border border-[#1C2D4F] bg-[#0D1A33] p-3.5 text-xs text-white shadow-2xl"
        >
          {t.type === "success" && <CheckCircle2 className="h-4 w-4 text-[#84CC16] shrink-0" />}
          {t.type === "error" && <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />}
          {t.type === "info" && <Info className="h-4 w-4 text-sky-400 shrink-0" />}
          <span className="flex-1">{t.message}</span>
          <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
            <X className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      ))}
    </div>
  );
}
