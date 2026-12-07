// Stat evaluation engine: desirability (how useful a stat is for the build) and roll quality (how close to max),
// kept strictly separate.
import type { ClassCfg, Config, Item, ModeCfg, SlotCfg } from "../types";
import { num } from "./armory-map";

export type Tier = "t1" | "t2" | "t3" | "avoid";
export type LineState = Tier | "extra" | "fixed";

export const TIER_LABEL: Record<LineState, string> = { t1: "Optimal", t2: "Strong", t3: "Acceptable", avoid: "Reroll", extra: "Extra line", fixed: "Fixed line" };

export interface Ctx { cfg: Config; cls: ClassCfg; mode: ModeCfg }

export function makeCtx(cfg: Config, clsId: string, modeId: string): Ctx {
  const cls = cfg.classes.find(c => c.id === clsId) || cfg.classes[0];
  const mode = cfg.modes.find(m => m.id === modeId) || cfg.modes[0];
  return { cfg, cls, mode };
}

const eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function wantedLines(ctx: Ctx, slot: SlotCfg): string[] {
  const o = ctx.cls.slotLines?.[slot.id];
  return o?.[ctx.mode.id] || o?.[ctx.mode.base] || slot.lines;
}

function modeMult(ctx: Ctx, stat: string): { m?: number; c?: number } {
  const base = ctx.cfg.modes.find(m => m.id === ctx.mode.base);
  const pick = (m?: Record<string, number>) => { const k = Object.keys(m || {}).find(x => eq(x, stat)); return k ? m![k] : undefined; };
  const modeM = pick(ctx.mode.mult) ?? (ctx.mode.id !== ctx.mode.base ? pick(base?.mult) : undefined);
  const clsM = pick(ctx.cls.mult[ctx.mode.id]) ?? pick(ctx.cls.mult[ctx.mode.base]);
  return { m: modeM, c: clsM };
}

// Desirability of a stat on a slot for class + mode. 0 = not wanted. Heuristic (sourced line order x derived/assumed multipliers).
export function desire(ctx: Ctx, slot: SlotCfg, stat: string): number {
  const L = wantedLines(ctx, slot);
  const i = L.findIndex(s => eq(s, stat));
  const mm = modeMult(ctx, stat);
  if (i < 0) return mm.m && mm.m > 1 ? 0.3 * mm.m : 0; // off-list stat that this mode values (e.g. PvP resist lines)
  return ((L.length - i) / L.length) * (mm.m ?? 1) * (mm.c ?? 1);
}

export function topDesire(ctx: Ctx, slot: SlotCfg): number {
  return Math.max(0, ...wantedLines(ctx, slot).map(t => desire(ctx, slot, t)));
}

export function tierOfDesire(ctx: Ctx, slot: SlotCfg, v: number): Tier {
  const top = topDesire(ctx, slot), s = ctx.cfg.score.tierSplit;
  if (v <= 0 || top <= 0) return "avoid";
  return v >= top * s.best ? "t1" : v >= top * s.good ? "t2" : "t3";
}

export interface LineEval { state: LineState; desire: number; quality: number | null; max?: number; why: string }

export function evalLines(ctx: Ctx, slot: SlotCfg, it: Item): LineEval[] {
  return it.lines.map(l => {
    const r = it.ranges?.[l.n];
    const quality = r && r.max ? Math.min(1, num(l.v) / r.max) : null;
    const q = quality == null ? "Roll quality unknown (no max value in the data)." : `Roll quality ${Math.round(quality * 100)}% of the max ${r!.max}.`;
    if (l.added) return { state: "extra", desire: 0, quality, max: r?.max, why: "Extra line from Philosopher's Stones; not rerolled. " + q };
    if (!it.random || !slot.lines.length) return { state: "fixed", desire: 0, quality, max: r?.max, why: "This item has fixed lines; no reroll advice. " + q };
    const d = desire(ctx, slot, l.n);
    const t = tierOfDesire(ctx, slot, d);
    const why = t === "avoid"
      ? `Not a wanted line on ${slot.name} for ${ctx.cls.name} ${ctx.mode.label}. ${q}`
      : `${TIER_LABEL[t]} for ${ctx.cls.name} ${ctx.mode.label} on ${slot.name} (rank ${wantedLines(ctx, slot).findIndex(s => eq(s, l.n)) + 1 || "-"} in the sourced list, weighted by class/mode). ${q}`;
    return { state: t, desire: d, quality, max: r?.max, why };
  });
}

// Number of line slots on the item (rolled lines incl. skill lines).
export const lineSlots = (it: Item) => it.lineCount || it.lines.filter(l => !l.added).length || 4;

export interface IdealLine { t: string; rank: number; tier: Tier; have: boolean; v: string; max?: number }
export function idealLines(ctx: Ctx, slot: SlotCfg, it: Item): { lines: IdealLine[]; have: number; n: number } | null {
  if (!it.random || !slot.lines.length) return null;
  const n = lineSlots(it);
  const ranked = wantedLines(ctx, slot).map(t => ({ t, v: desire(ctx, slot, t) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  const own = it.lines.filter(l => !l.added);
  const pick: typeof ranked = [];
  for (const x of ranked) {
    if (pick.length >= n) break;
    if (x.t === "Skill") { const skills = Math.max(1, own.filter(l => l.n === "Skill").length); for (let k = 0; k < skills && pick.length < n; k++) pick.push(x); }
    else pick.push(x);
  }
  let skillUsed = 0;
  const lines = pick.map((x, i) => {
    let mine;
    if (x.t === "Skill") { mine = own.filter(l => l.n === "Skill")[skillUsed++]; }
    else mine = own.find(l => eq(l.n, x.t));
    return { t: x.t === "Skill" ? (mine?.label ? "Skill: " + mine.label : "Skill line") : x.t, rank: i + 1, tier: tierOfDesire(ctx, slot, x.v), have: !!mine, v: mine ? mine.v : "", max: it.ranges?.[x.t]?.max };
  });
  return { lines, have: lines.filter(l => l.have).length, n: lines.length };
}
