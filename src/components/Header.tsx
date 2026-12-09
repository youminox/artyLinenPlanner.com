import Link from "next/link";
import { CLUSTERS } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e7dfd3] bg-[#fcfaf7]/90 backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#1a1815]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1f4d3a] text-sm font-bold text-white">
            PL
          </span>
          <span>
            PartyLinen<span className="text-[#b8893a]">Planner</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-[#5c554c] lg:flex">
          <Link href="/#calculator" className="hover:text-[#1f4d3a]">
            Calculator
          </Link>
          {CLUSTERS.slice(0, 5).map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="hover:text-[#1f4d3a]">
              {c.shortName}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/#calculator" data-magnetic className="btn btn-forest !px-4 !py-2 text-xs sm:text-sm">
            Size &amp; Cost Tool
          </Link>
        </div>
      </div>
    </header>
  );
}
