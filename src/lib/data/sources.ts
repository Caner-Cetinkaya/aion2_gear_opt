export type Basis = "sourced" | "derived" | "assumption" | "official";

export const SOURCES = [
  { id: "official", title: "Official AION 2 armory data (aion2.plaync.com)", url: "https://aion2.plaync.com", used: "Character, equipment, item details, Daevanion. Not an official, documented API; read through this site's proxy." },
  { id: "gptips-lines", title: "gameplay.tips: Ideal Stat Lines", url: "https://gameplay.tips/guides/aion-2-ideal-stat-lines-guide.html", used: "Wanted Soul Binding lines per slot, roll chances, reroll rules." },
  { id: "gptips-enh", title: "gameplay.tips: Enhancement Guide", url: "https://gameplay.tips/guides/aion-2-enhancement-guide-upgrading-your-gear.html", used: "Enhancement, Amplify, 60% soft reset at +16." },
  { id: "mobalytics", title: "mobalytics: Endgame gear", url: "https://mobalytics.gg/gamebase/guides/aion-2-endgame-gear", used: "Sync, Bind, Reset, Transfer order; Bind to 100% adds a line for 2 Philosopher's Stones." },
  { id: "odealo", title: "odealo: Best stats and manastones per class", url: "https://odealo.com/articles/best-stats-manastones-for-every-class-aion-2-guide", used: "Class PvE priorities (as manastone stats)." },
  { id: "metabot", title: "metabot: Manastone guide", url: "https://metabot.gg/en/aion-2/guides/manastone-guide", used: "Manastone tiers and odds." },
  { id: "gamerblurb", title: "gamerblurb: Gladiator PvE/PvP stats", url: "https://gamerblurb.com/aion-2/aion-2-gladiator-build-guide-pve-pvp-stats", used: "Gladiator PvE/PvP notes." },
  { id: "aion2tools", title: "Aion-2-tools: Methodology (damage formula, experimental PvP and World PvP model)", url: "https://github.com/sam-t-anderson/Aion-2-tools/blob/main/docs/methodology.md", used: "Which stats count in PvP (PvE/Boss stats excluded, Damage Tolerance vs Damage Boost, Block vs Accuracy, survival stats). Facts only, no code (the project is GPL-3.0). Its PvP model is marked experimental by its author." },
];

export const BASIS_LABEL: Record<Basis, string> = {
  official: "Official data",
  sourced: "Sourced guide",
  derived: "Derived from a guide",
  assumption: "Heuristic assumption",
};
