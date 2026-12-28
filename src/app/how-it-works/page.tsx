import Link from "next/link";

export default function HowItWorksPage() {
  const steps = [
    { n: "01", title: "Schools & Colleges List Open Hours", desc: "Institutions register, submit verification documents, lock restricted school hours (e.g. 08:00–15:00), and define hourly pricing." },
    { n: "02", title: "Players Search Ahmedabad Grounds", desc: "Filter by sport, locality, indoor/outdoor, surface type, distance, and open evening or weekend slots." },
    { n: "03", title: "Conflict-Protected Slot Booking", desc: "Booking checks active holds, blocked dates, and restricted hours so two teams never double-book the same slot." },
    { n: "04", title: "Solo or Group Split & Play", desc: "Invite teammates with one link, track RSVPs & verified payments, and review completed grounds honestly." },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 space-y-10">
      <h1 className="text-3xl font-bold text-white">How OpenGrounds Works</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {steps.map((s) => (
          <div key={s.n} className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-6 space-y-2">
            <span className="text-xs font-mono text-[#84CC16]">STEP {s.n}</span>
            <h2 className="text-lg font-semibold text-white">{s.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
      <Link href="/discover" className="inline-block rounded-xl bg-[#84CC16] px-5 py-3 text-xs font-semibold text-[#071021]">
        Discover Grounds Now
      </Link>
    </div>
  );
}
