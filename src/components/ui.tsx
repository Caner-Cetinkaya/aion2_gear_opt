"use client";
import type { ReactNode } from "react";
import type { LineState } from "@/lib/engine/evaluate";

export const gradeClass = (g: string) => "grade-" + (g === "S+" ? "Sp" : g === "?" ? "q" : g);

export function Grade({ g, size = "md", title }: { g: string; size?: "sm" | "md" | "lg"; title?: string }) {
  const s = size === "lg" ? "w-14 h-14 text-2xl rounded-xl" : size === "sm" ? "w-7 h-7 text-[11px] rounded-md" : "w-9 h-9 text-sm rounded-lg";
  return <span title={title} className={`${s} ${gradeClass(g)} grid place-items-center font-bold shrink-0 select-none`}>{g}</span>;
}

// Desirability colours: green = highly desirable, yellow = acceptable, red = reroll, gray = neutral/unclassified.
export const STATE_STYLE: Record<LineState, { dot: string; text: string; label: string }> = {
  t1: { dot: "bg-good", text: "text-good", label: "Optimal" },
  t2: { dot: "bg-good/60", text: "text-good", label: "Strong" },
  t3: { dot: "bg-okay", text: "text-okay", label: "Acceptable" },
  avoid: { dot: "bg-bad", text: "text-bad", label: "Reroll" },
  extra: { dot: "bg-neutral", text: "text-neutral", label: "Extra" },
  fixed: { dot: "bg-neutral", text: "text-neutral", label: "Fixed" },
};

export function Bar({ value, className = "", color = "bg-gold" }: { value: number; className?: string; color?: string }) {
  return <div className={`h-1.5 rounded-full bg-surface-3 overflow-hidden ${className}`}><div className={`h-full rounded-full ${color} transition-[width] duration-300`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-line bg-surface ${className}`}>{children}</div>;
}

export function Basis({ kind }: { kind: "official" | "sourced" | "derived" | "assumption" }) {
  const m = { official: ["Official data", "text-good border-good/40"], sourced: ["Sourced", "text-good border-good/40"], derived: ["Derived", "text-okay border-okay/40"], assumption: ["Heuristic", "text-[#fb923c] border-[#fb923c]/40"] }[kind];
  const tip = { official: "Read from the official armory data.", sourced: "Taken from a guide listed under Stat Database > Sources.", derived: "Our mapping of a sourced guide onto this system.", assumption: "A heuristic weight or rule; not verified game data. Editable in Settings." }[kind];
  return <span title={tip} className={`inline-block text-[10px] leading-4 px-1.5 rounded border ${m[1]} align-middle`}>{m[0]}</span>;
}

export function ItemIcon({ src, color, label, size = 44, badge }: { src?: string; color: string; label: string; size?: number; badge?: string }) {
  return (
    <div className="relative shrink-0 rounded-md bg-[#0b0c0e] grid place-items-center overflow-hidden" style={{ width: size, height: size, boxShadow: `inset 0 0 0 1.5px ${color}` }}>
      {src ? <img src={src} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} /> : <span className="text-mute font-semibold">{label[0]}</span>}
      {badge && <span className="absolute bottom-0 right-0 bg-black/80 text-[10px] font-bold px-1 rounded-tl">{badge}</span>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-line p-8 text-center text-mute"><p className="text-ink font-semibold mb-1">{title}</p>{children}</div>;
}
