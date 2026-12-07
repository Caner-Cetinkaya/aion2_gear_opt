// Regression test: every stat line the official armory returns must come out of mapItem unchanged, in order, on the right slot.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mapItem } from "../src/lib/engine/armory-map";
import { DEMO } from "../src/lib/data/demo";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const fx = JSON.parse(readFileSync(new URL("./fixtures/armory-ranger.json", import.meta.url), "utf8")) as { equipmentList: Json[]; details: Record<string, Json> };
const expected = (d: Json) => [
  ...(d.subStats || []).map((x: Json) => `${x.name}=${x.value}`),
  ...(d.subSkills || []).map((x: Json) => `${x.name}=Lv ${x.level}`),
];
const got = (it: ReturnType<typeof mapItem>) => it.lines.map(l => `${l.label || l.n}=${l.v}`);

for (const [slot, d] of Object.entries(fx.details)) {
  const entry = fx.equipmentList.find(e => e.slotPosName === slot)!;
  test(`mapItem keeps every line of ${slot}`, () => {
    const it = mapItem(entry, d);
    assert.equal(it.slot, slot);
    assert.equal(it.name, entry.name);
    assert.deepEqual(got(it), expected(d));
    assert.deepEqual(it.lines.map(l => l.added), [...(d.subStats || []), ...(d.subSkills || [])].map((x: Json) => !!x.added));
    assert.equal(it.bind, d.soulBindRate != null ? Number(d.soulBindRate) : null);
    assert.deepEqual(it.stones.map(s => `${s.n}=${s.v}`), (d.magicStoneStat || []).map((x: Json) => `${x.name}=${x.value}`));
    assert.deepEqual(it.extra, [], "no unknown fields should be turned into lines for regular gear");
  });
}

test("two items with the same id (Ring1/Ring2) keep their own lines", () => {
  const r1 = mapItem(fx.equipmentList.find(e => e.slotPosName === "Ring1")!, fx.details.Ring1);
  const r2 = mapItem(fx.equipmentList.find(e => e.slotPosName === "Ring2")!, fx.details.Ring2);
  assert.equal(r1.id, r2.id);
  assert.notDeepEqual(got(r1), got(r2));
});

test("demo profile shows exactly the armory lines per slot", () => {
  for (const [slot, d] of Object.entries(fx.details)) assert.deepEqual(got(DEMO.gear[slot]), expected(d), slot);
});

test("character data is never cached at the CDN; cached routes vary on the query string", async () => {
  const { ROUTES, cacheHeaders } = await import("../src/lib/armory/proxy-config");
  for (const r of ["info", "equipment", "item", "daevanion"]) assert.equal(ROUTES[r].ttl, 0, r);
  assert.equal(cacheHeaders(0)["cache-control"], "no-store");
  for (const [name, r] of Object.entries(ROUTES)) if (r.ttl) assert.equal(cacheHeaders(r.ttl)["netlify-vary"], "query", name);
});
