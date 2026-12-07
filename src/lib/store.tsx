"use client";
// App state: config (with user overrides), class/mode selection, imported characters, simulated builds.
// Everything persists in this browser only (localStorage).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_CONFIG } from "./data/config";
import type { Character, Config, Gear } from "./types";

export interface Profile { char: Character; gear: Gear; sim?: Gear }
interface State {
  cfg: Config; setCfg: (c: Config | null) => void;
  cls: string; setCls: (c: string) => void;
  mode: string; setMode: (m: string) => void;
  profiles: Record<string, Profile>; saveProfile: (key: string, p: Profile) => void; updateProfile: (key: string, f: (p: Profile) => Profile) => void;
  ready: boolean;
}

const Ctx = createContext<State | null>(null);
const read = <T,>(k: string): T | null => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } };
const write = (k: string, v: unknown) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export const profileKey = (region: string, server: string, name: string) => `${region}/${server}/${name}`.toLowerCase();

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cfg, setCfgS] = useState<Config>(DEFAULT_CONFIG);
  const [cls, setClsS] = useState("ranger");
  const [mode, setModeS] = useState("pve");
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Load persisted state after mount (localStorage is browser-only).
    /* eslint-disable react-hooks/set-state-in-effect */
    const c = read<Config>("a2.cfg.v3"); if (c?.version === DEFAULT_CONFIG.version) setCfgS(c);
    const s = read<{ cls: string; mode: string }>("a2.sel.v3"); if (s) { setClsS(s.cls); setModeS(s.mode); }
    setProfiles(read<Record<string, Profile>>("a2.profiles.v3") || {});
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const setCfg = useCallback((c: Config | null) => { setCfgS(c || DEFAULT_CONFIG); write("a2.cfg.v3", c); }, []);
  const setCls = useCallback((c: string) => { setClsS(c); write("a2.sel.v3", { cls: c, mode }); }, [mode]);
  const setMode = useCallback((m: string) => { setModeS(m); write("a2.sel.v3", { cls, mode: m }); }, [cls]);
  const saveProfile = useCallback((key: string, p: Profile) => setProfiles(prev => { const n = { ...prev, [key]: p }; write("a2.profiles.v3", n); return n; }), []);
  const updateProfile = useCallback((key: string, f: (p: Profile) => Profile) => setProfiles(prev => { if (!prev[key]) return prev; const n = { ...prev, [key]: f(prev[key]) }; write("a2.profiles.v3", n); return n; }), []);

  const v = useMemo(() => ({ cfg, setCfg, cls, setCls, mode, setMode, profiles, saveProfile, updateProfile, ready }), [cfg, setCfg, cls, setCls, mode, setMode, profiles, saveProfile, updateProfile, ready]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}
