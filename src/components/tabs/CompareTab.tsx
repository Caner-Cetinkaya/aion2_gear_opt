"use client";
import { Fragment, useMemo, useState } from "react";
import type { Gear, Item, Line } from "@/lib/types";
import { type Ctx, idealLines, makeCtx, wantedLines } from "@/lib/engine/evaluate";
import { scoreGear } from "@/lib/engine/score";
import { blankItem } from "@/lib/engine/armory-map";
import { Grade, ItemIcon } from "../ui";

const clone = (g: Gear): Gear => JSON.parse(JSON.stringify(g));
const delta = (a: number | null | undefined, b: number | null | undefined) => (a == null || b == null ? null : b - a);
const Diff = ({ d }: { d: number | null }) => d == null || d === 0 ? <span className="text-mute">±0</span> : <span className={d > 0 ? "text-good" : "text-bad"}>{d > 0 ? "+" : ""}{d}</span>;

// Build simulation: edit a copy of the imported gear; the real import is never changed.
export function CompareTab({ ctx, gear, sim, setSim }: { ctx: Ctx; gear: Gear; sim: Gear | undefined; setSim: (g: Gear | undefined) => void }) {
  const s = sim || gear;
  const [open, setOpen] = useState<string | null>(null);
  const cur = scoreGear(ctx, gear), nxt = scoreGear(ctx, s);
  const other = makeCtx(ctx.cfg, ctx.cls.id, ctx.mode.base === "pve" ? "pvp" : "pve");
  const curO = scoreGear(other, gear), nxtO = scoreGear(other, s);
  const statNames = useMemo(() => [...new Set(ctx.cfg.slots.flatMap(x => x.lines).filter(x => x !== "Skill").concat(Object.values(gear).flatMap(i => i.lines.map(l => l.n)).filter(n => n !== "Skill")))].sort(), [ctx.cfg.slots, gear]);

  const edit = (slot: string, f: (it: Item) => Item) => { const g = clone(s); g[slot] = f(g[slot]); setSim(g); };
  const idealAll = () => {
    const g = clone(s);
    for (const sl of ctx.cfg.slots) {
      const it = g[sl.id]; if (!it) continue;
      it.enc = it.maxE ?? it.enc; it.exc = it.maxX || 0; if (it.bind != null) it.bind = 100;
      const id = idealLines(ctx, sl, it);
      if (id) { const extras = it.lines.filter(l => l.added); it.lines = id.lines.map(x => x.t.startsWith("Skill") ? { n: "Skill", label: x.t.replace(/^Skill: ?/, "") || "Skill", v: "" } : { n: x.t, v: x.have ? x.v : "" }).concat(extras); }
    }
    setSim(g);
  };
  const addMissing = () => { const g = clone(s); for (const sl of ctx.cfg.slots) if (!g[sl.id] && sl.group !== "Other" && sl.group !== "Arcana") g[sl.id] = blankItem(sl.id, sl.lines.length > 0, sl.group); setSim(g); };

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="rounded-lg border border-line bg-surface p-3 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2"><Grade g={cur.grade} /><div className="text-[12px]"><p className="text-mute">Imported</p><p className="font-semibold tabular-nums">{cur.pct}</p></div></div>
        <span className="text-mute">→</span>
        <div className="flex items-center gap-2"><Grade g={nxt.grade} /><div className="text-[12px]"><p className="text-mute">Simulated</p><p className="font-semibold tabular-nums">{nxt.pct} <Diff d={nxt.pct - cur.pct} /></p></div></div>
        <div className="text-[12px] text-mute">{other.mode.label}: {curO.pct} → {nxtO.pct} <Diff d={nxtO.pct - curO.pct} /></div>
        <div className="ml-auto flex flex-wrap gap-2 text-[12.5px]">
          <button onClick={idealAll} className="h-8 px-3 rounded-md bg-gold text-[#1a1205] font-semibold hover:bg-gold-2">Simulate ideal gear</button>
          <button onClick={addMissing} className="h-8 px-3 rounded-md border border-line hover:border-gold/60">Add empty slots</button>
          <button onClick={() => setSim(undefined)} disabled={!sim} className="h-8 px-3 rounded-md border border-line hover:border-gold/60 disabled:opacity-40">Reset to imported</button>
        </div>
      </div>
      <p className="text-[12px] text-mute">Changes here never touch your imported character. Recommendations on the other tabs use the imported gear; this tab shows what a change would do. Scores are heuristics, not DPS.</p>
      <div className="rounded-lg border border-line bg-surface overflow-x-auto">
        <table className="w-full text-[12.5px]">
          <thead className="text-mute text-left"><tr className="border-b border-line"><th className="p-2">Slot</th><th className="p-2">Item</th><th className="p-2 text-right">Imported</th><th className="p-2 text-right">Simulated</th><th className="p-2 text-right">Change</th><th className="p-2"></th></tr></thead>
          <tbody>
            {ctx.cfg.slots.filter(sl => s[sl.id] || gear[sl.id]).map(sl => {
              const a = cur.items[sl.id], b = nxt.items[sl.id], it = s[sl.id];
              const d = delta(a?.pct, b?.pct);
              return (
                <Fragment key={sl.id}>
                  <tr className={`border-b border-line/60 ${d ? "bg-gold/5" : ""}`}>
                    <td className="p-2 whitespace-nowrap">{sl.name}</td>
                    <td className="p-2"><div className="flex items-center gap-2 min-w-0">{it && <ItemIcon src={it.icon} color={ctx.cfg.grades[it.grade] || "#3a3d44"} label={sl.name} size={26} />}<span className="truncate max-w-[14rem]">{it?.name || "—"}</span></div></td>
                    <td className="p-2 text-right tabular-nums">{a ? `${a.grade} ${a.pct ?? "–"}` : "—"}</td>
                    <td className="p-2 text-right tabular-nums">{b ? `${b.grade} ${b.pct ?? "–"}` : "—"}</td>
                    <td className="p-2 text-right tabular-nums"><Diff d={d} /></td>
                    <td className="p-2 text-right">{it && <button onClick={() => setOpen(open === sl.id ? null : sl.id)} className="text-gold hover:underline">{open === sl.id ? "Close" : "Edit"}</button>}</td>
                  </tr>
                  {open === sl.id && it && (
                    <tr className="border-b border-line/60"><td colSpan={6} className="p-3 bg-surface-2">
                      <Editor it={it} names={statNames} wanted={wantedLines(ctx, sl)} onChange={f => edit(sl.id, f)} />
                    </td></tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Editor({ it, names, wanted, onChange }: { it: Item; names: string[]; wanted: string[]; onChange: (f: (it: Item) => Item) => void }) {
  const num = (k: "enc" | "exc" | "bind", label: string, max: number) => (
    <label className="flex items-center gap-2">{label}<input type="number" min={0} max={max} value={it[k] ?? 0} onChange={e => onChange(x => ({ ...x, [k]: Math.max(0, Math.min(max, +e.target.value || 0)) }))} className="w-16 h-8 rounded bg-surface border border-line px-2" /></label>
  );
  const setLine = (i: number, l: Line | null) => onChange(x => { const lines = x.lines.slice(); if (l) lines[i] = l; else lines.splice(i, 1); return { ...x, lines }; });
  return (
    <div className="flex flex-col gap-2 text-[12.5px]">
      <div className="flex flex-wrap gap-4">{num("enc", "Enchant", it.maxE ?? 15)}{it.maxX > 0 && num("exc", "Breakthrough", it.maxX)}{it.bind != null && num("bind", "Soul Bind %", 100)}</div>
      {it.lines.map((l, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          {l.n === "Skill" ? <span className="w-56">Skill: {l.label}</span> : (
            <select value={l.n} onChange={e => setLine(i, { ...l, n: e.target.value })} className="w-56 h-8 rounded bg-surface border border-line px-2">
              {[...new Set([l.n, ...names])].map(n => <option key={n} value={n}>{n}{wanted.includes(n) ? " ★" : ""}</option>)}
            </select>
          )}
          <input value={l.v} onChange={e => setLine(i, { ...l, v: e.target.value })} className="w-24 h-8 rounded bg-surface border border-line px-2" aria-label="Value" />
          {l.added && <span className="text-mute">extra</span>}
          <button onClick={() => setLine(i, null)} className="text-bad hover:underline">Remove</button>
        </div>
      ))}
      <button onClick={() => onChange(x => ({ ...x, lines: [...x.lines, { n: wanted[0] || names[0], v: "" }] }))} className="self-start text-gold hover:underline">+ Add line</button>
      <p className="text-mute">★ = wanted on this slot for the selected class and mode.</p>
    </div>
  );
}
