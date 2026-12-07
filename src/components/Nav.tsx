"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchForm } from "./SearchForm";

const LINKS = [["/", "Gear Optimizer"], ["/guides", "Class Guides"], ["/stats", "Stat Database"], ["/settings", "Settings"]] as const;

export function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 h-auto min-h-14 py-2 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/" className="flex items-center gap-2 font-semibold text-[15px] whitespace-nowrap">
          <span className="w-6 h-6 rounded bg-gold grid place-items-center text-[#1a1205] text-xs font-bold">D</span>DaevaForge
        </Link>
        <nav className="flex flex-wrap gap-1 text-[13px]" aria-label="Main">
          {LINKS.map(([href, label]) => {
            const on = href === "/" ? path === "/" || path.startsWith("/c/") : path.startsWith(href);
            return <Link key={href} href={href} className={`px-2.5 py-1.5 rounded-md transition-colors ${on ? "bg-surface-2 text-ink" : "text-mute hover:text-ink"}`}>{label}</Link>;
          })}
        </nav>
        <div className="ml-auto"><SearchForm compact /></div>
      </div>
    </header>
  );
}
