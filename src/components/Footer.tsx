import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#1C2D4F] bg-[#050B17] py-12 px-4 sm:px-6 mt-16">
      <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
        <div className="md:col-span-2 space-y-3">
          <p className="text-base font-bold text-white">
            Open<span className="text-[#84CC16]">Grounds</span>
          </p>
          <p className="text-slate-400 max-w-md">
            Find Your Ground. Book Your Game. Unlocking school grounds, college courts, and
            institutional sports infrastructure across Ahmedabad during approved hours.
          </p>
          <p className="rounded-xl border border-[#84CC16]/25 bg-[#0D1A33] px-3.5 py-2.5 text-[11px] text-slate-300 max-w-lg">
            Demo Disclosure: Sample schools, venues, addresses, slots, simulated payments, and 20%
            illustrative commission rates are demo fixtures. No real partners or real money
            transfers are claimed.
          </p>
        </div>

        <div>
          <p className="font-semibold text-white uppercase tracking-wider mb-3">Explore</p>
          <ul className="space-y-2 text-slate-400">
            <li><Link href="/discover" className="hover:text-white">Discover Grounds</Link></li>
            <li><Link href="/sports" className="hover:text-white">Sports Categories</Link></li>
            <li><Link href="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link href="/about" className="hover:text-white">About OpenGrounds</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-white uppercase tracking-wider mb-3">Portals</p>
          <ul className="space-y-2 text-slate-400">
            <li><Link href="/player" className="hover:text-white">Player Dashboard</Link></li>
            <li><Link href="/player/groups" className="hover:text-white">Group Bookings</Link></li>
            <li><Link href="/owner" className="hover:text-white">Facility Owner</Link></li>
            <li><Link href="/admin" className="hover:text-white">Platform Admin</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
