#!/usr/bin/env node
// =============================================================================
// QUELLEN · AUDIT « nicht gelesen / nicht gemessen ≠ 0 » (règle du Chef, 18.12.2026).
// Rend en SSR (Vite ssrLoadModule) chaque composant exporté des écrans V2 (src/modules/v2/ansicht/**) et des intérieurs du
// Planspiel (src/modules/planspiel1215/lesen/innen/**), SANS AUCUNE DONNÉE (aucune source lue : props vides, aucun état
// relayé), toutes les clés lues par le code « an » (sauf celles de paie), pour chaque profil du bureau (BUERO de
// signale1216/signalPlan.js) et le Mitarbeiter. Dans le texte rendu :
//   ① un chiffre nul « 0 », « 0 Std. », « 0 % », « 0 € », « 0,0 … » alors qu'aucune source n'est lue = DÉFAUT ;
//   ② une durée en « h » au lieu de « Std. ».
// Sortie : docs/plan-1217/audit/NULL-STATT-0.md (tableau fichier · composant · profils · valeur · contexte · propriétaire).
// Usage : node scripts/quellen-1218/null-statt-0.mjs [--json]
// Aucune lecture de paie : les fichiers de paie ne sont ni ouverts ni listés ; les clés « lohn » restent AUS.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { schluesselSammeln } from "../messung-schalter-manifest.mjs";

const WURZEL = process.cwd();
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
// Lot 2 (écrans du jumeau, pupitre) : --wurzeln a,b --dateien x.jsx,y.jsx --ziel docs/…md --titel "…"
const ZIEL = path.join(WURZEL, arg("--ziel") || "docs/plan-1217/audit/NULL-STATT-0.md");
const WURZELN = (arg("--wurzeln") || "src/modules/v2/ansicht,src/modules/planspiel1215/lesen/innen").split(",").filter(Boolean);
const EINZELN = (arg("--dateien") || "").split(",").filter(Boolean);
const TITEL = arg("--titel") || "écrans V2 et intérieurs du Planspiel";
const PAIE = /lohn|gehalt|abwesenheit|vertretungQuelle|woche\.js/i;   // écrans de paie : ni rendus ni lus

function dateien(d) {
  return fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : dateien(p);
    return /\.jsx$/.test(e.name) && !PAIE.test(p) ? [p] : [];
  });
}

/** Le texte visible d'un HTML (balises retirées, entités simples). */
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<[^>]+>/g, "\u0001").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#x27;|&#39;/g, "'");

// ① un nombre nul isolé (pas dans une date, une heure, un id, un nombre plus grand) avec une unité facultative
const NULL = /(?<![\d.,:/\w-])0(?:,0+)?(?:\s*(Std\.|%|€|Min\.|Tage?|Schichten|Einsätze|Fälle|Personen|MA|km|l))?(?![\d.,:/\w])/g;
// ② « h » comme unité de durée
const H = /(?<![\w])\d+(?:[,.]\d+)?\s?h(?![\w])/g;

function treffer(t) {
  const out = [];
  for (const block of t.split("\u0001").map((s) => s.trim()).filter(Boolean)) {
    for (const m of block.matchAll(NULL)) out.push({ art: "null", wert: m[0].trim(), kontext: block.slice(0, 90) });
    for (const m of block.matchAll(H)) out.push({ art: "h", wert: m[0].trim(), kontext: block.slice(0, 90) });
  }
  return out;
}

function eigentuemer(datei) {
  try {
    const s = execFileSync("git", ["log", "--diff-filter=A", "--format=%s", "--", datei], { encoding: "utf8" }).trim().split("\n").pop() || "";
    const m = s.match(/^([A-ZÄÖÜ0-9][A-ZÄÖÜ0-9_-]+(?:\s[A-ZÄÖÜ0-9]{1,3}\b)?)/);
    return m ? m[1] : (s.slice(0, 30) || "?");
  } catch { return "?"; }
}

const server = await createServer({ root: WURZEL, logLevel: "silent", server: { middlewareMode: true, hmr: false }, appType: "custom" });
const lade = (p) => server.ssrLoadModule("/" + p.split(path.sep).join("/"));
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
// Les vues pures (tout par props) : les props d'une source NON LUE (rien), au lieu de {}.
const LEER_QUELLE = { verdikte: [], kopie: false, jetzt: null, bis: null, stand: null, kopf: null, quellen: {} };
const PROPS = { LageVollAnsicht: { quelle: LEER_QUELLE, kette: null, einsaetze: null, heute: "" }, V2TerrainMa: { q: { data: undefined }, name: "", meId: "" } };
const { schalterLeserSetzen } = await lade("src/lib/schalterKarte.js");
const { _readFromFuerBank } = await lade("src/data/backendFlag.js");
const { akteurLeserSetzen } = await lade("src/lib/akteurKarte.js");
const { setRechteZeilen, DROLE_ZU_ROLLE } = await lade("src/lib/rechteSpeicher.js");
const { standardRollen } = await lade("src/lib/rechteKatalog.js");
const { VERLAUF_RECHT } = await lade("src/modules/v2/anschluss/sicht.js");
const { BUERO } = await lade("src/modules/signale1216/signalPlan.js");

