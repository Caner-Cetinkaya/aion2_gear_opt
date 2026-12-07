"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { importCharacter, rawLog, search } from "@/lib/armory/client";
import { matchClass } from "@/lib/engine/armory-map";
import { makeCtx } from "@/lib/engine/evaluate";
import { scoreGear } from "@/lib/engine/score";
import { profileKey, useStore } from "@/lib/store";
import { DEMO } from "@/lib/data/demo";
import { Grade } from "./ui";
import { GearTab } from "./tabs/GearTab";
import { UpgradesTab } from "./tabs/UpgradesTab";
import { ArcanaTab, OverviewTab, StatsTab } from "./tabs/OtherTabs";
import { CompareTab } from "./tabs/CompareTab";

const TABS = [["overview", "Overview"], ["gear", "Gear"], ["upgrades", "Upgrades"], ["stats", "Stats"], ["arcana", "Arcana"], ["compare", "Build Comparison"]] as const;
type TabId = (typeof TABS)[number][0];

export function Dashboard({ region, server, name }: { region: string; server: string; name: string }) {
  const { cfg, cls, setCls, mode, setMode, profiles, saveProfile, updateProfile, ready } = useStore();
  const demo = region === "demo";
  const key = demo ? "demo" : profileKey(region, server, name);
  const prof = demo ? profiles.demo || DEMO : profiles[key];
  const [tab, setTab] = useState<TabId>("gear");
  const [status, setStatus] = useState<{ busy: boolean; msg: string; err?: string }>({ busy: false, msg: "" });
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    const h = location.hash.slice(1); if (TABS.some(([k]) => k === h)) setTab(h as TabId); // eslint-disable-line react-hooks/set-state-in-effect
    const on = () => { const t = location.hash.slice(1); if (TABS.some(([k]) => k === t)) setTab(t as TabId); };
    addEventListener("hashchange", on); return () => removeEventListener("hashchange", on);
  }, []);
  const go = useCallback((t: string) => { location.hash = t; setTab(t as TabId); }, []);

  const sync = useCallback(async () => {
    setStatus({ busy: true, msg: "Searching…" });
    try {
      const hits = await search(region, name);
      const h = hits.find(x => x.name.toLowerCase() === name.toLowerCase() && String(x.serverName).toLowerCase() === server.toLowerCase()) || hits.find(x => String(x.serverName).toLowerCase() === server.toLowerCase());
      if (!h) throw new Error(`No character "${name}" on ${server} (${region.toUpperCase()}).`);
      const r = await importCharacter(cfg, region, h, m => setStatus({ busy: true, msg: m }));
      saveProfile(key, { char: r.char, gear: r.gear, sim: undefined });
      const c = matchClass(cfg, r.char.cls); if (c) setCls(c.id);
      setStatus({ busy: false, msg: "" });
    } catch (e) { setStatus({ busy: false, msg: "", err: (e as Error).message }); }
  }, [cfg, region, server, name, key, saveProfile, setCls]);

  useEffect(() => { if (ready && !demo && !profiles[key] && !status.busy && !status.err) sync(); }, [ready, demo, key, profiles, status.busy, status.err, sync]); // eslint-disable-line react-hooks/set-state-in-effect

  const ctx = useMemo(() => makeCtx(cfg, cls, mode), [cfg, cls, mode]);
  const sg = useMemo(() => (prof ? scoreGear(ctx, prof.gear) : null), [ctx, prof]);

  if (!ready || (!prof && status.busy)) return <Loading msg={status.msg || "Loading…"} />;
  if (!prof) return (
    <div className="mt-8 max-w-xl rounded-lg border border-bad/40 bg-surface p-5">
      <h1 className="font-semibold text-lg">Character could not be loaded</h1>
      <p className="text-mute mt-1">{status.err || "Unknown error."} The official armory may be down, or the name/server may be wrong.</p>
      <div className="flex gap-2 mt-3"><button onClick={() => { setStatus({ busy: false, msg: "" }); sync(); }} className="h-9 px-4 rounded-md bg-gold text-[#1a1205] font-semibold">Try again</button><Link href="/c/demo/demo/Demo" className="h-9 px-4 rounded-md border border-line grid place-items-center">Open demo character</Link></div>
    </div>
  );

  const c = prof.char;
  const enabledModes = cfg.modes.filter(m => m.enabled);
  return (
    <div>
      <section className="mt-4 rounded-lg border border-line bg-surface p-3 sm:p-4 flex flex-wrap gap-4 items-center">
        {c.img ? <img src={c.img} alt="" referrerPolicy="no-referrer" className="w-14 h-14 rounded-lg object-cover bg-surface-2 border border-line" /> : <div className="w-14 h-14 rounded-lg bg-surface-2 border border-line" />}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold leading-tight">{c.name} {demo && <span className="text-[11px] align-middle px-1.5 py-0.5 rounded bg-okay/15 text-okay font-semibold">Demonstration data</span>}</h1>
          <p className="text-mute text-[12.5px]">{c.cls} · Lv {c.lvl} · {c.race} · {c.server}{c.legion ? <> · <span title="Read from the profile field 'regionName'; assumed to be the Legion.">Legion {c.legion}</span></> : null}</p>
          <p className="text-[12.5px]">{c.cp != null && <>Combat Power <b className="text-gold tabular-nums">{Number(c.cp).toLocaleString("en-US")}</b> · </>}<span className="text-mute">Synced {new Date(c.syncedAt).toLocaleString()}</span></p>
        </div>
        {sg && <div className="flex items-center gap-2"><Grade g={sg.grade} size="lg" title="Overall equipment grade, weighted by slot. Heuristic." /><div className="text-[12px]"><p className="text-xl font-semibold tabular-nums leading-none">{sg.pct}<span className="text-mute text-xs">/100</span></p><p className="text-mute">equipment score</p></div></div>}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border border-line bg-surface-2 p-0.5" role="group" aria-label="Game mode">
            {enabledModes.map(m => <button key={m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)} className={`px-4 h-8 rounded font-semibold transition-colors ${mode === m.id ? "bg-gold text-[#1a1205]" : "text-mute hover:text-ink"}`}>{m.label}</button>)}
          </div>
          <select aria-label="Class profile" value={cls} onChange={e => setCls(e.target.value)} className="h-9 rounded-md bg-surface-2 border border-line px-2">
            {cfg.classes.map(k => <option key={k.id} value={k.id}>{k.name}{k.id === "ranger" ? " (tested)" : ""}</option>)}
          </select>
          {!demo && <button onClick={sync} disabled={status.busy} className="h-9 px-3 rounded-md border border-line hover:border-gold/60 disabled:opacity-50">{status.busy ? status.msg : "Refresh"}</button>}
        </div>
        {status.err && <p className="w-full text-bad text-[12.5px]">Refresh failed: {status.err}</p>}
      </section>

      <nav className="sticky top-14 z-30 bg-bg/95 backdrop-blur border-b border-line mt-3 flex gap-1 overflow-x-auto" role="tablist" aria-label="Character views">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => go(k)} className={`px-3 h-10 whitespace-nowrap border-b-2 transition-colors text-[13px] ${tab === k ? "border-gold text-ink" : "border-transparent text-mute hover:text-ink"}`}>{l}</button>)}
      </nav>

      <div className="mt-1">
        {tab === "overview" && <OverviewTab ctx={ctx} gear={prof.gear} char={c} go={go} />}
        {tab === "gear" && <div className="mt-3"><GearTab ctx={ctx} gear={prof.gear} /></div>}
        {tab === "upgrades" && <UpgradesTab ctx={ctx} gear={prof.gear} />}
        {tab === "stats" && <StatsTab ctx={ctx} char={c} />}
        {tab === "arcana" && <ArcanaTab ctx={ctx} gear={prof.gear} char={c} />}
        {tab === "compare" && <CompareTab ctx={ctx} gear={prof.gear} sim={prof.sim} setSim={g => (demo ? saveProfile("demo", { ...prof, sim: g }) : updateProfile(key, p => ({ ...p, sim: g })))} />}
      </div>

      {!demo && <div className="mt-8"><button onClick={() => setShowRaw(!showRaw)} className="text-[12px] text-mute hover:text-ink">{showRaw ? "Hide" : "Show"} raw data of the last import</button>
        {showRaw && <textarea readOnly className="mt-2 w-full h-60 rounded-md bg-surface-2 border border-line p-2 font-mono text-[11px]" value={rawLog.length ? JSON.stringify(rawLog, null, 1).slice(0, 300000) : "Raw data is kept only for imports made in this session. Press Refresh to load it."} />}</div>}
    </div>
  );
}

function Loading({ msg }: { msg: string }) {
  return (
    <div className="mt-4" aria-busy="true">
      <p className="text-mute text-[12.5px] mb-2" role="status">{msg}</p>
      <div className="skeleton h-24 rounded-lg" />
      <div className="grid gap-3 mt-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-48 rounded-lg" />)}</div>
    </div>
  );
}
