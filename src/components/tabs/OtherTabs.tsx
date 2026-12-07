"use client";
import type { Character, Gear } from "@/lib/types";
import { type Ctx, desire, makeCtx } from "@/lib/engine/evaluate";
import { scoreGear } from "@/lib/engine/score";
import { recommend, upQueue, CATEGORY_LABEL } from "@/lib/engine/recommend";
import { CardGrid } from "./GearTab";
import { Bar, Basis, Card, Empty, Grade, ItemIcon } from "../ui";

export function OverviewTab({ ctx, gear, char, go }: { ctx: Ctx; gear: Gear; char: Character; go: (tab: string) => void }) {
  const sg = scoreGear(ctx, gear);
  const recs = recommend(ctx, gear).slice(0, 5);
  const q = upQueue(ctx, gear)[0];
  const other = scoreGear(makeCtx(ctx.cfg, ctx.cls.id, ctx.mode.base === "pve" ? "pvp" : "pve"), gear);
  const groups = Object.entries(sg.byGroup);
  const boards = char.boards || [];
  const open = boards.reduce((a, b) => a + (+b.openNodeCount || 0), 0), total = boards.reduce((a, b) => a + (+b.totalNodeCount || 0), 0);
  return (
    <div className="grid gap-3 mt-3 lg:grid-cols-3">
      <Card className="p-4 flex flex-col gap-3">
        <h2 className="font-semibold">Equipment score</h2>
        <div className="flex items-center gap-3"><Grade g={sg.grade} size="lg" /><div><p className="text-2xl font-semibold tabular-nums">{sg.pct}<span className="text-mute text-sm"> / 100</span></p><p className="text-mute text-[12px]">{ctx.cls.name} {ctx.mode.label} · {sg.bisCount} of {sg.scored} pieces fully done</p></div></div>
        {groups.map(([g, v]) => <div key={g} className="grid grid-cols-[6rem_1fr_2.5rem] items-center gap-2 text-[12.5px]"><span className="text-mute">{g}</span><Bar value={v} /><span className="tabular-nums text-right">{v}</span></div>)}
        <p className="text-[12px] text-mute">Same gear for {ctx.mode.base === "pve" ? "PvP" : "PvE"}: <b className="text-ink">{other.grade} {other.pct}</b>. <Basis kind="assumption" /></p>
      </Card>
      <Card className="p-4 flex flex-col gap-2 lg:col-span-2">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Top upgrades</h2><button onClick={() => go("upgrades")} className="text-[12px] text-gold hover:underline">All upgrades →</button></div>
        {recs.length ? recs.map(r => (
          <div key={r.id} className="flex items-center gap-3 rounded-md bg-surface-2 px-2 py-1.5 text-[12.5px]">
            <span className="text-gold font-bold w-6 tabular-nums">#{r.priority}</span>
            <ItemIcon src={r.item.icon} color={ctx.cfg.grades[r.item.grade] || "#3a3d44"} label={r.slotName} size={30} />
            <div className="min-w-0 flex-1"><b>{r.slotName}</b> <span className="text-mute">· {CATEGORY_LABEL[r.cat]}</span><div className="text-mute truncate">{r.current} → <span className="text-ink">{r.recommended}</span></div></div>
            <span className="tabular-nums text-mute whitespace-nowrap">{r.scoreNow} → <b className="text-gold">{r.scoreAfter}</b></span>
          </div>)) : <p className="text-mute">Nothing left to upgrade.</p>}
      </Card>
      {q && <Card className="p-4 text-[12.5px]"><h2 className="font-semibold mb-1">Next reroll</h2><p><b>{q.slot.name}</b>: reroll <b>{q.plan.steps[0].line}</b>, aim for {q.plan.steps[0].targets.join(", ")}.</p><p className="text-mute mt-1">{q.plan.steps[0].chance != null ? `~${q.plan.steps[0].chance}% a try.` : "Chance unknown."} <button onClick={() => go("gear")} className="text-gold hover:underline">See plan →</button></p></Card>}
      <Card className="p-4 text-[12.5px]"><h2 className="font-semibold mb-1">Class notes</h2><p className="text-mute">{ctx.cls.notes[ctx.mode.id] || ctx.cls.notes[ctx.mode.base]}</p><p className="text-mute mt-1">{ctx.mode.note}</p></Card>
      <Card className="p-4 text-[12.5px]"><h2 className="font-semibold mb-1">Daevanion</h2>{boards.length ? <><p>{open} of {total} nodes open ({total ? Math.round((open / total) * 100) : 0}%)</p><Bar value={total ? (open / total) * 100 : 0} className="mt-2" /><button onClick={() => go("stats")} className="text-gold hover:underline mt-2">Boards →</button></> : <p className="text-mute">No data.</p>}</Card>
    </div>
  );
}

