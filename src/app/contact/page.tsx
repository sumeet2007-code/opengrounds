"use client";

import { useState } from "react";
import { useOpenGrounds } from "@/lib/store";

export default function ContactPage() {
  const { toast } = useOpenGrounds();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-white">Contact OpenGrounds Ahmedabad</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast("success", "Enquiry submitted (Demo Mode)");
            setEmail("");
            setMsg("");
          }}
          className="space-y-3 text-xs"
        >
          <input
            type="email"
            required
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white"
          />
          <textarea
            rows={4}
            required
            placeholder="School partnership enquiry or player support message..."
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            className="w-full rounded-xl border border-[#1C2D4F] bg-[#071021] px-3.5 py-2.5 text-white"
          />
          <button type="submit" className="w-full rounded-xl bg-[#84CC16] py-2.5 font-semibold text-[#071021]">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
