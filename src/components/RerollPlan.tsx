"use client";
import type { Ctx } from "@/lib/engine/evaluate";
import type { Plan } from "@/lib/engine/recommend";
import { Basis } from "./ui";

export function ScoreTrack({ ctx, now, low, high }: { ctx: Ctx; now: number; low: number; high: number }) {
  const ticks = ctx.cfg.score.tiers.filter(([, m]) => m > 0);
  return (
    <div>
      <div className="relative h-2 rounded-full bg-surface-3 mt-4">
        <div className="absolute inset-y-0 left-0 rounded-full bg-neutral/60" style={{ width: `${now}%` }} />
        {high > now && <div className="absolute -inset-y-0.5 rounded-full bg-gold/80" style={{ left: `${low}%`, width: `${Math.max(1.5, high - low)}%` }} />}
        {ticks.map(([t, m]) => <span key={t} className="absolute -top-4 -translate-x-1/2 text-[9px] text-mute" style={{ left: `${m}%` }}>{t}</span>)}
      </div>
      <div className="flex justify-between text-[11px] text-mute mt-1"><span>now {now}</span><span>{high > now ? `after rerolls ${low === high ? high : `${low}–${high}`}` : "no reroll needed"}</span></div>
    </div>
  );
}

export function RerollPlan({ ctx, plan, bind }: { ctx: Ctx; plan: Plan; bind: number | null }) {
  const chip = { t1: "bg-good/15 text-good", t2: "bg-[#a78bfa]/15 text-[#c4b5fd]", t3: "bg-okay/10 text-okay", avoid: "bg-bad/10 text-bad" };
  const rows: [keyof typeof chip, string, string][] = [["t1", "Tier 1", "optimal"], ["t2", "Tier 2", "strong alternative"], ["t3", "Tier 3", "acceptable for now, not worth a reroll"]];
  return (
    <div className="flex flex-col gap-2">
      <ScoreTrack ctx={ctx} now={plan.now} low={plan.low} high={plan.high} />
      <ol className="flex flex-col gap-1">
        {plan.steps.map((s, i) => (
          <li key={i} className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md px-2 py-1.5 bg-surface-2 text-[12.5px] ${i === 0 ? "ring-1 ring-gold/50" : ""}`}>
            <span className="w-5 h-5 rounded-full bg-gold text-[#1a1205] text-[10px] font-bold grid place-items-center">{i + 1}</span>
            <span>Reroll <b>{s.line}</b> <span className="text-mute">{s.value}</span></span>
            <span className="text-mute">→ ideally {s.targets.map((t, k) => <span key={t}><b className="text-ink">{t}</b>{k < s.targets.length - 1 ? ", " : ""}</span>)}</span>
            <span className="ml-auto text-mute whitespace-nowrap" title="Sum of per-stat roll chances from one guide; the real pool per slot is not confirmed.">{s.chance != null ? `~${s.chance}% a try · ~${s.tries} tries` : "chance unknown"}</span>
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 items-start text-[12px]">
        {rows.map(([k, label, hint]) => plan.targets[k].length > 0 && (
          <div key={k} className="contents">
            <span className="text-mute" title={hint}>{label}</span>
            <div className="flex flex-wrap gap-1">{plan.targets[k].map(t => <span key={t.t} className={`px-1.5 rounded text-[11px] font-semibold ${chip[k]}`} title={t.chance != null ? `~${t.chance}% per roll` : "chance unknown"}>{t.t}</span>)}</div>
          </div>
        ))}
      </div>
      {plan.bindNext && <p className="text-[12px] text-[#c4b5fd] font-medium">Then bind it fully (now {bind}%).</p>}
      <p className="text-[10.5px] text-mute">Tiers <Basis kind="derived" /> · chances <Basis kind="derived" /> · score <Basis kind="assumption" /></p>
    </div>
  );
}
