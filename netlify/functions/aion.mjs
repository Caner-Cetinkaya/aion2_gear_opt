// Small read-only proxy to the public character data of the official AION 2 website.
// The browser cannot call plaync.com directly (CORS), so the page calls /api/<route> here.
// These endpoints are NOT an official, documented API: NCSoft can change them at any time.
// Endpoint list taken from community tools (governanceai.me/endpoints, github.com/nklsgod/AION-2-Character-Check);
// not verified by the author of this file.

// Parameter values below come from community projects (e.g. nicholascostadev/aion-companion-public,
// jonboy648/aion2-companion, XardasDark/Dark-Cogs), not from NCSoft documentation.
const LOCALE = process.env.AION_LOCALE || "en-US";           // lang / localeInfo for character data
const SITE_LANG = LOCALE.toLowerCase();                       // path prefix for gameinfo, e.g. en-us
const REGIONS = new Set(["eu", "nae", "naw", "as", "la"]);  // region is required by plaync
const DEFAULT_REGION = process.env.AION_REGION || "eu";

const CHAR = ["characterId", "serverId", "region", "lang"];
const ROUTES = {
  search:    { url: "https://api-search.plaync.com/aion2global/search/v2/character", params: ["keyword", "serverId", "region", "page", "size", "localeInfo"], fixed: { localeInfo: LOCALE, page: "1", size: "40" }, ttl: 120 },
  info:      { url: "https://aion2.plaync.com/api/character/info",           params: CHAR, fixed: { lang: LOCALE }, ttl: 240 },
  equipment: { url: "https://aion2.plaync.com/api/character/equipment",      params: CHAR, fixed: { lang: LOCALE }, ttl: 240 },
  item:      { url: "https://aion2.plaync.com/api/character/equipment/item", params: [...CHAR, "id", "slotPos", "enchantLevel", "exceedLevel"], fixed: { lang: LOCALE }, ttl: 600 },
  daevanion: { url: "https://aion2.plaync.com/api/character/daevanion/detail", params: [...CHAR, "boardId"], fixed: { lang: LOCALE }, ttl: 240 },
  // Static item definition (no character). Community notes say it carries the range each rolled stat can have; field names unverified.
  itemdef:   { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameconst/item`, params: ["id", "enchantLevel", "region", "lang"], fixed: { lang: LOCALE }, ttl: 86400 },
  servers:   { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameinfo/servers`, params: ["region", "lang"], fixed: { lang: LOCALE.split("-")[0] }, ttl: 86400 },
  classes:   { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameinfo/classes`, params: ["region", "lang"], fixed: { lang: LOCALE.split("-")[0] }, ttl: 86400 },
  pcdata:    { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameinfo/pcdata`,  params: ["region", "lang"], fixed: { lang: LOCALE.split("-")[0] }, ttl: 86400 },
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
  for (const [k, v] of Object.entries(route.fixed || {})) if (!out.searchParams.has(k)) out.searchParams.set(k, v);
  const region = (out.searchParams.get("region") || DEFAULT_REGION).toLowerCase();
  if (!REGIONS.has(region)) return json(400, { error: "region must be one of " + [...REGIONS].join(", ") });
  out.searchParams.set("region", region);

  try {
    const r = await fetch(out, { headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" } });
    const text = await r.text();
    let body;
    try { body = JSON.parse(text); } catch { body = { error: "upstream did not return JSON", status: r.status, sample: text.slice(0, 300) }; }
    return json(r.ok ? 200 : 502, r.ok ? body : { error: `upstream error ${r.status}`, status: r.status, upstream: out.pathname, body }, r.ok ? route.ttl : 0);
  } catch (e) {
    return json(502, { error: "upstream unreachable", detail: String(e).slice(0, 200) });
  }
};

export const config = { path: "/api/*" };
