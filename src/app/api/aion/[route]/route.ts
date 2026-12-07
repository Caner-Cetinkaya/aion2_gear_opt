// Read-only proxy to the public character data of the official AION 2 website (browsers can't call it directly: CORS).
// Not an official, documented API: endpoints and parameters come from community projects and may change.
// Only allow-listed routes and parameters are forwarded. Character data is never CDN-cached (see proxy-config.ts).
import type { NextRequest } from "next/server";

import { cacheHeaders, DEFAULT_REGION, REGIONS, ROUTES } from "@/lib/armory/proxy-config";

const json = (status: number, body: unknown, ttl = 0) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", ...cacheHeaders(ttl) } });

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
