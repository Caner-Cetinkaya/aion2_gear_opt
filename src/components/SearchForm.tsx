"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadServers, search, type Hit } from "@/lib/armory/client";

export const REGIONS = [["eu", "Europe"], ["nae", "NA East"], ["naw", "NA West"], ["as", "Asia"], ["la", "Latin America"]] as const;
export const charPath = (region: string, server: string, name: string) => `/c/${region}/${encodeURIComponent(server.toLowerCase())}/${encodeURIComponent(name)}`;

export function SearchForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [region, setRegion] = useState("eu");
  const [servers, setServers] = useState<{ id: string; name: string }[]>([]);
  const [server, setServer] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);

  useEffect(() => {
    let live = true;
    loadServers(region).then(s => live && setServers(s)).catch(() => live && setServers([]));
    return () => { live = false; };
  }, [region]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true); setMsg(""); setHits([]);
    try {
      const h = await search(region, name, server);
      if (!h.length) setMsg("No character found" + (server ? " on this server." : " in this region."));
      else if (h.length === 1) router.push(charPath(region, h[0].serverName, h[0].name));
      else setHits(h);
    } catch (err) { setMsg("Search failed: " + (err as Error).message); }
    setBusy(false);
  }

  const sel = "h-9 rounded-md bg-surface-2 border border-line px-2 text-ink hover:border-[#3a3d44]";
  return (
    <div className="relative">
      <form onSubmit={submit} className={`flex flex-wrap gap-2 ${compact ? "" : "max-w-2xl"}`} aria-label="Character search">
        <select aria-label="Region" className={sel} value={region} onChange={e => { setRegion(e.target.value); setServer(""); }}>
          {REGIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select aria-label="Server" className={`${sel} max-w-[9rem]`} value={server} onChange={e => setServer(e.target.value)}>
          <option value="">Any server</option>
          {servers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input aria-label="Character name" placeholder="Character name" value={name} onChange={e => setName(e.target.value)} className={`${sel} flex-1 min-w-[8rem]`} />
        <button disabled={busy} className="h-9 px-4 rounded-md bg-gold text-[#1a1205] font-semibold hover:bg-gold-2 disabled:opacity-60 transition-colors">{busy ? "Searching…" : "Search"}</button>
      </form>
      {(msg || hits.length > 0) && (
        <div className={`${compact ? "absolute right-0 top-11 z-30 w-80" : "mt-2 max-w-2xl"} rounded-lg border border-line bg-surface p-2 shadow-xl`}>
          {msg && <p className="text-mute text-sm px-1">{msg}</p>}
          {hits.map(h => (
            <button key={h.id} onClick={() => { setHits([]); router.push(charPath(region, h.serverName, h.name)); }} className="w-full text-left flex justify-between gap-2 px-2 py-1.5 rounded hover:bg-surface-2">
              <span className="font-medium">{h.name}</span><span className="text-mute text-xs">{h.serverName} · Lv {h.level} · {h.race === 1 ? "Elyos" : h.race === 2 ? "Asmodian" : ""}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
