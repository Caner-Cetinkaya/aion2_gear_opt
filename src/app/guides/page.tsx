"use client";
import { useStore } from "@/lib/store";
import { Basis } from "@/components/ui";

export default function Guides() {
  const { cfg } = useStore();
  const modes = cfg.modes.filter(m => m.enabled);
  return (
    <div className="mt-6">
      <h1 className="text-xl font-semibold">Class guides</h1>
      <p className="text-mute text-[13px] mb-4">Optimization profiles per class. Wanted lines per slot are <Basis kind="sourced" />; class multipliers are <Basis kind="derived" /> for PvE and <Basis kind="assumption" /> for PvP. Edit them under Settings.</p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {cfg.classes.map(c => (
          <div key={c.id} className="rounded-lg border border-line bg-surface p-4 text-[12.5px]">
            <h2 className="font-semibold text-[15px]">{c.name} <span className="text-mute font-normal text-[12px]">· {c.weapon} · {c.role}</span>{c.id === "ranger" && <span className="ml-2 text-[10.5px] text-gold">tested profile</span>}</h2>
            {modes.map(m => (
              <div key={m.id} className="mt-2">
                <p className="text-gold font-semibold">{m.label}</p>
                <p className="text-mute">{c.notes[m.id]}</p>
                <div className="flex flex-wrap gap-1 mt-1">{Object.entries(c.mult[m.id] || {}).map(([k, v]) => <span key={k} className="px-1.5 rounded bg-surface-2 border border-line">{k} ×{v}</span>)}{!Object.keys(c.mult[m.id] || {}).length && <span className="text-mute">No class-specific weights.</span>}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="text-[12px] text-mute mt-4">Prepared builds (not active yet): {cfg.modes.filter(m => !m.enabled).map(m => m.label).join(", ")}.</p>
    </div>
  );
}
