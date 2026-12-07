"use client";
import { useState } from "react";
import type { Gear } from "@/lib/types";
import type { Ctx } from "@/lib/engine/evaluate";
import { upQueue } from "@/lib/engine/recommend";
import { ItemCard } from "../ItemCard";
import { RerollPlan } from "../RerollPlan";
import { Empty, Grade, ItemIcon } from "../ui";

export const GROUPS = ["Weapons", "Armor", "Accessories", "Arcana", "Other"] as const;

export function CardGrid({ ctx, gear, groups, highlight }: { ctx: Ctx; gear: Gear; groups: readonly string[]; highlight?: string }) {
  return (
    <>
      {groups.map(g => {
        const slots = ctx.cfg.slots.filter(s => s.group === g && gear[s.id]);
        if (!slots.length) return null;
        return (
          <section key={g} className="mt-4">
            <h2 className="text-[12px] font-semibold text-mute uppercase tracking-wide mb-2">{g}</h2>
            <div className="grid gap-3 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {slots.map(s => <ItemCard key={s.id} ctx={ctx} slot={s} it={gear[s.id]} highlight={highlight === s.id} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}

export function UpNext({ ctx, gear }: { ctx: Ctx; gear: Gear }) {
  const q = upQueue(ctx, gear);
  const [i, setI] = useState(0);
  if (!q.length) return null;
  const k = Math.min(i, q.length - 1), u = q[k];
  return (
    <section className="rounded-lg border border-gold/50 bg-surface p-3 sm:p-4 flex flex-col gap-2" aria-label="Up next">
      <div className="flex items-start gap-3">
        <ItemIcon src={u.item.icon} color={ctx.cfg.grades[u.item.grade] || "#3a3d44"} label={u.slot.name} badge={`+${u.item.enc}`} />
        <div className="min-w-0 flex-1">
          <span className="text-[10.5px] font-semibold bg-gold text-[#1a1205] rounded px-1.5 py-0.5">Up next</span>
          <h3 className="font-semibold mt-1 truncate">{u.item.name || u.slot.name}
            <span className="text-mute font-normal"> {u.plan.grade} {u.plan.now} → </span><span className="text-gold">{u.plan.afterGrade} {u.plan.low === u.plan.high ? u.plan.high : `${u.plan.low}–${u.plan.high}`}</span></h3>
          <p className="text-[12px] text-mute">{u.slot.name} · {k === 0 ? "biggest gain from rerolling, by slot weight and roll chance" : `number ${k + 1} in the queue`}</p>
        </div>
        <div className="flex items-center gap-1 text-[12px] text-mute">
          <button aria-label="Previous item" disabled={k === 0} onClick={() => setI(k - 1)} className="w-8 h-8 rounded-md border border-line bg-surface-2 disabled:opacity-30 hover:border-gold/60">‹</button>
          <span className="tabular-nums w-12 text-center">{k + 1} / {q.length}</span>
          <button aria-label="Next item" disabled={k >= q.length - 1} onClick={() => setI(k + 1)} className="w-8 h-8 rounded-md border border-line bg-surface-2 disabled:opacity-30 hover:border-gold/60">›</button>
          <Grade g={u.plan.grade} size="sm" />
        </div>
      </div>
      <RerollPlan ctx={ctx} plan={u.plan} bind={u.item.bind} />
    </section>
  );
}

export function GearTab({ ctx, gear }: { ctx: Ctx; gear: Gear }) {
  if (!Object.keys(gear).length) return <Empty title="No gear yet">Import your character or add gear by hand in Build Comparison.</Empty>;
  const q = upQueue(ctx, gear);
  return (
    <div>
      <UpNext ctx={ctx} gear={gear} />
      <CardGrid ctx={ctx} gear={gear} groups={["Weapons", "Armor", "Accessories", "Other"]} highlight={q[0]?.slot.id} />
    </div>
  );
}
