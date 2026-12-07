"use client";
import { useMemo, useState } from "react";
import type { Gear } from "@/lib/types";
import type { Ctx } from "@/lib/engine/evaluate";
import { CATEGORY_LABEL, type Category, recommend } from "@/lib/engine/recommend";
import { Basis, Empty, ItemIcon } from "../ui";

const SORTS = {
  priority: ["Recommended priority", (a: R, b: R) => a.priority - b.priority],
  gain: ["Highest score improvement", (a: R, b: R) => b.gain - a.gain],
  lowest: ["Lowest equipment score", (a: R, b: R) => a.scoreNow - b.scoreNow],
  sure: ["Guaranteed first", (a: R, b: R) => Number(a.randomized) - Number(b.randomized) || a.priority - b.priority],
} as const;
type R = ReturnType<typeof recommend>[number];

export function UpgradesTab({ ctx, gear }: { ctx: Ctx; gear: Gear }) {
  const all = useMemo(() => recommend(ctx, gear), [ctx, gear]);
  const [sort, setSort] = useState<keyof typeof SORTS>("priority");
  const [cats, setCats] = useState<Set<Category>>(new Set());
  const [slot, setSlot] = useState("");
  const list = all.filter(r => (!cats.size || cats.has(r.cat)) && (!slot || r.slot === slot)).sort(SORTS[sort][1]);
  const present = [...new Set(all.map(r => r.cat))];
  if (!all.length) return <Empty title="Nothing to upgrade">Every piece is at its best known state for this class and mode.</Empty>;
  return (
    <div className="flex flex-col gap-3 mt-3">
      <div className="rounded-lg border border-line bg-surface p-3 flex flex-wrap gap-3 items-center text-[12.5px]">
        <label className="flex items-center gap-2">Sort
          <select value={sort} onChange={e => setSort(e.target.value as keyof typeof SORTS)} className="h-8 rounded bg-surface-2 border border-line px-2">
            {Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
            <option disabled>Lowest cost (no cost data yet)</option>
            <option disabled>Best cost-to-benefit (no cost data yet)</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Categories">
          {present.map(c => (
            <button key={c} aria-pressed={cats.has(c)} onClick={() => setCats(p => { const n = new Set(p); if (n.has(c)) n.delete(c); else n.add(c); return n; })}
              className={`px-2 h-8 rounded border transition-colors ${cats.has(c) ? "border-gold text-gold bg-gold/10" : "border-line text-mute hover:text-ink"}`}>{CATEGORY_LABEL[c]}</button>
          ))}
        </div>
        <select aria-label="Slot" value={slot} onChange={e => setSlot(e.target.value)} className="h-8 rounded bg-surface-2 border border-line px-2">
          <option value="">All slots</option>
          {ctx.cfg.slots.filter(s => gear[s.id]).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <span className="ml-auto text-mute">{list.length} of {all.length}</span>
      </div>
      <p className="text-[12px] text-mute">Kinah costs and material amounts are not shown because no reliable data source exists yet. Priority uses score gain × slot weight × roll likelihood <Basis kind="assumption" />. Scores are not DPS.</p>
      <ol className="grid gap-2 lg:grid-cols-2">
        {list.map(r => (
          <li key={r.id} className="rounded-lg border border-line bg-surface p-3 flex gap-3 hover:border-[#3a3d44] transition-colors">
            <div className="flex flex-col items-center gap-1">
              <span className="text-gold font-bold text-[13px] tabular-nums">#{r.priority}</span>
              <ItemIcon src={r.item.icon} color={ctx.cfg.grades[r.item.grade] || "#3a3d44"} label={r.slotName} size={40} />
            </div>
            <div className="min-w-0 flex-1 text-[12.5px] flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10.5px] px-1.5 rounded bg-surface-3 text-mute">{CATEGORY_LABEL[r.cat]}</span>
                <b className="truncate">{r.item.name || r.slotName}</b>
                <span className="text-mute">· {r.slotName}</span>
                <span className="ml-auto text-[11px] text-mute">{r.randomized ? "Randomized" : "Guaranteed"}</span>
              </div>
              <div><span className="text-mute">{r.current}</span> → <b className="text-ink">{r.recommended}</b></div>
              <div className="flex flex-wrap gap-x-4 text-mute">
                <span>Score <b className="text-ink">{r.scoreNow}</b> → <b className="text-gold">{r.scoreAfter}</b> (+{r.gain})</span>
                {r.tries != null && <span title="100 ÷ approximate chance per try">~{r.tries} tries expected</span>}
                <span>Cost: <i>no data</i></span>
              </div>
              <p className="text-mute">{r.why}</p>
              <p className="text-[11px] text-mute">Materials: {r.materials} · <Basis kind={r.basis} /></p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
