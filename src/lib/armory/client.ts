"use client";
// Browser-side import through our proxy (/api/aion/*). Field names: see engine/armory-map.ts.
import type { Character, Config, Gear } from "../types";
import { mapItem, rangesFrom } from "../engine/armory-map";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export class ArmoryError extends Error {}
export const rawLog: Json[] = [];

async function api(route: string, params: Record<string, unknown>): Promise<Json> {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null).map(([k, v]) => [k, String(v)]));
  const r = await fetch(`/api/aion/${route}?${qs}`, { cache: "no-store" });
  const b = await r.json().catch(() => ({ error: "No JSON from the proxy" }));
  if (!r.ok) { rawLog.push({ [route + " failed"]: b }); throw new ArmoryError(b.error || `HTTP ${r.status}`); }
  return b;
}

export const strip = (s: unknown) => String(s ?? "").replace(/<[^>]*>/g, "");

export async function loadServers(region: string) {
  const b = await api("servers", { region });
  const list = (b.serverList || Object.values(b).find(Array.isArray) || []) as Json[];
  return list.map(x => ({ id: String(x.serverId ?? x.id), name: strip(x.serverName ?? x.name ?? x.serverId) })).filter(x => x.id).sort((a, b) => a.name.localeCompare(b.name));
}

export interface Hit { id: string; name: string; serverId: number; serverName: string; level?: number; race?: number }
export async function search(region: string, name: string, serverId?: string): Promise<Hit[]> {
  rawLog.length = 0;
  const b = await api("search", { keyword: name.trim(), serverId, region });
  rawLog.push({ search: b });
  return ((b.list || []) as Json[]).map(x => {
    let id = String(x.characterId ?? ""); try { id = decodeURIComponent(id); } catch { /* keep */ }
    return { id, name: strip(x.name), serverId: x.serverId, serverName: x.serverName, level: x.level, race: x.race };
  }).filter(h => h.id);
}

export async function importCharacter(cfg: Config, region: string, h: Hit, onProgress?: (t: string) => void): Promise<{ char: Character; gear: Gear }> {
  const base = { characterId: h.id, serverId: h.serverId, region };
  onProgress?.("Loading character…");
  const info = await api("info", base).catch(() => null);
  if (info) rawLog.push({ info });
  const p = info?.profile || {};
  const char: Character = {
    name: p.characterName || h.name, cls: p.className || "", lvl: p.characterLevel ?? h.level ?? "", server: p.serverName || h.serverName, serverId: h.serverId, region,
    race: p.raceName || "", legion: p.regionName || undefined, cp: p.combatPower, img: p.profileImage || "", syncedAt: new Date().toISOString(), characterId: h.id,
    stats: info?.stat?.statList || [], titles: info?.title?.titleList || [], boards: info?.daevanion?.boardList || [], boardDetail: {},
  };
  onProgress?.("Loading equipment…");
  const eq = await api("equipment", base); rawLog.push({ equipment: eq });
  char.petwing = eq?.petwing || null;
  const known = new Set(cfg.slots.map(s => s.id));
  const pieces = ((eq?.equipment?.equipmentList || []) as Json[]).filter(x => known.has(x.slotPosName));
  const gear: Gear = {};
  let done = 0;
  const queue = [...pieces];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let x = queue.shift(); x; x = queue.shift()) {
      const d = await api("item", { ...base, id: x.id, slotPos: x.slotPos, enchantLevel: x.enchantLevel, exceedLevel: x.exceedLevel }).catch(() => null);
      if (d) rawLog.push({ [x.slotPosName]: d });
      const it = mapItem(x, d);
      const def = await api("itemdef", { id: x.id, enchantLevel: x.enchantLevel, region }).catch(() => null);
      if (def) { rawLog.push({ [x.slotPosName + " definition"]: def }); it.ranges = rangesFrom(def); }
      gear[x.slotPosName] = it;
      onProgress?.(`Loading gear ${++done}/${pieces.length}…`);
    }
  }));
  onProgress?.("Loading Daevanion…");
  await Promise.all(char.boards.map(async b => {
    const dd = await api("daevanion", { ...base, boardId: b.id }).catch(() => null); if (!dd) return;
    rawLog.push({ ["daevanion " + b.name]: dd });
    const counts = new Map<string, number>();
    for (const n of (dd.nodeList || []) as Json[]) if (n.open) for (const e of (n.effectList || []) as Json[]) { const t = String(e.desc ?? "").trim(); if (t) counts.set(t, (counts.get(t) || 0) + 1); }
    char.boardDetail[b.id] = [...counts].map(([t, n]) => ({ t, n })).sort((x, y) => y.n - x.n);
  }));
  return { char, gear };
}
