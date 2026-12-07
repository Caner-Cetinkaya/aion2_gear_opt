// Reroll planning and the upgrade recommendation engine.
import type { Gear, Item, SlotCfg } from "../types";
import { type Ctx, type Tier, desire, tierOfDesire, wantedLines } from "./evaluate";
import { scoreItem, tierOf } from "./score";

// Midpoint of a "~2-3%" style chance, or null if unknown.
export function chanceOf(ctx: Ctx, stat: string): number | null {
  const m = String(ctx.cfg.rollChance[stat] ?? "").match(/([\d.]+)(?:\s*-\s*([\d.]+))?/);
  return m ? (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) : null;
}

export interface Target { t: string; tier: Tier; v: number; chance: number | null }
export interface Step { line: string; value: string; currentTier: Tier; targets: string[]; chance: number | null; tries: number | null }
export interface Plan { now: number; grade: string; steps: Step[]; targets: Record<Tier, Target[]>; low: number; high: number; afterGrade: string; bindNext: boolean }

export function planItem(ctx: Ctx, slot: SlotCfg, it: Item): Plan | null {
  const now = scoreItem(ctx, slot, it);
  if (!it.random || !slot.lines.length || now.pct == null) return null;
  const own = it.lines.filter(l => !l.added);
  const have = new Set(own.map(l => l.n.toLowerCase()));
  const list: Target[] = wantedLines(ctx, slot).filter(t => t !== "Skill" && !have.has(t.toLowerCase()))
    .map(t => { const v = desire(ctx, slot, t); return { t, v, tier: tierOfDesire(ctx, slot, v), chance: chanceOf(ctx, t) }; })
    .filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  const targets: Plan["targets"] = { t1: list.filter(x => x.tier === "t1"), t2: list.filter(x => x.tier === "t2"), t3: list.filter(x => x.tier === "t3"), avoid: [] };
  const accept = targets.t1.concat(targets.t2);
  const scored = own.map(l => ({ l, v: desire(ctx, slot, l.n) }));
  const top = accept[0]?.v ?? 0;
  const bad = scored.filter(x => x.v === 0);
  // Never reroll a valuable line unless the best target is clearly better (meaningful improvement threshold 0.5, ASSUMPTION).
  const picks = (bad.length ? bad : scored.filter(x => top - x.v > 0.5).sort((a, b) => a.v - b.v).slice(0, 1))
    .filter(x => accept.some(a => a.v > x.v)).slice(0, accept.length);
  const known = accept.every(a => a.chance != null);
  const total = accept.reduce((a, w) => a + (w.chance ?? 0), 0);
  const steps: Step[] = picks.map((x, i) => {
    const ch = known && accept.length ? Math.round((total * (accept.length - i)) / accept.length * 10) / 10 : null;
    return { line: x.l.label || x.l.n, value: x.l.v, currentTier: tierOfDesire(ctx, slot, x.v), targets: accept.filter(a => a.v > x.v).map(a => a.t), chance: ch, tries: ch ? Math.round(100 / ch) : null };
  });
  const sim = (pickT: (i: number) => Target | undefined) => {
    const lines = it.lines.slice();
    picks.forEach((x, i) => { const k = lines.indexOf(x.l); const tg = pickT(i); if (k >= 0 && tg) lines[k] = { n: tg.t, v: "" }; });
    return scoreItem(ctx, slot, { ...it, lines }).pct ?? 0;
  };
  const a = sim(i => accept[i]), b = sim(i => accept[Math.max(0, accept.length - 1 - i)]);
  const low = Math.min(a, b), high = Math.max(a, b);
  return { now: now.pct, grade: now.grade, steps, targets, low, high, afterGrade: tierOf(ctx.cfg, high), bindNext: it.bind != null && it.bind < 100 };
}

export type Category = "reroll" | "bind" | "enhance" | "exceed" | "manastone" | "arcana";
export const CATEGORY_LABEL: Record<Category, string> = { reroll: "Soul Binding reroll", bind: "Soul Binding completion", enhance: "Enhancement", exceed: "Breakthrough", manastone: "Manastone", arcana: "Arcana enhancement" };

export interface Rec {
  id: string; cat: Category; slot: string; slotName: string; item: Item;
  current: string; recommended: string; scoreNow: number; scoreAfter: number; gain: number;
  tries: number | null; randomized: boolean; materials: string; cost: null; efficiency: number; priority: number; why: string; basis: "sourced" | "derived" | "assumption";
}

