// Z1 · lot F2B (13.12.2026) — l'index des fiches de clés (docs/schalter/*.md) que lit l'objectif « Jeder Schalter mit Fiche
// und Rückweg » (Administrator, ch. 11). Pour chaque clé nommée dans l'en-tête d'une fiche (8 premières lignes : `clé` ou
// read_from["clé"]), la fiche et si elle dit son retour (Retour / Rückweg / Inverse / zurück). Rien d'autre.
// Usage : node scripts/zwilling-fichen-index.mjs [--pruefen]  (--pruefen : code 1 si l'index committé n'est plus à jour)
import fs from "node:fs";
import path from "node:path";
import { istPaie } from "./paie-garde.mjs";

const DIR = "docs/schalter";
const ZIEL = "src/modules/zwillingRegler/leitstand/fichenIndex.json";
const SCHLUESSEL = /^(?!.*\.(js|jsx|md|sql|json|mjs)$)[a-z][a-z0-9_]*([.:][a-z0-9_.:-]+)+$/;

// GARDE DE PAIE (C2 I154f, 19.12.2026) : une fiche lohn* (lohn-*, lohnsaetze*) n'est JAMAIS lue, ni par ce script ni par les
// bancs qui appellent fichenIndex(). Ses entrées viennent de GESPERRT, un instantané figé tiré UNE fois de l'index committé
// (fichenIndex.json, 9cceb27ef3) par différence avec les fiches non-lohn — aucune fiche lohn ouverte pour le faire. L'index
// reste identique à l'octet (le Leitstand, laden.js « schalter_fiche », ne voit aucune différence). Si la LISTE des fiches
// lohn* change (noms seulement), le script s'arrête : l'instantané est à renouveler par le compte 1.
// C2 1219e (ordre COORD2 13:30Z) : « lohn » N'IMPORTE OÙ dans le nom (x-lohn-y.md, statistik-lohnkosten-server.md…), plus la
// règle commune (scripts/paie-garde.mjs#istPaie) sur le chemin entier — testé AVANT toute lecture. L'instantané GESPERRT a été
// renouvelé SANS ouvrir de fiche : index committé moins la sortie des fiches non-paie (scripts/c2-paie/fichen-sperre-erneuern.mjs).
export const NIE_LESEN = /lohn/i;
const nieLesen = (dir, f) => NIE_LESEN.test(f) || istPaie(path.join(dir, f));
const GESPERRT = "scripts/zwilling-fichen-index.gesperrt.json";

export function fichenIndex(dir = DIR, { ohneSperre = false } = {}) {
  const keys = {};
  const md = fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort();
  for (const f of md) {
    if (nieLesen(dir, f)) continue;   // paie : jamais lue
    const t = fs.readFileSync(path.join(dir, f), "utf8");
    const kopf = t.split("\n").slice(0, 8).join("\n");
    const rueck = /(^|\n)\s*(\*\*|#+\s*)?(retour|rückweg|rueckweg|inverse|zurück)/i.test(t) || /\b(retour|rückweg|inverse)\b/i.test(t);
    const gefunden = new Set();
    for (const m of kopf.matchAll(/`([^`\s]+)`/g)) { const k = m[1].replace(/^read_from\[["']?|["']?\]$/g, "").replace(/\s*=.*$/, ""); if (SCHLUESSEL.test(k)) gefunden.add(k); }
    for (const m of kopf.matchAll(/read_from\[\\?["']([^"'\\]+)\\?["']\]/g)) if (SCHLUESSEL.test(m[1])) gefunden.add(m[1]);
    for (const k of gefunden) keys[k] = keys[k] === true || rueck;
  }
  if (dir === DIR && !ohneSperre) {
    const sperre = JSON.parse(fs.readFileSync(GESPERRT, "utf8"));
    const lohnFichen = md.filter((f) => nieLesen(dir, f));
    if (JSON.stringify(lohnFichen) !== JSON.stringify(sperre.fichen)) {
      throw new Error(`${GESPERRT} : la liste des fiches lohn* a changé (${sperre.fichen.length} → ${lohnFichen.length}) — instantané à renouveler par le compte 1 (aucune fiche lohn n'est lue ici)`);
    }
    for (const [k, v] of Object.entries(sperre.keys)) keys[k] = keys[k] === true || v === true;
  }
  return { quelle: DIR, keys: Object.fromEntries(Object.entries(keys).sort(([a], [b]) => (a < b ? -1 : 1))) };
}

if (process.argv[1] && process.argv[1].endsWith("zwilling-fichen-index.mjs")) {
  const neu = JSON.stringify(fichenIndex(), null, 0) + "\n";
  if (process.argv.includes("--pruefen")) {
    const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
    if (alt !== neu) { console.error(`${ZIEL} ist nicht aktuell — node scripts/zwilling-fichen-index.mjs`); process.exit(1); }
  } else fs.writeFileSync(ZIEL, neu);
}
