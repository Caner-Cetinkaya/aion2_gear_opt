"use client";
import { useStore } from "@/lib/store";
import { SOURCES } from "@/lib/data/sources";

export default function StatDb() {
  const { cfg } = useStore();
  const stats = [...new Set(cfg.slots.flatMap(s => s.lines))].filter(s => s !== "Skill").sort();
  return (
    <div className="mt-6">
      <h1 className="text-xl font-semibold">Stat database</h1>
      <p className="text-mute text-[13px] mb-4">Soul Binding lines we rate, where they are wanted, and their approximate roll chance. Data version {cfg.updated} · {cfg.patch}.</p>
      <div className="rounded-lg border border-line bg-surface overflow-x-auto">
        <table className="w-full text-[12.5px]">
          <thead className="text-mute text-left"><tr className="border-b border-line"><th className="p-2">Stat</th><th className="p-2">Roll chance</th><th className="p-2">Wanted on (rank)</th></tr></thead>
          <tbody>{stats.map(st => (
            <tr key={st} className="border-b border-line/50"><td className="p-2 font-medium">{st}</td><td className="p-2 text-mute whitespace-nowrap">{cfg.rollChance[st] || "unknown"}</td>
              <td className="p-2 text-mute">{cfg.slots.filter(s => s.lines.includes(st)).map(s => `${s.name} (#${s.lines.indexOf(st) + 1})`).join(", ")}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <h2 className="font-semibold mt-6 mb-2">Sources</h2>
      <ul className="text-[12.5px] flex flex-col gap-1">{SOURCES.map(s => <li key={s.id}><a href={s.url} className="text-gold hover:underline">{s.title}</a> <span className="text-mute">: {s.used}</span></li>)}</ul>
    </div>
  );
}
