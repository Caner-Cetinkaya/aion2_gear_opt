// Shared by the proxy route and its tests.
const LOCALE = process.env.AION_LOCALE || "en-US";
const SITE_LANG = LOCALE.toLowerCase();
export const REGIONS = new Set(["eu", "nae", "naw", "as", "la"]);
export const DEFAULT_REGION = process.env.AION_REGION || "eu";
const CHAR = ["characterId", "serverId", "region", "lang"];

type Route = { url: string; params: string[]; fixed: Record<string, string>; ttl: number };
export const ROUTES: Record<string, Route> = {
  search: { url: "https://api-search.plaync.com/aion2global/search/v2/character", params: ["keyword", "serverId", "region", "page", "size", "localeInfo"], fixed: { localeInfo: LOCALE, page: "1", size: "40" }, ttl: 120 },
  info: { url: "https://aion2.plaync.com/api/character/info", params: CHAR, fixed: { lang: LOCALE }, ttl: 0 },
  equipment: { url: "https://aion2.plaync.com/api/character/equipment", params: CHAR, fixed: { lang: LOCALE }, ttl: 0 },
  item: { url: "https://aion2.plaync.com/api/character/equipment/item", params: [...CHAR, "id", "slotPos", "enchantLevel", "exceedLevel"], fixed: { lang: LOCALE }, ttl: 0 },
  daevanion: { url: "https://aion2.plaync.com/api/character/daevanion/detail", params: [...CHAR, "boardId"], fixed: { lang: LOCALE }, ttl: 0 },
  itemdef: { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameconst/item`, params: ["id", "enchantLevel", "region", "lang"], fixed: { lang: LOCALE }, ttl: 86400 },
  servers: { url: `https://aion2.plaync.com/${SITE_LANG}/api/gameinfo/servers`, params: ["region", "lang"], fixed: { lang: LOCALE.split("-")[0] }, ttl: 86400 },
};

// Netlify's CDN ignores the query string in its cache key unless told otherwise (Netlify-Vary: query).
// Without it, every /api/aion/item?... call got the first cached item back, so stat lines landed on the wrong slots.
// Character data (ttl 0) is never cached at the CDN at all; only static lists (servers, item definitions, search) are.
export function cacheHeaders(ttl: number): Record<string, string> {
  return ttl
    ? { "cache-control": `public, max-age=60, s-maxage=${ttl}`, "netlify-vary": "query" }
    : { "cache-control": "no-store", "netlify-cdn-cache-control": "no-store" };
}

