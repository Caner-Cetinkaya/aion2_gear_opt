// Equipment scoring engine. A heuristic "how close to the desired configuration" score, NOT a DPS number.
import type { Config, Gear, Item, SlotCfg } from "../types";
import { type Ctx, desire, lineSlots, wantedLines } from "./evaluate";

export const tierOf = (cfg: Config, pct: number) => cfg.score.tiers.find(([, min]) => pct >= min)?.[0] || "D";

export interface ItemScore { pct: number | null; grade: string; parts: Partial<Record<"enhance" | "lines" | "bind" | "stones", number>>; bis: boolean; idealPct: number }

export function scoreItem(ctx: Ctx, slot: SlotCfg, it: Item): ItemScore {
  const { cfg } = ctx, W = cfg.score.weights;
  const parts: ItemScore["parts"] = {};
  if (!it.detail && it.icon) return { pct: null, grade: "?", parts, bis: false, idealPct: 100 };
  const maxE = it.maxE ?? 15, maxX = it.maxX ?? 0;
  parts.enhance = maxE + maxX ? (Math.min(it.enc, maxE) + Math.min(it.exc, maxX)) / (maxE + maxX) : 1;
  const own = it.lines.filter(l => !l.added);
  if (it.random && slot.lines.length && own.length) {
    const vals = own.map(l => desire(ctx, slot, l.n));
    const ideal = idealSum(ctx, slot, it);
    parts.lines = ideal ? Math.min(1, vals.reduce((a, b) => a + b, 0) / ideal) : 1;
  }
  if (it.bind != null && it.random) parts.bind = Math.min(1, it.bind / 100);
  if (it.stoneSlots) parts.stones = it.stones.reduce((a, m) => a + (cfg.score.stoneGrade[m.grade] ?? 0.5), 0) / it.stoneSlots;
  let sum = 0, w = 0;
  for (const [k, v] of Object.entries(parts)) { const ww = W[k as keyof typeof W] || 0; sum += (v as number) * ww; w += ww; }
  const pct = w ? Math.round((sum / w) * 100) : 0;
  const listed = cfg.score.bisItems[slot.id];
  const done = (parts.enhance ?? 1) >= 1 && (parts.lines ?? 1) >= 0.999 && (parts.bind ?? 1) >= 1;
  const bis = done && (!listed?.length || listed.includes(it.name));
  return { pct, grade: bis ? "BiS" : tierOf(cfg, pct), parts, bis, idealPct: 100 };
}

// Sum of desirability of the best possible lines for this item's number of line slots.
function idealSum(ctx: Ctx, slot: SlotCfg, it: Item) {
  const n = lineSlots(it);
  const skills = Math.max(1, it.lines.filter(l => l.n === "Skill" && !l.added).length);
  const vals: number[] = [];
  for (const t of wantedLines(ctx, slot)) { const v = desire(ctx, slot, t); for (let k = 0; k < (t === "Skill" ? skills : 1); k++) vals.push(v); }
  return vals.sort((a, b) => b - a).slice(0, n).reduce((a, b) => a + b, 0);
}

export interface GearScore { pct: number; grade: string; items: Record<string, ItemScore>; byGroup: Record<string, number>; bisCount: number; scored: number }

export function scoreGear(ctx: Ctx, gear: Gear): GearScore {
  const items: Record<string, ItemScore> = {}; let sum = 0, w = 0;
  const g: Record<string, [number, number]> = {};
  for (const s of ctx.cfg.slots) {
    const it = gear[s.id]; if (!it) continue;
    const sc = scoreItem(ctx, s, it); items[s.id] = sc;
    if (sc.pct == null) continue;
    sum += sc.pct * s.w; w += s.w;
    g[s.group] ||= [0, 0]; g[s.group][0] += sc.pct * s.w; g[s.group][1] += s.w;
  }
  const pct = w ? Math.round(sum / w) : 0;
  const byGroup = Object.fromEntries(Object.entries(g).map(([k, [a, b]]) => [k, Math.round(a / b)]));
  const vals = Object.values(items);
  return { pct, grade: tierOf(ctx.cfg, pct), items, byGroup, bisCount: vals.filter(x => x.bis).length, scored: vals.filter(x => x.pct != null).length };
}
