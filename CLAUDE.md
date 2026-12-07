# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Aion 2 Gear Advisor: a static fan site that tells a player which gear piece to enhance next and which Soul Binding line to reroll, per class, for PvE or PvP. Character data is imported from the official (undocumented) plaync.com armory endpoints through a Netlify Function proxy; gear can also be entered by hand. Not affiliated with NCSOFT.

## Commands

There is no package.json, build step, linter or test suite on `main`. Netlify serves `public/` as-is and deploys `netlify/functions/` (see `netlify.toml`).

- Run locally with the proxy: `npx netlify-cli dev` (serves `public/` and the function at `/api/*`). Opening `public/index.html` directly works for manual entry only; character search needs the proxy.
- Smoke-test the engine in Node (it has no DOM):
  `node -e "require('./public/engine.js'); console.log(Object.keys(globalThis.GearEngine))"`
- Optional proxy env vars: `AION_LOCALE` (default `en-US`), `AION_REGION` (default `eu`; one of eu, nae, naw, as, la).

## Architecture

Three files carry all logic:

- `public/engine.js`: an IIFE that sets `globalThis.GearEngine`. Holds `DEFAULT_CONFIG` (slots with wanted Soul Binding lines and weights, PvE/PvP mode multipliers, per-class multipliers and notes, grade colours), `mapItem` (official armory JSON to the internal item shape), and all scoring/advice functions (`advise`, `scoreItem`, `scoreGear`, `planItem`, `upQueue`/`upNext`, `lineInfo`, `idealLines`, `rangesFrom`). Keep it DOM-free so it stays loadable in Node.
- `public/index.html`: the whole UI in one file with an inline script that reads `globalThis.GearEngine`. State and an optional user-edited config live in `localStorage` (`a2.state.v2`, `a2.cfg.v2`); the config is editable as JSON on the page, so changes to `DEFAULT_CONFIG` shape must stay compatible with saved configs (apply checks for `slots`, `classes`, `modes`). Import flow: `search` → `info` → `equipment` → per-piece `item` + `itemdef` (4 parallel workers) → `daevanion` per board. Every response is pushed into the "Raw data" box, which is how real field names get checked.
- `netlify/functions/aion.mjs`: read-only GET proxy mounted at `/api/*`. Only routes in `ROUTES` and their allow-listed params are forwarded; `region` is required upstream and validated. Adding an upstream call means adding a route here and calling `api(route, params)` from the page.

Item identity: gear is keyed by `slotPosName` (e.g. `MainHand`, `Ring1`, `Arcana1`), which must match `DEFAULT_CONFIG.slots[].id`. Never match item details by item id: Ring1/Ring2 (and other pairs) can share the same id.

## Data and caching caveats

- The plaync endpoints are unofficial and undocumented; field names come from community projects and one real character (Dec 2026). Field names seen for real: `equipment.equipmentList[slotPosName, icon, grade, enchantLevel, exceedLevel]`; item detail `maxEnchantLevel`, `maxExceedEnchantLevel`, `subStats[name,value,added]`, `subSkills`, `soulBindRate`, `subStatRandom`, `magicStoneStat`, `surpassStats`. `itemdef` ranges and Daevanion node fields are unverified.
- Netlify's CDN ignores query strings in the cache key by default. Character routes (`info`, `equipment`, `item`, `daevanion`) must not be cached with `s-maxage`, or different characters/items get each other's responses; cached routes need a `Netlify-Vary: query` header. The current `aion.mjs` on `main` still sets `s-maxage` for every route.
- Much of the game data in `DEFAULT_CONFIG` is assumed, not sourced (slot weights, all PvP weights, roll chances, grade thresholds). Comments in `engine.js` mark which parts have a source; keep that labelling when changing values and do not present assumptions as facts in the UI.

## Branches

A Next.js 16 + TypeScript + Tailwind rewrite lives on the `nextjs` branch (PR #1, proxy at `src/app/api/aion/[route]`, regression tests via `npm test`). This file describes `main`.
