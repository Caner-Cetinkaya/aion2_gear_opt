---
name: aion2-gearopt
description: Use when working on the Aion 2 Gear Optimizer site (repo aion2_gear_opt): gear import, scoring, reroll/upgrade advice, PvE/PvP profiles.
---
# Aion 2 Gear Optimizer

## Ground rules
- Change nothing (code, data, design, config, settings) unless Caner explicitly asked for that exact change. No unrequested extras or refactors.
- If unsure about anything (game mechanics, field meaning, intent), ASK Caner before acting. Do not guess.
- Never invent game data, stat caps, costs, probabilities or sources. Label every value as sourced (with link) or assumed. Show "no reliable data" instead of made-up numbers.
- Scores are heuristics, never present them as DPS.
- Do not merge to main or change the live site without Caner's explicit OK. Work on branches; use Netlify deploy previews.

## Project facts
- Repo: github.com/Caner-Cetinkaya/aion2_gear_opt. `main` = old static HTML site; `nextjs` = Next.js + TS + Tailwind rewrite (current work, PR 1 preview).
- Data: unofficial aion2.plaync.com armory endpoints via own proxy (always needs region e.g. eu, lang en-US). Match gear by slot, not item id. Do not cache character routes (Netlify ignores query strings in cache).
- Reference for request params: github.com/xinjalin/glass-cannon. Design/feature reference: kisk.app (inspiration only, no copying branding).
- Test character: Ranger C4N3R, EU, server Baba. Keep regression tests on real raw data fixtures; extend them for every import bug.
- Classes may have alternative names across sources (Sorcerer/Wizard, Spiritmaster/Summoner).
- PvP weights: PvE/boss stats count 0 in PvP; sanity-check against sam-t-anderson/Aion-2-tools methodology (GPL-3.0, facts only, experimental).

## Verifying
- Sandbox often cannot reach plaync.com, kisk.app or netlify.app. Say so, and ask Caner for screenshots plus the Raw data block for the affected slot before claiming a fix.
