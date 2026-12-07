// Aion 2 Gear Advisor engine: config, mapping of official armory data, and advice. No DOM here, so it can be tested in Node.
(function (root) {
  "use strict";

  // Slot keys are the official slotPosName values. "lines" = wanted Soul Binding lines on that slot, best first,
  // using the in-game names. Source: gameplay.tips "Ideal Stat Lines" (PvE/raid focus), names aligned to the
  // official armory data. "Skill" stands for a skill line (passive on armour, active on weapon/rings).
  // Slot weights "w" are ASSUMPTIONS.
  const DEFAULT_CONFIG = {
    version: 2,
    rollChance: { "Damage Boost": "~2-3%", "Combat Speed": "~2-4%", "Weapon Damage Boost": "~4%", "Might": "~2-5%", "Multi-hit Chance": "~5%", "Precision": "~2-6%", "Attack": "~4-8%", "Double Chance": "~1%", "Attack increase": "~1%", "Perfect Chance": "~1%", "Critical Damage Boost": "~3%", "Damage Tolerance": "~3%", "Move Speed": "~2-3%", "Accuracy": "~6%" },
    slots: [
      { id: "MainHand",  name: "Weapon",   group: "Weapons",     w: 3,   lines: ["Damage Boost", "Combat Speed", "Weapon Damage Boost", "Might", "Multi-hit Chance", "Precision", "Attack", "Skill"] },
      { id: "SubHand",   name: "Guard",    group: "Weapons",     w: 2,   lines: ["Damage Boost", "Combat Speed", "Weapon Damage Boost", "Might", "Multi-hit Chance", "Precision", "Attack", "Skill"] },
      { id: "Helmet",    name: "Helmet",   group: "Armour",      w: 1,   lines: ["Double Chance", "Attack increase", "Attack", "Skill"] },
      { id: "Shoulder",  name: "Shoulder", group: "Armour",      w: 1,   lines: ["Double Chance", "Critical Damage Boost", "Attack", "Skill"] },
      { id: "Torso",     name: "Chest",    group: "Armour",      w: 1.2, lines: ["Perfect Chance", "Damage Boost", "Attack", "Skill"] },
      { id: "Pants",     name: "Pants",    group: "Armour",      w: 1.1, lines: ["Attack increase", "Perfect Chance", "Damage Tolerance", "Attack", "Skill"] },
      { id: "Gloves",    name: "Gloves",   group: "Armour",      w: 1,   lines: ["Perfect Chance", "Combat Speed", "Attack", "Skill"] },
      { id: "Boots",     name: "Shoes",    group: "Armour",      w: 1,   lines: ["Perfect Chance", "Move Speed", "Attack", "Skill"] },
      { id: "Cape",      name: "Cloak",    group: "Armour",      w: 1,   lines: ["Double Chance", "Attack increase", "Perfect Chance", "Attack", "Skill"] },
      { id: "Necklace",  name: "Necklace", group: "Accessories", w: 0.9, lines: ["Combat Speed", "Might", "Attack", "Skill", "Accuracy"] },
      { id: "Earring1",  name: "Earring 1", group: "Accessories", w: 0.8, lines: ["Move Speed", "Might", "Precision", "Attack", "Skill", "Accuracy"] },
      { id: "Earring2",  name: "Earring 2", group: "Accessories", w: 0.8, lines: ["Move Speed", "Might", "Precision", "Attack", "Skill", "Accuracy"] },
      { id: "Ring1",     name: "Ring 1",   group: "Accessories", w: 0.8, lines: ["Might", "Precision", "Attack", "Skill"] },
      { id: "Ring2",     name: "Ring 2",   group: "Accessories", w: 0.8, lines: ["Might", "Precision", "Attack", "Skill"] },
      { id: "Bracelet1", name: "Bracelet 1", group: "Accessories", w: 0.6, lines: [] },
      { id: "Bracelet2", name: "Bracelet 2", group: "Accessories", w: 0.6, lines: [] },
      { id: "Belt",      name: "Belt",     group: "Other",       w: 0.3, lines: [] },
      { id: "Amulet",    name: "Amulet",   group: "Other",       w: 0.3, lines: [] },
      { id: "Rune1",     name: "Rune 1",   group: "Other",       w: 0.3, lines: [] },
      { id: "Rune2",     name: "Rune 2",   group: "Other",       w: 0.3, lines: [] },
      { id: "Arcana1",   name: "Arcana 1", group: "Arcana",      w: 0.5, lines: [] },
      { id: "Arcana2",   name: "Arcana 2", group: "Arcana",      w: 0.5, lines: [] },
      { id: "Arcana3",   name: "Arcana 3", group: "Arcana",      w: 0.5, lines: [] },
      { id: "Arcana4",   name: "Arcana 4", group: "Arcana",      w: 0.5, lines: [] },
      { id: "Arcana5",   name: "Arcana 5", group: "Arcana",      w: 0.5, lines: [] }
    ],
    modes: {
      pve: { label: "PvE", mult: {}, src: "No general change." },
      pvp: { label: "PvP", mult: { "Accuracy": 1.6, "Damage Tolerance": 1.6, "Move Speed": 1.4, "Status Effect Resist": 1.4, "Critical Hit Resist": 1.3, "Skill": 0.8 },
             src: "PvP weights are ASSUMPTIONS from general advice (accuracy vs evasion/block, status resist, tolerance). No source gives PvP lines per slot." }
    },
    classes: [
      { id: "gladiator", name: "Gladiator", weapon: "Greatsword", role: "Melee / tank",
        pve: { "Double Chance": 1.3, "Critical Damage Boost": 1.2, "Weapon Damage Boost": 1.2, "Combat Speed": 1.2 }, pvp: { "Combat Speed": 1.2, "Accuracy": 1.2 },
        notes: { pve: "Manastones: Front Attack > Weapon / Critical / Damage Boost (odealo). gamerblurb names Combat Speed, Critical Hit, Attack, Multi-hit for PvE.", pvp: "gamerblurb: keep Crit and Combat Speed; Accuracy, movement, Crit resist, CC resist and HP gain value." } },
      { id: "templar", name: "Templar", weapon: "Longsword + shield", role: "Tank",
        pve: { "Double Chance": 1.3, "Critical Damage Boost": 1.2, "Weapon Damage Boost": 1.2 }, pvp: { "Damage Tolerance": 1.2 },
        notes: { pve: "Manastones: Front Attack > Weapon / Critical Damage Boost (odealo). If you die: HP, Defense or Accuracy. Tank stones: Block > Defense > HP (metabot).", pvp: "No class-specific PvP source found." } },
      { id: "assassin", name: "Assassin", weapon: "Daggers", role: "Melee DPS",
        pve: { "Double Chance": 1.3, "Critical Damage Boost": 1.3, "Weapon Damage Boost": 1.2 }, pvp: { "Critical Damage Boost": 1.2 },
        notes: { pve: "Manastones: Back Attack > Weapon / Critical / Damage Boost (odealo).", pvp: "PvP Damage Boost is named for burst builds such as Assassin (odealo)." } },
      { id: "ranger", name: "Ranger", weapon: "Bow", role: "Physical ranged DPS",
        pve: { "Weapon Damage Boost": 1.3, "Critical Damage Boost": 1.2, "Damage Boost": 1.2 }, pvp: { "Move Speed": 1.2 },
        notes: { pve: "Manastones: Front Attack > Weapon > Critical / Damage Boost (odealo).", pvp: "No class-specific PvP source found." } },
      { id: "chanter", name: "Chanter", weapon: "Staff", role: "Support / melee hybrid",
        pve: { "Double Chance": 1.3, "Weapon Damage Boost": 1.2 }, pvp: {},
        notes: { pve: "Manastones: Front/Back Attack > Weapon Damage Boost (odealo). Support stones: HP and Defense (metabot).", pvp: "No class-specific PvP source found." } },
      { id: "cleric", name: "Cleric", weapon: "Mace", role: "Healer",
        pve: { "Attack": 1.3, "Weapon Damage Boost": 1.2, "Critical Damage Boost": 1.2 }, pvp: { "Damage Tolerance": 1.2 },
        notes: { pve: "Odealo: Attack, Cooldown Reduction, Weapon/Critical Damage Boost.", pvp: "No class-specific PvP source found." } },
      { id: "sorcerer", name: "Sorcerer", alt: "wizard", weapon: "Grimoire", role: "Magic ranged DPS",
        pve: { "Weapon Damage Boost": 1.3, "Critical Damage Boost": 1.2 }, pvp: { "Move Speed": 1.2 },
        notes: { pve: "Odealo: Weapon Damage Boost, Front/Critical Damage Boost, Cooldown Reduction.", pvp: "No class-specific PvP source found." } },
      { id: "spiritmaster", name: "Spiritmaster", alt: "summoner", weapon: "Orb", role: "Magic ranged DPS",
        pve: { "Double Chance": 1.3, "Damage Boost": 1.2, "Critical Damage Boost": 1.2, "Accuracy": 1.2 }, pvp: {},
        notes: { pve: "Odealo: Double Chance, damage multipliers, Crit and enough Accuracy.", pvp: "No class-specific PvP source found." } }
    ],
    // Score = weighted share of what this item can still gain. Weights and tier cut-offs are ASSUMPTIONS (editable).
    score: { weights: { enhance: 0.35, lines: 0.40, bind: 0.15, stones: 0.10 },
             tiers: [["S+", 95], ["S", 88], ["A", 78], ["B", 65], ["C", 50], ["D", 0]],
             stoneGrade: { Common: 0.25, Rare: 0.5, Legend: 0.75, Unique: 1, Epic: 1 },
             bisItems: {} },
    classNote: "Class multipliers are DERIVED: odealo gives PvE priorities mostly as manastone stats; they are mapped onto matching Soul Binding lines.",
    // Order inferred from manastone values in real data (Common +6 < Rare +9 < Legend +13 < Unique +15). Colours are cosmetic.
    grades: { Common: "#9aa4ad", Rare: "#4fc98d", Legend: "#4f9dff", Unique: "#f2b33d", Special: "#b77cff", Epic: "#ff7a3d" }
  };

  const num = v => { const n = parseFloat(String(v ?? "").replace(/[^\d.\-]/g, "")); return isNaN(n) ? 0 : n; };

  // One worn piece from /equipment (entry) plus its /equipment/item detail (may be null).
  function mapItem(entry, detail) {
    const d = detail || {};
    const lines = (Array.isArray(d.subStats) ? d.subStats : []).map(x => ({ n: String(x.name ?? ""), v: String(x.value ?? ""), added: !!x.added }));
    const skills = (Array.isArray(d.subSkills) ? d.subSkills : []).map(x => ({ n: "Skill", label: String(x.name ?? "Skill"), v: "Lv " + (x.level ?? "?"), added: !!x.added, icon: x.icon || "" }));
    return {
      slot: entry.slotPosName,
      name: String(entry.name ?? d.name ?? ""),
      icon: String(entry.icon ?? d.icon ?? ""),
      grade: String(entry.grade ?? d.grade ?? ""),
      category: String(d.categoryName ?? ""),
      ilvl: d.level != null ? num(d.level) : null,
      enc: num(entry.enchantLevel), exc: num(entry.exceedLevel),
      maxE: d.maxEnchantLevel != null ? num(d.maxEnchantLevel) : null,
      maxX: d.maxExceedEnchantLevel != null ? num(d.maxExceedEnchantLevel) : 0,
      bind: d.soulBindRate != null ? num(d.soulBindRate) : null,
      random: d.subStatRandom !== false,
      lineCount: d.subStatCount != null ? num(d.subStatCount) : null,
      lines: lines.concat(skills),
      stones: (Array.isArray(d.magicStoneStat) ? d.magicStoneStat : []).map(x => ({ n: String(x.name ?? ""), v: String(x.value ?? ""), grade: String(x.grade ?? "") })),
      stoneSlots: d.magicStoneSlotCount != null ? num(d.magicStoneSlotCount) : null,
      pvp: (Array.isArray(d.surpassStats) ? d.surpassStats : []).map(x => ({ n: String(x.name ?? ""), v: String(x.value ?? "") })),
      ranges: {},
      detail: !!detail
    };
  }

  function matchClass(cfg, className) {
    const c = String(className || "").toLowerCase();
    return c ? cfg.classes.find(k => c === k.id || c === k.name.toLowerCase() || c === (k.alt || "")) : undefined;
  }

  function lineValue(cfg, slotCfg, cls, mode, stat) {
    const L = slotCfg.lines || [];
    const i = L.findIndex(s => s.toLowerCase() === String(stat).toLowerCase());
    if (i < 0) { // not on the slot's list: only counts if the mode values it (e.g. PvP resist lines). ASSUMPTION.
      const mm = cfg.modes[mode]?.mult?.[Object.keys(cfg.modes[mode]?.mult || {}).find(k => k.toLowerCase() === String(stat).toLowerCase())];
      return mm ? 0.3 * mm : 0; }
    const m = (cfg.modes[mode]?.mult?.[L[i]] ?? 1) * (cls?.[mode]?.[L[i]] ?? 1);
    return ((L.length - i) / L.length) * m;
  }

  // gear: { [slotId]: mapped item }. Returns { enhance: [...], reroll: [...] } best first.
  function advise(cfg, gear, clsId, mode) {
    const cls = cfg.classes.find(c => c.id === clsId) || cfg.classes[0];
    const enhance = [], reroll = [];
    for (const s of cfg.slots) {
      const it = gear[s.id]; if (!it) continue;
      const maxE = it.maxE ?? 15, maxX = it.maxX ?? 0, top = maxE + maxX;
      const lvl = Math.min(it.enc, maxE) + Math.min(it.exc, maxX);
      if (top > 0 && lvl < top) {
        const next = it.enc < maxE ? `+${it.enc} → +${it.enc + 1}` : `Breakthrough ${it.exc} → ${it.exc + 1}`;
        const why = [`${lvl} of ${top} levels`, `slot weight ${s.w}`];
        if (it.enc >= maxE) why.push("past +" + maxE + ": breakthrough level");
        enhance.push({ slot: s.id, name: s.name, item: it.name, next, why: why.join(" · "), score: (s.w || 1) * (top - lvl) / top });
      }
      if (!it.random || !s.lines.length || !it.lines.length) continue;
      const own = it.lines.filter(l => !l.added);
      const have = own.map(l => l.n.toLowerCase());
      const missing = s.lines.filter(t => t !== "Skill" && !have.includes(t.toLowerCase()))
        .map(t => ({ t, v: lineValue(cfg, s, cls, mode, t) })).sort((a, b) => b.v - a.v);
      // Unwanted lines (not on the slot's list) are rerolled first, each aiming at the next best missing line.
      // If all lines are wanted, only the weakest one is suggested, and only when the best missing line is clearly better.
      const scored = own.map(l => ({ l, v: lineValue(cfg, s, cls, mode, l.n) }));
      const bad = scored.filter(x => x.v === 0);
      const picks = bad.length ? bad : scored.filter(x => missing[0] && missing[0].v - x.v > 0.5).sort((a, b) => a.v - b.v).slice(0, 1);
      let flagged = 0;
      picks.forEach((x, i) => {
        const tgt = missing[Math.min(i, missing.length - 1)]; if (!tgt) return;
        flagged++;
        reroll.push({ slot: s.id, name: s.name, item: it.name, line: x.l.label || x.l.n, value: x.l.v, target: tgt.t, chance: cfg.rollChance[tgt.t] || "", bad: x.v === 0, score: (s.w || 1) * (tgt.v - x.v) * (x.v === 0 ? 1 : 0.5) });
      });
      if (!flagged && it.bind != null && it.bind < 100)
        reroll.push({ slot: s.id, name: s.name, item: it.name, bindNext: true, bind: it.bind, score: 0.05 * (s.w || 1) });
    }
    enhance.sort((a, b) => b.score - a.score);
    reroll.sort((a, b) => b.score - a.score);
    return { enhance, reroll, cls };
  }

  const tierOf = (cfg, pct) => (cfg.score?.tiers || [["S+",95],["S",88],["A",78],["B",65],["C",50],["D",0]]).find(([, min]) => pct >= min)?.[0] || "D";

  // 0-100 score for one piece, with its parts, so the page can explain it.
  function scoreItem(cfg, slotCfg, it, cls, mode) {
    const W = cfg.score?.weights || { enhance: .35, lines: .4, bind: .15, stones: .1 };
    const parts = {};
    if (!it.detail && it.icon) return { pct: null, tier: "?", parts, maxed: false, bisItem: null }; // imported but details failed
    const maxE = it.maxE ?? 15, maxX = it.maxX ?? 0;
    parts.enhance = (maxE + maxX) ? (Math.min(it.enc, maxE) + Math.min(it.exc, maxX)) / (maxE + maxX) : 1;
    const own = it.lines.filter(l => !l.added);
    if (it.random && slotCfg.lines.length && own.length) {
      const vals = own.map(l => lineValue(cfg, slotCfg, cls, mode, l.n));
      const ideal = slotCfg.lines.map(t => lineValue(cfg, slotCfg, cls, mode, t)).sort((a, b) => b - a);
      // "Skill" may appear on several lines; the ideal assumes the best distinct wanted lines.
      const best = ideal.slice(0, own.length).reduce((a, b) => a + b, 0);
      parts.lines = best ? Math.min(1, vals.reduce((a, b) => a + b, 0) / best) : 1;
    }
    if (it.bind != null && it.random) parts.bind = Math.min(1, it.bind / 100);
    if (it.stoneSlots) {
      const G = cfg.score?.stoneGrade || {};
      parts.stones = it.stones.reduce((a, m) => a + (G[m.grade] ?? 0.5), 0) / it.stoneSlots;
    }
    let sum = 0, wsum = 0;
    for (const [k, v] of Object.entries(parts)) { sum += v * (W[k] || 0); wsum += W[k] || 0; }
    const pct = wsum ? Math.round(sum / wsum * 100) : 0;
    const bisList = cfg.score?.bisItems?.[slotCfg.id] || [];
    const linesPerfect = parts.lines == null || parts.lines >= 0.999;
    const maxed = parts.enhance >= 1 && linesPerfect && (parts.bind == null || parts.bind >= 1);
    return { pct, tier: tierOf(cfg, pct), parts, maxed, bisItem: bisList.length ? bisList.includes(it.name) : null };
  }

  // Rough roll chance per try as a number (midpoint of "~2-3%"). Source: gameplay.tips, per stat, not per slot pool.
  const chanceNum = (cfg, stat) => { const m = String(cfg.rollChance?.[stat] ?? "").match(/([\d.]+)(?:\s*-\s*([\d.]+))?/); return m ? (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) : 0; };

  // Reroll plan for one piece: which lines to reroll, what to aim for, chance per try, expected score range after.
  function planItem(cfg, slotCfg, it, cls, mode) {
    const now = scoreItem(cfg, slotCfg, it, cls, mode);
    if (!it.random || !slotCfg.lines.length || now.pct == null) return null;
    const own = it.lines.filter(l => !l.added);
    const have = new Set(own.map(l => l.n.toLowerCase()));
    const val = t => lineValue(cfg, slotCfg, cls, mode, t);
    const wanted = slotCfg.lines.filter(t => t !== "Skill" && !have.has(t.toLowerCase())).map(t => ({ t, v: val(t), c: chanceNum(cfg, t) })).sort((a, b) => b.v - a.v);
    if (!wanted.length) return { now, steps: [], tiers: { best: [], good: [], fine: [] }, low: now.pct, high: now.pct, bindNext: it.bind != null && it.bind < 100 };
    const top = wanted[0].v;
    const tiers = { best: wanted.filter(w => w.v >= top * 0.66), good: wanted.filter(w => w.v < top * 0.66 && w.v >= top * 0.4), fine: wanted.filter(w => w.v < top * 0.4) };
    const accept = tiers.best.concat(tiers.good);
    const scored = own.map(l => ({ l, v: val(l.n) }));
    const bad = scored.filter(x => x.v === 0);
    const picks = (bad.length ? bad : scored.filter(x => top - x.v > 0.5).sort((a, b) => a.v - b.v).slice(0, 1)).filter(x => accept.some(a => a.v > x.v)).slice(0, accept.length);
    const total = accept.reduce((a, w) => a + w.c, 0);
    const steps = picks.map((x, i) => ({ line: x.l.label || x.l.n, value: x.l.v, wanted: x.v > 0,
      targets: accept.filter(a => a.v > x.v).map(a => a.t), chance: Math.round(total * (accept.length - i) / accept.length * 10) / 10 }));
    // Score range after the rerolls: worst accepted vs best possible outcome, Soul Bind unchanged.
    const sim = pickFn => { const lines = it.lines.slice(); picks.forEach((x, i) => { const k = lines.indexOf(x.l); const tg = pickFn(i); if (k >= 0 && tg) lines[k] = { n: tg.t, v: "", added: false }; }); return scoreItem(cfg, slotCfg, { ...it, lines }, cls, mode).pct; };
    const high = sim(i => accept[i]), low = sim(i => accept[Math.max(0, accept.length - 1 - i)]);
    return { now, steps, tiers, low: Math.min(low, high), high: Math.max(low, high), bindNext: it.bind != null && it.bind < 100,
             after: tierOf(cfg, Math.max(low, high)), afterLow: tierOf(cfg, Math.min(low, high)) };
  }

  // Best-effort: find {name -> {min,max}} of rolled stats in an item definition (gameconst/item). Field names are not confirmed,
  // so this looks for any object that has a name and a max value.
  function rangesFrom(def) {
    const out = {};
    const walk = (o, d) => { if (!o || typeof o !== "object" || d > 6) return;
      if (Array.isArray(o)) return o.forEach(x => walk(x, d + 1));
      const n = o.name ?? o.statName, mx = o.maxValue ?? o.max ?? o.valueMax;
      if (typeof n === "string" && mx != null && num(mx) > 0) { const prev = out[n]; const r = { min: num(o.minValue ?? o.min ?? 0), max: num(mx) }; if (!prev || r.max > prev.max) out[n] = r; }
      Object.values(o).forEach(v => walk(v, d + 1)); };
    walk(def, 0); return out;
  }

  // Per-line verdict for the UI: wanted tier (best/good/fine), bad (reroll), extra, or fixed; plus quality vs. max roll when known.
  function lineInfo(cfg, slotCfg, it, cls, mode) {
    const vals = slotCfg.lines.map(t => lineValue(cfg, slotCfg, cls, mode, t)).filter(v => v > 0);
    const top = Math.max(0, ...vals);
    return it.lines.map(l => {
      const r = it.ranges?.[l.n];
      const quality = r && r.max ? Math.min(1, num(l.v) / r.max) : null;
      if (l.added) return { state: "extra", quality, max: r?.max };
      if (!it.random || !slotCfg.lines.length) return { state: "fixed", quality, max: r?.max };
      const v = lineValue(cfg, slotCfg, cls, mode, l.n);
      const state = v === 0 ? "bad" : v >= top * 0.66 ? "best" : v >= top * 0.4 ? "good" : "fine";
      return { state, quality, max: r?.max };
    });
  }

  // The ideal set of lines for this piece: the best N wanted lines, N = the item's own line count.
  function idealLines(cfg, slotCfg, it, cls, mode) {
    if (!it.random || !slotCfg.lines.length) return null;
    const n = it.lineCount || it.lines.filter(l => !l.added).length || 4;
    const ranked = slotCfg.lines.map(t => ({ t, v: lineValue(cfg, slotCfg, cls, mode, t) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const pickList = []; for (const x of ranked) { if (pickList.length >= n) break; pickList.push(x); }
    const own = it.lines.filter(l => !l.added);
    const lines = pickList.map(x => { const mine = own.find(l => l.n.toLowerCase() === x.t.toLowerCase()); return { t: x.t, have: !!mine, v: mine?.label ? mine.label + " " + mine.v : mine?.v ?? "", max: it.ranges?.[x.t]?.max }; });
    return { lines, have: lines.filter(l => l.have).length, n: lines.length };
  }

  // All pieces with a reroll plan, biggest weighted gain first.
  function upQueue(cfg, gear, clsId, mode) {
    const cls = cfg.classes.find(c => c.id === clsId) || cfg.classes[0];
    const q = [];
    for (const s of cfg.slots) { const it = gear[s.id]; if (!it) continue;
      const p = planItem(cfg, s, it, cls, mode); if (!p || !p.steps.length) continue;
      const gain = ((p.low + p.high) / 2 - p.now.pct) * (s.w || 1) * Math.min(1, Math.sqrt((p.steps[0].chance || 0) / 5));
      q.push({ slot: s.id, name: s.name, item: it, plan: p, gain }); }
    return q.sort((a, b) => b.gain - a.gain);
  }

  // The piece whose reroll plan gains the most (by slot weight).
  function upNext(cfg, gear, clsId, mode) {
    const cls = cfg.classes.find(c => c.id === clsId) || cfg.classes[0];
    let best = null;
    for (const s of cfg.slots) { const it = gear[s.id]; if (!it) continue;
      const p = planItem(cfg, s, it, cls, mode); if (!p || !p.steps.length) continue;
      // Long shots count less: scaled by the first step's chance per try (5% or more = full). ASSUMPTION.
      const gain = ((p.low + p.high) / 2 - p.now.pct) * (s.w || 1) * Math.min(1, Math.sqrt((p.steps[0].chance || 0) / 5));
      if (!best || gain > best.gain) best = { slot: s.id, name: s.name, item: it, plan: p, gain }; }
    return best;
  }

  function scoreGear(cfg, gear, clsId, mode) {
    const cls = cfg.classes.find(c => c.id === clsId) || cfg.classes[0];
    const items = {}; let sum = 0, w = 0;
    for (const s of cfg.slots) {
      const it = gear[s.id]; if (!it) continue;
      const sc = scoreItem(cfg, s, it, cls, mode); items[s.id] = sc;
      if (sc.pct == null) continue;
      sum += sc.pct * (s.w ?? 1); w += s.w ?? 1;
    }
    const pct = w ? Math.round(sum / w) : 0;
    return { pct, tier: tierOf(cfg, pct), items };
  }

  root.GearEngine = { DEFAULT_CONFIG, mapItem, matchClass, lineValue, advise, scoreItem, scoreGear, planItem, upNext, upQueue, lineInfo, idealLines, rangesFrom, num };
})(typeof globalThis !== "undefined" ? globalThis : this);
