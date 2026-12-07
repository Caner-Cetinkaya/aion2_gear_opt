"use client";
import { useState } from "react";
import type { Item, SlotCfg } from "@/lib/types";
import { type Ctx, evalLines, idealLines } from "@/lib/engine/evaluate";
import { scoreItem } from "@/lib/engine/score";
import { planItem } from "@/lib/engine/recommend";
import { Bar, Grade, ItemIcon, STATE_STYLE } from "./ui";
import { RerollPlan } from "./RerollPlan";

export function ItemCard({ ctx, slot, it, highlight }: { ctx: Ctx; slot: SlotCfg; it: Item; highlight?: boolean }) {
  const [view, setView] = useState<"current" | "ideal" | "plan">("current");
  const sc = scoreItem(ctx, slot, it);
  const evals = evalLines(ctx, slot, it);
  const ideal = idealLines(ctx, slot, it);
  const plan = planItem(ctx, slot, it);
  const color = ctx.cfg.grades[it.grade] || "#3a3d44";
  const maxE = it.maxE ?? 15;
  const missing = it.lineCount != null ? Math.max(0, it.lineCount - it.lines.filter(l => !l.added).length) : 0;
  const scoreTip = sc.pct == null ? "No item details loaded." : `Score ${sc.pct}/100 = ` + Object.entries(sc.parts).map(([k, v]) => `${k} ${Math.round((v as number) * 100)}%`).join(", ") + ". Heuristic, not DPS.";

  return (
    <article id={`slot-${slot.id}`} className={`rounded-lg border bg-surface p-3 flex flex-col gap-2.5 transition-colors hover:border-[#3a3d44] ${highlight ? "border-gold/70" : "border-line"}`}>
      <header className="flex gap-3 items-start">
        <ItemIcon src={it.icon} color={color} label={slot.name} badge={`+${it.enc}${it.exc ? "★" + it.exc : ""}`} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-tight truncate" style={{ color }} title={it.name}>{it.name || slot.name}</h3>
          <p className="text-[12px] text-mute truncate">{slot.name}{it.category ? ` · ${it.category}` : ""}{it.grade ? ` · ${it.grade}` : ""}{it.ilvl ? ` · iLvl ${it.ilvl}` : ""}</p>
          <p className="text-[12px] text-mute">Score <b className="text-ink">{sc.pct ?? "–"}</b>{sc.bis && <span className="ml-1 text-gold font-semibold">· fully done</span>}</p>
        </div>
        <Grade g={sc.grade} title={scoreTip} />
      </header>

      <div className="grid grid-cols-[auto_1fr_auto] gap-x-2 gap-y-1 items-center text-[11.5px] text-mute">
        {it.maxE != null
          ? <><span>Enchant</span><Bar value={(Math.min(it.enc, maxE) / maxE) * 100} /><span className="text-ink tabular-nums">+{it.enc}/{maxE}</span></>
          : <><span>Enchant</span><span className="text-[11px]" title="Max level comes from the item details, which are missing">max unknown</span><span className="text-ink tabular-nums">+{it.enc}</span></>}
        {it.maxX > 0 && <><span>Breakthrough</span><Bar value={(it.exc / it.maxX) * 100} /><span className="text-ink tabular-nums">{it.exc}/{it.maxX}</span></>}
        {it.bind != null && <><span>Soul Bind</span><Bar value={it.bind} color="bg-[#b98aff]" /><span className="text-ink tabular-nums">{it.bind}%</span></>}
      </div>

      {!!it.main?.length && <p className="text-[11.5px] text-mute">{it.main.map(m => `${m.n} ${m.v}`).join(" · ")}</p>}

      {(ideal || plan?.steps.length) && (
        <div className="flex gap-1 text-[11.5px]" role="tablist" aria-label="Card view">
          {(["current", "ideal", "plan"] as const).filter(v => v !== "plan" || plan?.steps.length).map(v => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`px-2 py-1 rounded transition-colors ${view === v ? "bg-surface-3 text-ink" : "text-mute hover:text-ink"}`}>
              {v === "current" ? "Current" : v === "ideal" ? "Compare with BiS" : "Reroll plan"}
            </button>
          ))}
        </div>
      )}

      {view === "current" && (
        <ul className="flex flex-col gap-1">
          {it.lines.map((l, i) => {
            const e = evals[i], st = STATE_STYLE[e.state];
            return (
              <li key={i} title={e.why} className={`rounded px-2 py-1 bg-surface-2 text-[12.5px] ${e.state === "avoid" ? "ring-1 ring-bad/40" : ""}`}>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                  {l.icon && <img src={l.icon} alt="" referrerPolicy="no-referrer" className="w-4 h-4 rounded" />}
                  <span className="truncate">{l.label || l.n}</span>
                  <span className={`text-[10px] font-semibold ${st.text}`}>{st.label}</span>
                  <span className="ml-auto tabular-nums text-mute whitespace-nowrap">{l.v}{e.max != null && <span className="text-[#5d5a54]"> / {e.max}</span>}</span>
                </div>
                {e.quality != null && <div className="flex items-center gap-2 mt-1 pl-4"><Bar value={e.quality * 100} className="flex-1 h-1" color="bg-ink/60" /><span className="text-[10px] text-mute tabular-nums">roll {Math.round(e.quality * 100)}%</span></div>}
              </li>
            );
          })}
          {missing > 0 && <li className="text-[12px] text-mute px-2">{missing} line{missing > 1 ? "s" : ""} not in the data</li>}
          {it.lines.length === 0 && missing === 0 && <li className="text-[12px] text-mute px-2">{it.detail ? "No stat lines." : "No item details (stats, max level). The armory did not deliver them, or this demo lacks them. Try Refresh."}</li>}
          {(it.extra || []).map((x, i) => <li key={"x" + i} className="rounded px-2 py-1 bg-surface-2 text-[12.5px] flex gap-2" title={`Field "${x.k}" from the armory, shown unrated (not mapped yet)`}><span className="w-2 h-2 rounded-full shrink-0 bg-neutral mt-1.5" /><span className="min-w-0">{x.n}{x.n && x.v ? ": " : ""}<span className="text-mute">{x.v}</span></span></li>)}
          {ideal && <li className="text-[11.5px] text-gold/90 px-2 pt-1">{ideal.have} of {ideal.n} ideal stat lines</li>}
        </ul>
      )}

      {view === "ideal" && ideal && (
        <div className="flex flex-col gap-1">
          <p className="text-[11.5px] text-mute">Ideal {ctx.cls.name} {slot.name}, {ctx.mode.label}. Only lines from this slot&apos;s list.</p>
          <ul className="flex flex-col gap-1">
            {ideal.lines.map((x, i) => (
              <li key={i} className={`flex items-center gap-2 rounded px-2 py-1 bg-surface-2 text-[12.5px] ${x.have ? "" : "opacity-60"}`} title={`Priority ${x.rank} for ${ctx.cls.name} ${ctx.mode.label}`}>
                <span className={`w-4 h-4 rounded-full grid place-items-center text-[10px] border ${x.have ? "border-good text-good" : "border-line"}`}>{x.have ? "✓" : ""}</span>
                <span className="text-mute text-[10px] w-4">#{x.rank}</span>
                <span className="truncate">{x.t}</span>
                <span className="ml-auto tabular-nums text-mute">{x.have ? x.v : "missing"}{x.max != null && <span className="text-[#5d5a54]"> / {x.max}</span>}</span>
              </li>
            ))}
          </ul>
          <p className="text-[12px] text-gold/90 font-medium">Yours has {ideal.have} of {ideal.n} · ideal score {plan ? Math.max(plan.high, sc.pct ?? 0) : sc.pct}+ with full level and bind</p>
        </div>
      )}

      {view === "plan" && plan && <RerollPlan ctx={ctx} plan={plan} bind={it.bind} />}

      {it.set && (
        <div className="rounded bg-surface-2 px-2 py-1.5 text-[11.5px]">
          <p className="font-semibold text-gold-2">{it.set.name}{it.set.worn != null && <span className="text-mute font-normal"> · {it.set.worn} worn</span>}</p>
          {it.set.bonuses.map((b, i) => <p key={i} className={it.set!.worn != null && it.set!.worn >= b.pieces ? "text-ink" : "text-mute"}>{b.pieces} pieces: {b.text}</p>)}
        </div>
      )}

      {(it.stones.length > 0 || it.pvp.length > 0 || !!it.godstones?.length) && (
        <div className="flex flex-wrap gap-1">
          {it.stones.map((m, i) => <span key={i} className="text-[10.5px] px-1.5 py-0.5 rounded bg-surface-2 border border-line" title={`Manastone, ${m.grade}`}><b style={{ color: ctx.cfg.grades[m.grade] || "inherit" }} className="font-semibold">{m.n}</b> {m.v}</span>)}
          {(it.godstones || []).map((g, i) => <span key={"g" + i} className="text-[10.5px] px-1.5 py-0.5 rounded bg-surface-2 border border-line" title={g.desc}><b className="font-semibold text-gold-2">{g.n}</b></span>)}
          {it.pvp.map((m, i) => <span key={"p" + i} className="text-[10.5px] px-1.5 py-0.5 rounded bg-surface-2 border border-line text-mute">{m.n} {m.v}</span>)}
        </div>
      )}
    </article>
  );
}
