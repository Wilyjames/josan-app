// Compte le registre des réglages du Planspiel (1,3 Mo, écrit dans le code) une fois pour toutes : l'écran n'en montre que ces nombres.
//   node scripts/planspiel-direkt-1223/stell-zahlen.mjs [--pruefen]
import fs from "node:fs"; import path from "node:path";
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), AUS = path.join(W, "src/modules/planspielFassung/direkt/einst/stellZahlen.gen.js"), roh = fs.readFileSync(path.join(W, "docs/planspiel-1215/stadt/schicht-stell.js"), "utf8");
const liste = JSON.parse(roh.slice(roh.indexOf("["), roh.lastIndexOf("]") + 1)), teile = new Map(), WERT = ["zahl", "wahl", "schalter", "stufe"];
for (const s of liste) { if (!teile.has(s.t)) teile.set(s.t, [0, 0, 0, 0, 0, 0, 0]); const t = teile.get(s.t); t[0]++; if (WERT.includes(s.art)) { t[1]++; t[s.s != null ? 2 : 3]++; } else t[s.art === "geste" ? 4 : 5]++; if (s.zu) t[6]++; }
const text = `// GÉNÉRÉ par scripts/planspiel-direkt-1223/stell-zahlen.mjs — ne pas éditer. Par groupe : n, avec valeur, avec Standard, sans Standard, gestes, verrous, fermés.\nexport const STELL_ZAHLEN = ${JSON.stringify({ n: liste.length, teile: [...teile].map(([k, v]) => [k, ...v]) })}\n`;
if (process.argv.includes("--pruefen")) { const ok = fs.existsSync(AUS) && fs.readFileSync(AUS, "utf8") === text; console.log(ok ? "stellZahlen : à jour" : "stellZahlen : à refaire"); process.exit(ok ? 0 : 1); }
fs.writeFileSync(AUS, text); console.log(liste.length, "Stellgrößen");
