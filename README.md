# Aion 2 Gear Advisor

Tells you which gear piece to enhance next and which Soul Binding line to reroll next, per class, for PvE or PvP.
Fan project, not affiliated with NCSOFT.

## Parts
- `public/index.html`: the site (UI, character search, manual editing).
- `public/engine.js`: config (wanted lines per slot, weights, class multipliers), mapping of the official armory data, and the advice logic. No DOM, so it can be tested in Node. The config can also be edited on the page.
- `netlify/functions/aion.mjs`: a small read-only proxy at `/api/<route>` to the public character data of the official AION 2 website. Needed because browsers can't call plaync.com directly (CORS). Only allow-listed routes and parameters are forwarded; responses are cached.

## Deploy on Netlify (free plan)
1. Netlify → Add new site → Import from Git → pick this repo.
2. Build settings come from `netlify.toml` (no build command, publish `public`).
3. Optional environment variables: `AION_LOCALE` (default `en-US`), `AION_REGION` (default `eu`; one of eu, nae, naw, as, la).
4. Open the site, type a character name, Search.

## Known limits
- The plaync endpoints are **not an official, documented API**. They can change or be blocked at any time. The endpoint list comes from community projects and has not been tested from here.
- Field names of the responses are not documented; the mapping in `engine.js` (`mapItem`) was checked against one real character (Dec 2026). Open "Raw data" on the page if something looks off.
- Whether NCSOFT's terms allow this use is unknown.
