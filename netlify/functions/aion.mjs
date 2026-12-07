// Small read-only proxy to the public character data of the official AION 2 website.
// The browser cannot call plaync.com directly (CORS), so the page calls /api/<route> here.
// These endpoints are NOT an official, documented API: NCSoft can change them at any time.
// Endpoint list taken from community tools (governanceai.me/endpoints, github.com/nklsgod/AION-2-Character-Check);
// not verified by the author of this file.

const LANG = process.env.AION_LANG || "en-us";
const REGION = process.env.AION_REGION || ""; // unknown valid values; set if plaync requires it

const ROUTES = {
  search:    { url: "https://api-search.plaync.com/aion2global/search/v2/character", params: ["keyword", "serverId", "region", "page", "size", "localeInfo"], ttl: 240 },
  info:      { url: "https://aion2.plaync.com/api/character/info",                    params: ["characterId", "serverId", "region", "lang"], ttl: 240 },
  equipment: { url: "https://aion2.plaync.com/api/character/equipment",               params: ["characterId", "serverId", "region", "lang"], ttl: 240 },
  item:      { url: "https://aion2.plaync.com/api/character/equipment/item",          params: ["characterId", "serverId", "region", "lang", "id", "slotPos", "enchantLevel", "exceedLevel"], ttl: 600 },
  servers:   { url: `https://aion2.plaync.com/${LANG}/api/gameinfo/servers`,          params: ["region", "lang"], ttl: 86400 },
  classes:   { url: `https://aion2.plaync.com/${LANG}/api/gameinfo/classes`,          params: ["region", "lang"], ttl: 86400 },
};

const json = (status, body, ttl = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": ttl ? `public, max-age=60, s-maxage=${ttl}` : "no-store",
    },
  });

export default async (req) => {
  if (req.method !== "GET") return json(405, { error: "GET only" });
  const url = new URL(req.url);
  const name = url.pathname.split("/").filter(Boolean).pop();
  const route = ROUTES[name];
  if (!route) return json(404, { error: "unknown route", routes: Object.keys(ROUTES) });

  const out = new URL(route.url);
  for (const p of route.params) {
    const v = url.searchParams.get(p);
    if (v != null && v !== "" && v.length <= 200) out.searchParams.set(p, v);
  }
  if (route.params.includes("lang") && !out.searchParams.has("lang")) out.searchParams.set("lang", LANG.split("-")[0]);
  if (REGION && route.params.includes("region") && !out.searchParams.has("region")) out.searchParams.set("region", REGION);

  try {
    const r = await fetch(out, { headers: { accept: "application/json", "user-agent": "aion2-gear-advisor (fan tool)" } });
    const text = await r.text();
    let body;
    try { body = JSON.parse(text); } catch { body = { error: "upstream did not return JSON", status: r.status, sample: text.slice(0, 300) }; }
    return json(r.ok ? 200 : 502, r.ok ? body : { error: "upstream error", status: r.status, body }, r.ok ? route.ttl : 0);
  } catch (e) {
    return json(502, { error: "upstream unreachable", detail: String(e).slice(0, 200) });
  }
};

export const config = { path: "/api/*" };
