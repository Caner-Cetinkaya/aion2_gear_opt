"use client";
import Link from "next/link";
import { SearchForm, charPath } from "@/components/SearchForm";
import { useStore } from "@/lib/store";

export default function Home() {
  const { profiles } = useStore();
  const recent = Object.values(profiles).filter(p => p.char.region !== "demo").sort((a, b) => b.char.syncedAt.localeCompare(a.char.syncedAt)).slice(0, 6);
  return (
    <div className="max-w-3xl mt-10">
      <h1 className="text-2xl font-semibold">What should you upgrade next?</h1>
      <p className="text-mute mt-1 mb-5">Look up an AION 2 character. You get a grade for every piece, which Soul Binding lines to reroll, and a ranked upgrade list for your class in PvE or PvP.</p>
      <SearchForm />
      <div className="mt-6 flex flex-wrap gap-2 text-[13px]">
        <Link href="/c/demo/demo/Demo" className="px-3 h-9 rounded-md border border-line grid place-items-center hover:border-gold/60">Open demo character (Ranger)</Link>
        {recent.map(p => <Link key={p.char.name + p.char.server} href={charPath(p.char.region, p.char.server, p.char.name)} className="px-3 h-9 rounded-md bg-surface-2 border border-line grid place-items-center hover:border-gold/60">{p.char.name} · {p.char.server}</Link>)}
      </div>
      <p className="text-[12px] text-mute mt-8">Ranger is the tested profile; the other classes use the same engine with less verified data. All grades are heuristic and explained on each card; nothing here is a DPS number.</p>
    </div>
  );
}