export function StatsTab({ ctx, char }: { ctx: Ctx; char: Character }) {
  const stats = char.stats || [];
  if (!stats.length) return <Empty title="No stat data">Refresh the character to load stats.</Empty>;
  const importance = (name: string) => Math.max(0, ...ctx.cfg.slots.map(s => desire(ctx, s, name)));
  const deity = stats.filter(x => /\[/.test(x.name)), base = stats.filter(x => !/\[/.test(x.name) && x.type !== "ItemLevel");
  const row = (x: (typeof stats)[number]) => {
    const imp = importance(x.name);
    return (
      <div key={x.name} className="rounded-md border border-line bg-surface p-3 text-[12.5px]">
        <div className="flex items-baseline justify-between"><b>{x.name}</b><span className="text-lg font-semibold tabular-nums">{x.value}</span></div>
        {(x.statSecondList || []).map(t => <p key={t} className="text-mute">{t}</p>)}
        <p className="mt-1 text-[11px]">{imp > 0 ? <span className="text-good">Wanted on gear for {ctx.cls.name} {ctx.mode.label}</span> : <span className="text-mute">Not rated for this build</span>} · <span className="text-mute">cap: no verified data</span></p>
      </div>
    );
  };
  const boards = char.boards || [];
  return (
    <div className="mt-3 flex flex-col gap-4">
      <p className="text-[12px] text-mute">Values from the official character sheet. Stat caps, breakpoints and damage formulas are not shown because none are verified for Global yet.</p>
      <section><h2 className="text-[12px] font-semibold text-mute uppercase tracking-wide mb-2">Base stats</h2><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{base.map(row)}</div></section>
      <section><h2 className="text-[12px] font-semibold text-mute uppercase tracking-wide mb-2">Deity stats</h2><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{deity.map(row)}</div></section>
      {boards.length > 0 && <section><h2 className="text-[12px] font-semibold text-mute uppercase tracking-wide mb-2">Daevanion boards</h2><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{boards.map(b => {
        const eff = char.boardDetail?.[b.id] || [];
        return (<div key={b.id} className="rounded-md border border-line bg-surface p-3 text-[12.5px]">
          <div className="flex items-center gap-2">{b.icon && <img src={b.icon} alt="" referrerPolicy="no-referrer" className="w-7 h-7 rounded" />}<b>{b.name}</b><span className="ml-auto tabular-nums">{b.openNodeCount}/{b.totalNodeCount}</span></div>
          <Bar value={b.openPercent} className="my-2" />
          {eff.length > 0 && <details><summary className="cursor-pointer text-gold text-[12px]">Active effects ({eff.length})</summary><ul className="mt-1 max-h-48 overflow-auto">{eff.map(e => <li key={e.t} className="flex justify-between text-mute"><span>{e.t}</span>{e.n > 1 && <span>×{e.n}</span>}</li>)}</ul></details>}
        </div>);
      })}</div></section>}
      {(char.titles || []).length > 0 && <section><h2 className="text-[12px] font-semibold text-mute uppercase tracking-wide mb-2">Equipped titles</h2><div className="grid gap-2 sm:grid-cols-3">{char.titles.map(t => <div key={t.name} className="rounded-md border border-line bg-surface p-3 text-[12.5px]"><b style={{ color: ctx.cfg.grades[t.grade] }}>{t.name}</b><p className="text-mute">{t.equipCategory}</p>{(t.equipStatList || []).map(e => <p key={e.desc} className="text-mute">{e.desc}</p>)}</div>)}</div></section>}
    </div>
  );
}

export function ArcanaTab({ ctx, gear, char }: { ctx: Ctx; gear: Gear; char: Character }) {
  const pw = char.petwing || {};
  const extras = (["wing", "wingSkin", "pet"] as const).map(k => [k, pw[k]] as const).filter(([, v]) => v);
  const has = ctx.cfg.slots.some(s => s.group === "Arcana" && gear[s.id]);
  return (
    <div className="mt-1">
      {has ? <CardGrid ctx={ctx} gear={gear} groups={["Arcana"]} /> : <div className="mt-3"><Empty title="No Arcana data">Refresh the character to load Arcana.</Empty></div>}
      <p className="text-[12px] text-mute mt-2">Arcana are scored on enhancement only; which Arcana skills matter most per class has no source yet.</p>
      {extras.length > 0 && <section className="mt-4"><h2 className="text-[12px] font-semibold text-mute uppercase tracking-wide mb-2">Wings and pet</h2><div className="grid gap-2 sm:grid-cols-3">{extras.map(([k, v]) => (
        <div key={k} className="rounded-md border border-line bg-surface p-3 flex items-center gap-3 text-[12.5px]"><ItemIcon src={v!.icon} color={ctx.cfg.grades[v!.grade || ""] || "#3a3d44"} label={v!.name} size={36} /><div><b>{v!.name}</b><p className="text-mute">{k === "pet" ? `Pet · Lv ${v!.level ?? "?"}` : k === "wing" ? "Wings" : "Wing appearance"}{v!.grade ? ` · ${v!.grade}` : ""}</p></div></div>
      ))}</div></section>}
    </div>
  );
}
