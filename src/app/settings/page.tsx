"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { DEFAULT_CONFIG } from "@/lib/data/config";
import type { Config } from "@/lib/types";

export default function Settings() {
  const { cfg, setCfg } = useStore();
  const [text, setText] = useState(() => JSON.stringify(cfg, null, 2));
  const [msg, setMsg] = useState("");
  const tiers = cfg.score.tiers;
  const setTier = (i: number, v: number) => { const c: Config = JSON.parse(JSON.stringify(cfg)); c.score.tiers[i][1] = v; setCfg(c); setText(JSON.stringify(c, null, 2)); };
  const setW = (k: keyof Config["score"]["weights"], v: number) => { const c: Config = JSON.parse(JSON.stringify(cfg)); c.score.weights[k] = v; setCfg(c); setText(JSON.stringify(c, null, 2)); };
  return (
    <div className="mt-6 max-w-4xl">
      <h1 className="text-xl font-semibold">Settings</h1>
      <p className="text-mute text-[13px] mb-4">Grade thresholds, score weights and all class/slot data. Changes are saved in this browser only.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-surface p-4 text-[12.5px]"><h2 className="font-semibold mb-2">Grade thresholds</h2>
          {tiers.map(([t, m], i) => t !== "D" && <label key={t} className="flex items-center justify-between py-1">{t} from<input type="number" min={0} max={100} value={m} onChange={e => setTier(i, +e.target.value || 0)} className="w-20 h-8 rounded bg-surface-2 border border-line px-2" /></label>)}
          <p className="text-mute mt-1">BiS = max level, only wanted lines, 100% Soul Bind (and listed as best item if you fill score.bisItems).</p></div>
        <div className="rounded-lg border border-line bg-surface p-4 text-[12.5px]"><h2 className="font-semibold mb-2">Score weights</h2>
          {(Object.keys(cfg.score.weights) as (keyof Config["score"]["weights"])[]).map(k => <label key={k} className="flex items-center justify-between py-1 capitalize">{k}<input type="number" step={0.05} min={0} max={1} value={cfg.score.weights[k]} onChange={e => setW(k, +e.target.value || 0)} className="w-20 h-8 rounded bg-surface-2 border border-line px-2" /></label>)}</div>
      </div>
      <h2 className="font-semibold mt-6 mb-2">Full data (JSON)</h2>
      <textarea value={text} onChange={e => setText(e.target.value)} spellCheck={false} className="w-full h-96 rounded-md bg-surface-2 border border-line p-2 font-mono text-[11.5px]" aria-label="Configuration JSON" />
      <div className="flex flex-wrap gap-2 mt-2 items-center text-[13px]">
        <button onClick={() => { try { const c = JSON.parse(text) as Config; if (!c.slots || !c.classes || !c.modes || !c.score) throw new Error("needs slots, classes, modes and score"); setCfg(c); setMsg("Applied."); } catch (e) { setMsg("Not applied: " + (e as Error).message); } }} className="h-9 px-4 rounded-md bg-gold text-[#1a1205] font-semibold">Apply</button>
        <button onClick={async () => { try { await navigator.clipboard.writeText(text); setMsg("Copied."); } catch { setMsg("Copy blocked by the browser."); } }} className="h-9 px-4 rounded-md border border-line">Copy</button>
        <button onClick={() => { setCfg(null); setText(JSON.stringify(DEFAULT_CONFIG, null, 2)); setMsg("Defaults restored."); }} className="h-9 px-4 rounded-md border border-line">Reset to defaults</button>
        <span className="text-mute" role="status">{msg}</span>
      </div>
    </div>
  );
}
