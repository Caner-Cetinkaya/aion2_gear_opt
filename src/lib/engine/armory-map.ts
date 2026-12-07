// Character data retrieval mapping: official armory JSON -> our Item model.
// Field names checked against one real character (C4N3R, EU Baba, 2026-12-07).
import type { Config, Item } from "../types";

type Json = Record<string, unknown>;
export const num = (v: unknown): number => { const n = parseFloat(String(v ?? "").replace(/[^\d.\-]/g, "")); return isNaN(n) ? 0 : n; };
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v as Json[]) : []);
const str = (v: unknown) => (v == null ? "" : String(v));

const MAPPED = new Set(["subStats", "subSkills", "magicStoneStat", "surpassStats", "mainStats", "godStoneStat", "costumes", "sources", "classNames"]);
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
    ranges: {},
    detail: !!detail,
  };
}

// Best-effort: {stat -> {min,max}} from an item definition (gameconst/item). Field names NOT confirmed yet.
export function rangesFrom(def: unknown): Item["ranges"] {
  const out: Item["ranges"] = {};
  const walk = (o: unknown, depth: number) => {
    if (!o || typeof o !== "object" || depth > 6) return;
    if (Array.isArray(o)) { o.forEach(x => walk(x, depth + 1)); return; }
    const j = o as Json;
    const n = j.name ?? j.statName, mx = j.maxValue ?? j.max ?? j.valueMax;
    if (typeof n === "string" && mx != null && num(mx) > 0) {
      const r = { min: num(j.minValue ?? j.min ?? 0), max: num(mx) };
      if (!out[n] || r.max > out[n].max) out[n] = r;
    }
    Object.values(j).forEach(v => walk(v, depth + 1));
  };
  walk(def, 0);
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
