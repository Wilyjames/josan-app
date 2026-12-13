// Z1 · lot F2B (13.12.2026) — l'index des fiches de clés (docs/schalter/*.md) que lit l'objectif « Jeder Schalter mit Fiche
// und Rückweg » (Administrator, ch. 11). Pour chaque clé nommée dans l'en-tête d'une fiche (8 premières lignes : `clé` ou
// read_from["clé"]), la fiche et si elle dit son retour (Retour / Rückweg / Inverse / zurück). Rien d'autre.
// Usage : node scripts/zwilling-fichen-index.mjs [--pruefen]  (--pruefen : code 1 si l'index committé n'est plus à jour)
import fs from "node:fs";
import path from "node:path";

const DIR = "docs/schalter";
const ZIEL = "src/modules/zwillingRegler/leitstand/fichenIndex.json";
const SCHLUESSEL = /^(?!.*\.(js|jsx|md|sql|json|mjs)$)[a-z][a-z0-9_]*([.:][a-z0-9_.:-]+)+$/;

export function fichenIndex(dir = DIR) {
  const keys = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const t = fs.readFileSync(path.join(dir, f), "utf8");
    const kopf = t.split("\n").slice(0, 8).join("\n");
    const rueck = /(^|\n)\s*(\*\*|#+\s*)?(retour|rückweg|rueckweg|inverse|zurück)/i.test(t) || /\b(retour|rückweg|inverse)\b/i.test(t);
    const gefunden = new Set();
    for (const m of kopf.matchAll(/`([^`\s]+)`/g)) { const k = m[1].replace(/^read_from\[["']?|["']?\]$/g, "").replace(/\s*=.*$/, ""); if (SCHLUESSEL.test(k)) gefunden.add(k); }
    for (const m of kopf.matchAll(/read_from\[\\?["']([^"'\\]+)\\?["']\]/g)) if (SCHLUESSEL.test(m[1])) gefunden.add(m[1]);
    for (const k of gefunden) keys[k] = keys[k] === true || rueck;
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
