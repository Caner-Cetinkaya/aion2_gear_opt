import type { Config } from "../types";

// All game knowledge lives here as data, never in UI components.
// Every value is tagged in comments as SOURCED, DERIVED or ASSUMPTION. Sources are listed in ./sources.ts.
export const DEFAULT_CONFIG: Config = {
  version: 4,
  patch: "Global, December 2026 (not tied to a specific patch number)",
  updated: "2026-12-07",
  // SOURCED (gameplay.tips "Ideal Stat Lines"): approximate chance per roll, per stat, not per slot pool.
  rollChance: {
    "Damage Boost": "~2-3%", "Combat Speed": "~2-4%", "Weapon Damage Boost": "~4%", Might: "~2-5%", "Multi-hit Chance": "~5%",
    Precision: "~2-6%", Attack: "~4-8%", "Double Chance": "~1%", "Attack increase": "~1%", "Perfect Chance": "~1%",
    "Critical Damage Boost": "~3%", "Damage Tolerance": "~3%", "Move Speed": "~2-3%", Accuracy: "~6%",
  },
  // Slot ids are the official slotPosName values. Wanted lines: SOURCED (gameplay.tips, PvE/raid focus), in-game names.
  // "Skill" = any skill line. Slot weights w: ASSUMPTION.
  slots: [
    { id: "MainHand", name: "Main hand", group: "Weapons", w: 3, lines: ["Damage Boost", "Combat Speed", "Weapon Damage Boost", "Might", "Multi-hit Chance", "Precision", "Attack", "Skill"] },
    { id: "SubHand", name: "Off hand", group: "Weapons", w: 2, lines: ["Damage Boost", "Combat Speed", "Weapon Damage Boost", "Might", "Multi-hit Chance", "Precision", "Attack", "Skill"] },
    { id: "Helmet", name: "Helmet", group: "Armor", w: 1, lines: ["Double Chance", "Attack increase", "Attack", "Skill"] },
    { id: "Torso", name: "Chest", group: "Armor", w: 1.2, lines: ["Perfect Chance", "Damage Boost", "Attack", "Skill"] },
    { id: "Pants", name: "Pants", group: "Armor", w: 1.1, lines: ["Attack increase", "Perfect Chance", "Damage Tolerance", "Attack", "Skill"] },
    { id: "Shoulder", name: "Shoulders", group: "Armor", w: 1, lines: ["Double Chance", "Critical Damage Boost", "Attack", "Skill"] },
    { id: "Gloves", name: "Gloves", group: "Armor", w: 1, lines: ["Perfect Chance", "Combat Speed", "Attack", "Skill"] },
    { id: "Boots", name: "Boots", group: "Armor", w: 1, lines: ["Perfect Chance", "Move Speed", "Attack", "Skill"] },
    { id: "Cape", name: "Cape", group: "Armor", w: 1, lines: ["Double Chance", "Attack increase", "Perfect Chance", "Attack", "Skill"] },
    { id: "Necklace", name: "Necklace", group: "Accessories", w: 0.9, lines: ["Combat Speed", "Might", "Attack", "Skill", "Accuracy"] },
    { id: "Earring1", name: "Earring 1", group: "Accessories", w: 0.8, lines: ["Move Speed", "Might", "Precision", "Attack", "Skill", "Accuracy"] },
    { id: "Earring2", name: "Earring 2", group: "Accessories", w: 0.8, lines: ["Move Speed", "Might", "Precision", "Attack", "Skill", "Accuracy"] },
    { id: "Ring1", name: "Ring 1", group: "Accessories", w: 0.8, lines: ["Might", "Precision", "Attack", "Skill"] },
    { id: "Ring2", name: "Ring 2", group: "Accessories", w: 0.8, lines: ["Might", "Precision", "Attack", "Skill"] },
    { id: "Bracelet1", name: "Bracelet 1", group: "Accessories", w: 0.6, lines: [] },
    { id: "Bracelet2", name: "Bracelet 2", group: "Accessories", w: 0.6, lines: [] },
    { id: "Belt", name: "Belt", group: "Accessories", w: 0.3, lines: [] },
    { id: "Arcana1", name: "Arcana 1", group: "Arcana", w: 0.5, lines: [] },
    { id: "Arcana2", name: "Arcana 2", group: "Arcana", w: 0.5, lines: [] },
    { id: "Arcana3", name: "Arcana 3", group: "Arcana", w: 0.5, lines: [] },
    { id: "Arcana4", name: "Arcana 4", group: "Arcana", w: 0.5, lines: [] },
    { id: "Arcana5", name: "Arcana 5", group: "Arcana", w: 0.5, lines: [] },
    { id: "Amulet", name: "Amulet", group: "Other", w: 0.3, lines: [] },
    { id: "Rune1", name: "Rune 1", group: "Other", w: 0.3, lines: [] },
    { id: "Rune2", name: "Rune 2", group: "Other", w: 0.3, lines: [] },
  ],
  // Modes. Only pve/pvp are enabled; the rest are prepared for specialised builds and inherit from their base.
  modes: [
    { id: "pve", label: "PvE", base: "pve", enabled: true, mult: {}, note: "Per-slot lines are sourced for PvE/raids." },
    { id: "pvp", label: "PvP", base: "pvp", enabled: true,
      // Direction DERIVED from Aion-2-tools methodology (damage formula + World PvP model): PvE/Boss stats do not apply to players;
      // Damage Tolerance is subtracted from the attacker's Damage Boost; Block parries front/side hits (-50%) by Block minus Accuracy, 0.1% a point;
      // effective HP uses Defense, Crit Resist, Crit Damage Tolerance, Damage Tolerance, PvP Damage Tolerance; Status Resist and Evasion count.
      // The multiplier SIZES are still ASSUMPTIONS. General damage lines keep full value (the model keeps them in PvP).
      mult: { "PvE Damage Boost": 0, "Boss Damage Boost": 0, "PvE Attack": 0, "Boss Attack": 0, "PvE Penetration": 0, "Boss Penetration": 0,
        Accuracy: 1.5, "Damage Tolerance": 1.6, "PvP Damage Tolerance": 1.6, "PvP Damage Boost": 1.4, "Critical Hit Resist": 1.3, "Critical Damage Tolerance": 1.3,
        "Status Effect Resist": 1.4, "Move Speed": 1.3, Block: 1.2, Evasion: 1.2, Defense: 1.1, "Weapon Damage Tolerance": 1.3, "Perfect Resist": 1.2, "Double Resist": 1.2 },
      note: "Which stats count in PvP follows the Aion-2-tools model (a community simulator, experimental for PvP). How much more they count is our assumption; no source lists PvP Soul Binding lines per slot." },
    { id: "pve-dps", label: "PvE DPS", base: "pve", enabled: false, mult: {}, note: "Prepared, not tuned." },
    { id: "pve-tank", label: "PvE Tank", base: "pve", enabled: false, mult: {}, note: "Prepared, not tuned." },
    { id: "pve-support", label: "PvE Support", base: "pve", enabled: false, mult: {}, note: "Prepared, not tuned." },
    { id: "pvp-1v1", label: "PvP 1v1", base: "pvp", enabled: false, mult: {}, note: "Prepared, not tuned." },
    { id: "pvp-small", label: "PvP small scale", base: "pvp", enabled: false, mult: {}, note: "Prepared, not tuned." },
    { id: "pvp-large", label: "PvP large scale", base: "pvp", enabled: false, mult: {}, note: "Prepared, not tuned." },
  ],
  // Class multipliers: DERIVED from odealo (PvE, given as manastone stats, mapped onto Soul Binding lines). PvP: ASSUMPTION.
  classes: [
    { id: "ranger", name: "Ranger", weapon: "Bow", role: "Physical ranged DPS",
      mult: { pve: { "Weapon Damage Boost": 1.3, "Critical Damage Boost": 1.2, "Damage Boost": 1.2 }, pvp: { "Move Speed": 1.2, Accuracy: 1.1 } },
      notes: { pve: "odealo: Front Attack Damage Boost, Weapon Damage Boost, Crit/Damage Boost. Manastones: Front Attack > Weapon > Critical / Damage Boost.", pvp: "No Ranger-specific PvP source found; general PvP weights apply. Aion-2-tools assumes fewer attackers on ranged classes, so no extra survival weight." } },
    { id: "gladiator", name: "Gladiator", weapon: "Greatsword", role: "Melee / tank",
      mult: { pve: { "Double Chance": 1.3, "Critical Damage Boost": 1.2, "Weapon Damage Boost": 1.2, "Combat Speed": 1.2 }, pvp: { "Combat Speed": 1.2, Accuracy: 1.2, "Damage Tolerance": 1.15, "Critical Hit Resist": 1.15 } },
      notes: { pve: "odealo: Front Attack > Weapon / Critical / Damage Boost. gamerblurb: Combat Speed, Critical Hit, Attack, Multi-hit.", pvp: "gamerblurb: Crit and Combat Speed stay valuable; Accuracy, movement, Crit resist, CC resist and HP gain value. Aion-2-tools World PvP model (assumption-based): melee classes are hit by more players at once, so survival lines weigh a little more." } },
    { id: "templar", name: "Templar", weapon: "Longsword + shield", role: "Tank",
      mult: { pve: { "Double Chance": 1.3, "Critical Damage Boost": 1.2, "Weapon Damage Boost": 1.2 }, pvp: { "Damage Tolerance": 1.25, "Critical Hit Resist": 1.15 } },
      notes: { pve: "odealo: Front Attack > Weapon / Critical Damage Boost; HP, Defense or Accuracy if survival is the problem.", pvp: "No class-specific PvP source found. Aion-2-tools World PvP model (assumption-based): melee classes are hit by more players at once, so survival lines weigh a little more." } },
    { id: "assassin", name: "Assassin", weapon: "Daggers", role: "Melee DPS",
      mult: { pve: { "Double Chance": 1.3, "Critical Damage Boost": 1.3, "Weapon Damage Boost": 1.2 }, pvp: { "Critical Damage Boost": 1.2, "Damage Tolerance": 1.15 } },
      notes: { pve: "odealo: Back Attack > Weapon / Critical / Damage Boost.", pvp: "odealo names PvP Damage Boost mainly for burst builds such as Assassin. Aion-2-tools World PvP model (assumption-based): melee classes are hit by more players at once, so survival lines weigh a little more." } },
    { id: "chanter", name: "Chanter", weapon: "Staff", role: "Support / melee hybrid",
      mult: { pve: { "Double Chance": 1.3, "Weapon Damage Boost": 1.2 }, pvp: { "Damage Tolerance": 1.15 } },
      notes: { pve: "odealo: Double Chance, Front or Back Attack, Weapon Damage Boost.", pvp: "No class-specific PvP source found. Aion-2-tools World PvP model (assumption-based): melee classes are hit by more players at once, so survival lines weigh a little more." } },
    { id: "cleric", name: "Cleric", weapon: "Mace", role: "Healer",
      mult: { pve: { Attack: 1.3, "Weapon Damage Boost": 1.2, "Critical Damage Boost": 1.2 }, pvp: { "Damage Tolerance": 1.2 } },
      notes: { pve: "odealo: Attack, Cooldown Reduction, Weapon/Critical Damage Boost.", pvp: "No class-specific PvP source found." } },
    { id: "sorcerer", name: "Sorcerer", alt: "wizard", weapon: "Grimoire", role: "Magic ranged DPS",
      mult: { pve: { "Weapon Damage Boost": 1.3, "Critical Damage Boost": 1.2 }, pvp: { "Move Speed": 1.2 } },
      notes: { pve: "odealo: Weapon Damage Boost, Front/Critical Damage Boost, Cooldown Reduction.", pvp: "No class-specific PvP source found." } },
    { id: "spiritmaster", name: "Spiritmaster", alt: "summoner", weapon: "Orb", role: "Magic ranged DPS, pets",
      mult: { pve: { "Double Chance": 1.3, "Damage Boost": 1.2, "Critical Damage Boost": 1.2, Accuracy: 1.2 }, pvp: {} },
      notes: { pve: "odealo: Double Chance, damage multipliers, Crit and enough Accuracy.", pvp: "No class-specific PvP source found." } },
  ],
  score: {
    weights: { enhance: 0.35, lines: 0.4, bind: 0.15, stones: 0.1 }, // ASSUMPTION
    tiers: [["S+", 95], ["S", 88], ["A", 78], ["B", 65], ["C", 50], ["D", 0]], // ASSUMPTION
    // Order inferred from real manastone values (Common +6 < Rare +9 < Legend +13 < Unique +15).
    stoneGrade: { Common: 0.25, Rare: 0.5, Legend: 0.75, Unique: 1, Epic: 1 },
    tierSplit: { best: 0.66, good: 0.4 }, // ASSUMPTION: share of the top line value for Tier 1 / Tier 2
    bisItems: {},
  },
  // Cosmetic grade colours.
  grades: { Common: "#9aa4ad", Rare: "#4fc98d", Legend: "#4f9dff", Unique: "#e9b949", Special: "#b77cff", Epic: "#ff8a3d" },
};