// Ordered list of recommended upgrades for the whole character. Priority = score gain x slot weight x likelihood.
// Costs are null: no reliable Kinah/material cost data is available.
export function recommend(ctx: Ctx, gear: Gear): Rec[] {
  const out: Rec[] = [];
  for (const s of ctx.cfg.slots) {
    const it = gear[s.id]; if (!it) continue;
    const sc = scoreItem(ctx, s, it); if (sc.pct == null) continue;
    const name = it.name || s.name;
    const push = (r: Omit<Rec, "id" | "slot" | "slotName" | "item" | "scoreNow" | "gain" | "efficiency" | "priority" | "cost">, likelihood = 1) => {
      const gain = Math.max(0, r.scoreAfter - sc.pct!);
      if (gain <= 0) return;
      out.push({ ...r, id: `${r.cat}-${s.id}`, slot: s.id, slotName: s.name, item: it, scoreNow: sc.pct!, gain, cost: null, efficiency: gain * s.w * likelihood, priority: 0 });
    };
    const maxE = it.maxE ?? 15;
    if (it.enc < maxE) {
      const after = scoreItem(ctx, s, { ...it, enc: it.enc + 1 }).pct ?? sc.pct;
      push({ cat: s.group === "Arcana" ? "arcana" : "enhance", current: `+${it.enc}`, recommended: `+${it.enc + 1}`, scoreAfter: after, tries: null, randomized: true,
        materials: s.group === "Arcana" ? "Arcana enhancement materials (not in our data)" : "Enhance Stones + Kinah (amounts not in our data)",
        why: `${name} is at +${it.enc} of +${maxE}. Enhancement can fail; success rates are not in our data (one source: 60% after the soft reset at +16).`, basis: "sourced" });
    } else if (it.maxX && it.exc < it.maxX) {
      const after = scoreItem(ctx, s, { ...it, exc: it.exc + 1 }).pct ?? sc.pct;
      push({ cat: "exceed", current: `Breakthrough ${it.exc}`, recommended: `Breakthrough ${it.exc + 1}`, scoreAfter: after, tries: null, randomized: true,
        materials: "Amplify Stones + Kinah (amounts not in our data)", why: `${name} is at max enchant; the next step is breakthrough ${it.exc + 1} of ${it.maxX}.`, basis: "sourced" });
    }
    const p = planItem(ctx, s, it);
    if (p?.steps.length) {
      const st = p.steps[0];
      const lik = st.chance ? Math.min(1, Math.sqrt(st.chance / 5)) : 0.5;
      push({ cat: "reroll", current: `${st.line} ${st.value}`.trim(), recommended: st.targets.slice(0, 3).join(" / ") + (st.targets.length > 3 ? " …" : ""),
        scoreAfter: Math.round((p.low + p.high) / 2), tries: st.tries, randomized: true,
        materials: "Sync: same-grade Synch Stones or a same-grade item per try",
        why: `${st.currentTier === "avoid" ? "Not a wanted line" : "Weakest wanted line"} on ${s.name}. ${p.steps.length > 1 ? `${p.steps.length} lines to reroll in total. ` : ""}Chance per try is approximate (per-stat chances from one guide).`, basis: "derived" }, lik);
    } else if (p && p.bindNext) {
      push({ cat: "bind", current: `${it.bind}%`, recommended: "100%", scoreAfter: scoreItem(ctx, s, { ...it, bind: 100 }).pct ?? sc.pct, tries: null, randomized: false,
        materials: "Soul Codex books (cost rises per use)", why: "Lines are where they should be. Bind raises their values; at 100% a further line unlocks for 2 Philosopher's Stones.", basis: "sourced" });
    }
    if (it.stoneSlots && it.stones.length) {
      const G = ctx.cfg.score.stoneGrade;
      const worst = it.stones.map((m, i) => ({ m, i, g: G[m.grade] ?? 0.5 })).sort((a, b) => a.g - b.g)[0];
      if (worst && worst.g < 1) {
        const stones = it.stones.slice(); stones[worst.i] = { ...worst.m, grade: "Unique" };
        push({ cat: "manastone", current: `${worst.m.n} ${worst.m.v} (${worst.m.grade})`, recommended: "Unique-grade stone of a stat your class wants", scoreAfter: scoreItem(ctx, s, { ...it, stones }).pct ?? sc.pct,
          tries: null, randomized: true, materials: "Manastone (random stat and grade)", why: "Lowest-grade manastone on this piece. Which stat to aim for: see class notes.", basis: "assumption" }, 0.6);
      }
    }
  }
  out.sort((a, b) => b.efficiency - a.efficiency);
  out.forEach((r, i) => (r.priority = i + 1));
  return out;
}

export function upQueue(ctx: Ctx, gear: Gear) {
  const q: { slot: SlotCfg; item: Item; plan: Plan; gain: number }[] = [];
  for (const s of ctx.cfg.slots) {
    const it = gear[s.id]; if (!it) continue;
    const p = planItem(ctx, s, it); if (!p || !p.steps.length) continue;
    const lik = p.steps[0].chance ? Math.min(1, Math.sqrt(p.steps[0].chance / 5)) : 0.5;
    q.push({ slot: s, item: it, plan: p, gain: ((p.low + p.high) / 2 - p.now) * s.w * lik });
  }
  return q.sort((a, b) => b.gain - a.gain);
}
