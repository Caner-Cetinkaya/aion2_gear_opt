// Character data retrieval mapping: official armory JSON -> our Item model.
// Field names checked against one real character (C4N3R, EU Baba, 2026-12-07).
import type { Config, Item } from "../types";

type Json = Record<string, unknown>;
export const num = (v: unknown): number => { const n = parseFloat(String(v ?? "").replace(/[^\d.\-]/g, "")); return isNaN(n) ? 0 : n; };
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v as Json[]) : []);
const str = (v: unknown) => (v == null ? "" : String(v));

const MAPPED = new Set(["set", "subStats", "subSkills", "magicStoneStat", "surpassStats", "mainStats", "godStoneStat", "costumes", "sources", "classNames"]);
/** Collects name/value(desc) entries from detail fields we do not know (Arcana fields are unverified), so nothing is silently dropped. */
function extraLists(d: Json): { k: string; n: string; v: string }[] {
  const out: { k: string; n: string; v: string }[] = [];
  for (const [k, v] of Object.entries(d)) {
    if (MAPPED.has(k)) continue;
    const list = Array.isArray(v) ? v : v && typeof v === "object" ? [v] : [];
    for (const x of list as Json[]) {
      if (!x || typeof x !== "object") continue;
      const n = str(x.name ?? x.title ?? x.statName ?? "");
      const val = str(x.value ?? x.desc ?? x.description ?? "");
      if (n || val) out.push({ k, n, v: val });
    }
  }
  return out;
}

function setOf(v: unknown): Item["set"] {
  const t = (v && typeof v === "object" ? v : {}) as Json;
  if (!str(t.name)) return undefined;
  return {
    name: str(t.name),
    worn: t.equippedCount != null ? num(t.equippedCount) : null,
    bonuses: arr(t.bonuses).map(b => ({ pieces: num(b.degree), text: arr(b.descriptions).map(x => typeof x === "string" ? x : str(x?.desc ?? x?.description ?? x?.name ?? "")).filter(Boolean).join(" · ") })).filter(b => b.text),
  };
}

export function mapItem(entry: Json, detail: Json | null): Item {
  const d = detail || {};
  const lines = arr(d.subStats).map(x => ({ n: str(x.name), v: str(x.value), added: !!x.added }));
  const skills = arr(d.subSkills).map(x => ({ n: "Skill", label: str(x.name) || "Skill", v: "Lv " + str(x.level ?? "?"), added: !!x.added, icon: str(x.icon) }));
  return {
    slot: str(entry.slotPosName),
    id: entry.id != null ? Number(entry.id) : undefined,
    name: str(entry.name ?? d.name),
    icon: str(entry.icon ?? d.icon),
    grade: str(entry.grade ?? d.grade),
    category: str(d.categoryName),
    ilvl: d.level != null ? num(d.level) : null,
    enc: num(entry.enchantLevel), exc: num(entry.exceedLevel),
    maxE: d.maxEnchantLevel != null ? num(d.maxEnchantLevel) : null,
    maxX: d.maxExceedEnchantLevel != null ? num(d.maxExceedEnchantLevel) : 0,
    bind: d.soulBindRate != null ? num(d.soulBindRate) : null,
    random: d.subStatRandom !== false,
    lineCount: d.subStatCount != null ? num(d.subStatCount) : null,
    lines: [...lines, ...skills],
    stones: arr(d.magicStoneStat).map(x => ({ n: str(x.name), v: str(x.value), grade: str(x.grade) })),
    stoneSlots: d.magicStoneSlotCount != null ? num(d.magicStoneSlotCount) : null,
    pvp: arr(d.surpassStats).map(x => ({ n: str(x.name), v: str(x.value) })),
    main: arr(d.mainStats).map(x => ({ n: str(x.name), v: str(x.value) + (x.extra && str(x.extra) !== "0" ? ` (+${str(x.extra)})` : "") })),
    godstones: arr(d.godStoneStat).map(x => ({ n: str(x.name), desc: str(x.desc), icon: str(x.icon) })),
    extra: extraLists(d),
    set: setOf(d.set),
    ranges: {},
    detail: !!detail,
  };
}

// Best-effort: {stat -> {min,max}} from an item definition (gameconst/item). Field names NOT confirmed yet.
// Item definition (gameconst/item): for items with random lines, subStats is the POOL of possible lines,
// each with minValue (lowest roll) and value (highest roll). Source: github.com/jonboy648/aion2-companion research/gear_data.md
// (not verified by us live). Only subStats is read: mainStats also has minValue/value but those are base stats, not line ranges.
export function rangesFrom(def: unknown): Item["ranges"] {
  const out: Item["ranges"] = {};
  const d = (def && typeof def === "object" ? def : {}) as Json;
  if (d.subStatRandom === false) return out;
  for (const x of arr(d.subStats)) {
    const n = str(x.name), lo = x.minValue ?? x.min, hi = x.maxValue ?? x.max ?? (x.minValue != null ? x.value : undefined);
    if (!n || hi == null || num(hi) <= 0) continue;
    const r = { min: num(lo ?? 0), max: num(hi) };
    if (!out[n] || r.max > out[n].max) out[n] = r;
  }
  return out;
}

export function matchClass(cfg: Config, className: string | undefined) {
  const c = String(className || "").toLowerCase();
  return c ? cfg.classes.find(k => c === k.id || c === k.name.toLowerCase() || c === (k.alt || "")) : undefined;
}

export function blankItem(slot: string, hasLines: boolean, group: string): Item {
  return { slot, name: "", icon: "", grade: "", category: "", ilvl: null, enc: 0, exc: 0, maxE: 15, maxX: group === "Other" ? 0 : 5,
    bind: hasLines ? 0 : null, random: hasLines, lineCount: hasLines ? 4 : null, lines: [], stones: [], stoneSlots: null, pvp: [], ranges: {}, detail: false };
}
