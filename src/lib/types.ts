// Shared types for the optimizer. Engine code is framework-free and can run in Node tests.

export type ModeId = string; // "pve" | "pvp" today; specialised builds later ("pve-dps", "pvp-1v1", ...)

export interface Line {
  n: string;          // stat name as in game ("Skill" for skill lines)
  v: string;          // shown value, e.g. "9.6%" or "Lv 1"
  label?: string;     // skill name for skill lines
  added?: boolean;    // extra line (Philosopher's Stones), not rerolled
  icon?: string;
}

export interface Stone { n: string; v: string; grade: string }

export interface Item {
  slot: string;
  id?: number;
  name: string;
  icon: string;
  grade: string;
  category: string;
  ilvl: number | null;
  enc: number;
  exc: number;
  maxE: number | null;
  maxX: number;
  bind: number | null;
  random: boolean;
  lineCount: number | null;
  lines: Line[];
  stones: Stone[];
  stoneSlots: number | null;
  pvp: { n: string; v: string }[];
  /** Base stats (mainStats). Optional so older saved profiles still load. */
  main?: { n: string; v: string }[];
  /** Godstones (godStoneStat). */
  godstones?: { n: string; desc: string; icon: string }[];
  /** Any other name/value list in the item detail we do not map yet (e.g. Arcana set effects), shown as-is. */
  extra?: { k: string; n: string; v: string }[];
  /** Set (Arcana and set gear): name, pieces worn, bonuses. */
  set?: { name: string; worn: number | null; bonuses: { pieces: number; text: string }[] };
  ranges: Record<string, { min: number; max: number }>;
  detail: boolean;
}

export type Gear = Record<string, Item>;

export interface SlotCfg {
  id: string;          // official slotPosName
  name: string;
  group: "Weapons" | "Armor" | "Accessories" | "Arcana" | "Other";
  w: number;           // slot weight (ASSUMPTION)
  lines: string[];     // wanted Soul Binding lines, best first
}

export interface ModeCfg {
  id: ModeId;
  label: string;
  base: "pve" | "pvp";
  enabled: boolean;     // future builds are defined but switched off
  mult: Record<string, number>;
  note: string;
}

export interface ClassCfg {
  id: string;
  name: string;
  alt?: string;
  weapon: string;
  role: string;
  mult: Record<ModeId, Record<string, number>>;
  notes: Record<ModeId, string>;
  slotLines?: Record<string, Record<ModeId, string[]>>; // optional per-class override of wanted lines
}

export interface Config {
  version: number;
  patch: string;
  updated: string;
  rollChance: Record<string, string>;
  slots: SlotCfg[];
  modes: ModeCfg[];
  classes: ClassCfg[];
  score: {
    weights: Record<"enhance" | "lines" | "bind" | "stones", number>;
    tiers: [string, number][];
    stoneGrade: Record<string, number>;
    tierSplit: { best: number; good: number };
    bisItems: Record<string, string[]>;
  };
  grades: Record<string, string>;
}

export interface Character {
  name: string;
  cls: string;
  lvl: number | string;
  server: string;
  serverId?: number;
  region: string;
  race: string;
  legion?: string;
  cp?: number;
  img?: string;
  syncedAt: string;
  characterId?: string;
  stats: { name: string; value: number; type: string; statSecondList: string[] | null }[];
  titles: { name: string; grade: string; equipCategory?: string; equipStatList?: { desc: string }[] }[];
  boards: { id: number; name: string; icon?: string; openNodeCount: number; totalNodeCount: number; openPercent: number }[];
  boardDetail: Record<string, { t: string; n: number }[]>;
  petwing?: Record<string, { name: string; icon?: string; grade?: string; level?: number; enchantLevel?: number } | undefined> | null;
}
