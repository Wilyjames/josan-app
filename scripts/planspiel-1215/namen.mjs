// Planspiel 1215 · maquette — les libellés allemands des 46 signaux, lus dans le code de l'app (lecture seule).
// Usage : node scripts/planspiel-1215/namen.mjs  → docs/planspiel-1215/stadt/namen.gen.json
// Source : src/lib/entscheidungen.js (ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN : champ « text » de chaque règle).
// Règle : aucun nom de personne. Un texte qui contient autre chose que des mots courants est écarté (liste AUSNAHME).
import fs from "node:fs"; import path from "node:path";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const E = await import(path.join(WURZEL, "src/lib/entscheidungen.js"));
const listen = JSON.parse(fs.readFileSync(path.join(WURZEL, "docs/planspiel-1215/listen.json"), "utf8"));
const regeln = [...(E.ENTSCHEIDUNG_REGELN || []), ...(E.SCHALTER_REGELN || []), ...(E.C2_REGELN || [])];
const nach = new Map(); for (const r of regeln) { const k = r.regel || r.typ || r.id || r.key; if (k && typeof r.text === "string" && !nach.has(k)) nach.set(k, r.text); }
const AUSNAHME = new Set(process.argv.slice(2));   // types dont le texte ne doit pas sortir (nom propre) : passés à la main après relecture
const signale = {}; const fehlt = [];
for (const s of listen.signale) { const t = nach.get(s.typ); if (t && !AUSNAHME.has(s.typ)) signale[s.typ] = t.replace(/\s+/g, " ").trim(); else fehlt.push(s.typ); }
fs.writeFileSync(path.join(WURZEL, "docs/planspiel-1215/stadt/namen.gen.json"), JSON.stringify({ _quelle: "scripts/planspiel-1215/namen.mjs — src/lib/entscheidungen.js (Feld text) ; ne pas éditer à la main", signale, ohne: fehlt }, null, 1) + "\n");
console.log(Object.keys(signale).length, "Signale mit Text ·", fehlt.length, "ohne:", fehlt.join(", "));
for (const [k, v] of Object.entries(signale)) console.log(" ", k, "→", v);
