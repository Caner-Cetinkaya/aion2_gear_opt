// Read-only proxy to the public character data of the official AION 2 website (browsers can't call it directly: CORS).
// Not an official, documented API: endpoints and parameters come from community projects and may change.
// Only allow-listed routes and parameters are forwarded; responses are cached at the CDN.
import type { NextRequest } from "next/server";

const LOCALE = process.env.AION_LOCALE || "en-US";
const SITE_LANG = LOCALE.toLowerCase();
const REGIONS = new Set(["eu", "nae", "naw", "as", "la"]);
const DEFAULT_REGION = process.env.AION_REGION || "eu";
const CHAR = ["characterId", "serverId", "region", "lang"];

type Route = { url: string; params: string[]; fixed: Record<string, string>; ttl: number };
const ROUTES: Record<string, Route> = {
  search: { url: "https://api-search.plaync.com/aion2global/search/v2/character", params: ["keyword", "serverId", "region", "page", "size", "localeInfo"], fixed: { localeInfo: LOCALE, page: "1", size: "40" }, ttl: 120 },
  info: { url: "https://aion2.plaync.com/api/character/info", params: CHAR, fixed: { lang: LOCALE }, ttl: 240 },
  equipment: { url: "https://aion2.plaync.com/api/character/equipment", params: CHAR, fixed: { lang: LOCALE }, ttl: 240 },
  item: { url: "https://aion2.plaync.com/api/character/equipment/item", params: [...CHAR, "id", "slotPos", "enchantLevel", "exceedLevel"], fixed: { lang: LOCALE }, ttl: 600 },
  daevanion: { url: "https://aion2.plaync.com/api/character/daevanion/detail", params: [...CHAR, "boardId"], fixed: { lang: LOCALE }, ttl: 240 },
  itemdef: { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameconst/item`, params: ["id", "enchantLevel", "region", "lang"], fixed: { lang: LOCALE }, ttl: 86400 },
  servers: { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameinfo/servers`, params: ["region", "lang"], fixed: { lang: LOCALE.split("-")[0] }, ttl: 86400 },
};

const json = (status: number, body: unknown, ttl = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": ttl ? `public, max-age=60, s-maxage=${ttl}` : "no-store" },
  });

export async function GET(req: NextRequest, ctx: RouteContext<"/api/aion/[route]">) {
  const { route: name } = await ctx.params;
  const route = ROUTES[name];
  if (!route) return json(404, { error: "unknown route", routes: Object.keys(ROUTES) });
  const out = new URL(route.url);
  for (const p of route.params) {
    const v = req.nextUrl.searchParams.get(p);
    if (v != null && v !== "" && v.length <= 200) out.searchParams.set(p, v);
  }
  for (const [k, v] of Object.entries(route.fixed)) if (!out.searchParams.has(k)) out.searchParams.set(k, v);
  const region = (out.searchParams.get("region") || DEFAULT_REGION).toLowerCase();
  if (!REGIONS.has(region)) return json(400, { error: "region must be one of " + [...REGIONS].join(", ") });
  out.searchParams.set("region", region);
  try {
    const r = await fetch(out, { cache: "no-store", headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" } });
    const text = await r.text();
    let body: unknown;
    try { body = JSON.parse(text); } catch { body = { error: "upstream did not return JSON", status: r.status, sample: text.slice(0, 300) }; }
    return json(r.ok ? 200 : 502, r.ok ? body : { error: `upstream error ${r.status}`, status: r.status, upstream: out.pathname, body }, r.ok ? route.ttl : 0);
  } catch (e) {
    return json(502, { error: "upstream unreachable", detail: String(e).slice(0, 200) });
  }
}