const KARTE = Object.fromEntries(schluesselSammeln(WURZEL).filter((k) => !/lohn/i.test(k)).map((k) => [k, "an"]));
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const ZEILEN = [];
for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) ZEILEN.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht });
setRechteZeilen(ZEILEN);
const PROFILE = [...BUERO, "mitarbeiter"];

const befunde = new Map();   // clé datei|komponente|wert|kontext → { …, profile: Set }
const fehler = [];
let gerendert = 0;
for (const datei of [...WURZELN.flatMap(dateien), ...EINZELN.filter((d) => !PAIE.test(d))]) {
  let mod;
  try { mod = await lade(datei); } catch (e) { fehler.push({ datei, komp: "(import)", grund: String(e.message).split("\n")[0].slice(0, 120) }); continue; }
  for (const [name, K] of Object.entries(mod)) {
    if (typeof K !== "function" || !/^[A-Z]/.test(name)) continue;
    for (const profil of PROFILE) {
      akteurLeserSetzen(() => ({ name: "", rolle: profil, drole: profil }));
      let html;
      try { const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } }); html = renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(K, PROPS[name] || {}))); gerendert += 1; } catch (e) { if (profil === PROFILE[0]) fehler.push({ datei, komp: name, grund: String(e.message).split("\n")[0].slice(0, 120) }); continue; }
      for (const t of treffer(text(html))) {
        const k = [datei, name, t.art, t.wert, t.kontext].join("|");
        if (!befunde.has(k)) befunde.set(k, { datei, komp: name, ...t, profile: new Set() });
        befunde.get(k).profile.add(profil);
      }
    }
  }
}
akteurLeserSetzen(null); setRechteZeilen(null); schalterLeserSetzen(null);
await server.close();

const liste = [...befunde.values()].map((b) => ({ ...b, profile: b.profile.size === PROFILE.length ? "alle" : [...b.profile].join(", "), eigentuemer: eigentuemer(b.datei) }))
  .sort((a, b) => a.datei.localeCompare(b.datei) || a.komp.localeCompare(b.komp));
if (process.argv.includes("--json")) { console.log(JSON.stringify({ gerendert, befunde: liste, fehler }, null, 1)); process.exit(0); }
const zelle = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const md = [
  `# AUDIT « nicht gelesen / nicht gemessen ≠ 0 » — ${TITEL} (QUELLEN, 18.12.2026)`,
  "",
  `Généré par \`node scripts/quellen-1218/null-statt-0.mjs${process.argv.slice(2).map((a) => (/\s/.test(a) ? ` "${a}"` : ` ${a}`)).join("")}\` : chaque composant`+" exporté rendu en SSR SANS AUCUNE source lue, toutes",
  `les clés « an » (sauf paie), pour ${PROFILE.length} profils (BUERO + mitarbeiter). ${gerendert} rendus.`,
  "Un « 0 » (avec ou sans unité) rendu alors qu'aucune source n'est lue est un DÉFAUT présumé (à relire : un compteur de choses",
  "réellement comptées dans un exemple fixe n'en est pas un) ; « h » au lieu de « Std. » est un défaut d'unité.",
  "",
  "| fichier | composant | art | valeur | contexte | profils | propriétaire |",
  "|---|---|---|---|---|---|---|",
  ...liste.map((b) => `| \`${b.datei}\` | ${b.komp} | ${b.art === "h" ? "h statt Std." : "0 ohne Quelle"} | \`${zelle(b.wert)}\` | ${zelle(b.kontext)} | ${zelle(b.profile)} | ${zelle(b.eigentuemer)} |`),
  "",
  `## Non rendus sans props (${fehler.length}) — à couvrir par leurs bancs`,
  "",
  "| fichier | composant | raison |",
  "|---|---|---|",
  ...fehler.map((f) => `| \`${f.datei}\` | ${f.komp} | ${zelle(f.grund)} |`),
  "",
];
fs.mkdirSync(path.dirname(ZIEL), { recursive: true });
fs.writeFileSync(ZIEL, md.join("\n"));
console.log(`null-statt-0 : ${gerendert} rendus, ${liste.length} constats, ${fehler.length} non rendus → ${path.relative(WURZEL, ZIEL)}`);
