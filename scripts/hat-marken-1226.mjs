// K7 · 26.12.2026 — écrit src/lib/hatMarken1226.gen.js : tous les `:has()` des sources accrochés à un cadre de la page (scripts/lib/css-hat-marken-1226.mjs).
// node scripts/hat-marken-1226.mjs            écrit   ·   --pruefen : sort 1 si la table n'est plus celle des sources
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { hasEben, glatt } from "./lib/css-has-eben.mjs"; import { BLOECKE, hatStellen } from "./lib/css-hat-marken-1226.mjs";
const WURZEL = fileURLToPath(new URL("../", import.meta.url)), ZIEL = path.join(WURZEL, "src/lib/hatMarken1226.gen.js");
function* dateien(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") yield* dateien(p); } else if (/\.(css|jsx?)$/.test(e.name) && p !== ZIEL) yield p; } }
export function sammeln(wurzel = path.join(WURZEL, "src")) {
  const m = new Map();
  for (const p of dateien(wurzel)) { const t = fs.readFileSync(p, "utf8"); if (!t.includes(":has(")) continue;
    for (const k of t.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/[^{};`]*:has\([^{};`]*/g)) for (const x of hatStellen(glatt(hasEben(k[0])))) { const e = m.get(x.name) || { name: x.name, rahmen: new Set(), arg: x.arg }; x.rahmen.forEach((r) => e.rahmen.add(r)); m.set(x.name, e); } }
  for (const [r, a] of BLOECKE) for (const x of hatStellen(`${r}:has(${a})`)) if (!m.has(x.name)) m.set(x.name, { name: x.name, rahmen: new Set(x.rahmen), arg: x.arg });   // `${S}:has(…)` : le bloc est dans une constante, la lecture ligne à ligne ne le voit pas
  return [...m.values()].map((e) => ({ name: e.name, rahmen: [...e.rahmen].sort(), arg: e.arg })).sort((a, b) => (a.arg < b.arg ? -1 : 1));
}
export const text = (l) => `// Écrit par scripts/hat-marken-1226.mjs, jamais à la main : [attribut, cadres, ce que le cadre contient].\nexport const HAT_MARKEN = [\n${l.map((e) => "  " + JSON.stringify([e.name, e.rahmen.join(","), e.arg])).join(",\n")},\n];\n`;
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const neu = text(sammeln()), alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
  if (process.argv.includes("--pruefen")) { if (neu !== alt) { console.error("src/lib/hatMarken1226.gen.js : à refaire (node scripts/hat-marken-1226.mjs)"); process.exit(1); } } else fs.writeFileSync(ZIEL, neu);
  console.log("Marken :", neu.split("\n").length - 4);
}
