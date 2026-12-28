import Link from "next/link";

const CATEGORIES = [
  { name: "Football", desc: "School 7v7 & 11v11 artificial turf grounds during evening/weekend hours." },
  { name: "Cricket", desc: "College turf ovals, practice nets & matting wickets." },
  { name: "Basketball", desc: "Acrylic & hardwood campus courts with LED floodlights." },
  { name: "Badminton", desc: "Indoor ventilated synthetic courts inside campus halls." },
  { name: "Volleyball", desc: "Indoor sprung wooden and outdoor sand/clay courts." },
  { name: "Tennis", desc: "Institutional hardcourts with coached & open slots." },
  { name: "Indoor Sports Hall", desc: "Multipurpose indoor arenas for table tennis, futsal & badminton." },
  { name: "Swimming", desc: "Managed campus pools operating with lifeguard supervision." },
];

export default function SportsCategoriesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">
          Sports Directory
        </span>
        <h1 className="mt-1 text-3xl font-bold text-white">Sports Supported on OpenGrounds</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CATEGORIES.map((c) => (
          <Link
            key={c.name}
            href="/discover"
            className="rounded-2xl border border-[#1C2D4F] bg-[#0D1A33] p-5 space-y-2 hover:border-[#84CC16]/60 transition"
          >
            <h2 className="text-base font-semibold text-white">{c.name}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
