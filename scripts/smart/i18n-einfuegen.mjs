// ============================================================
//  SMART v2 — INSÉRER DES TRADUCTIONS DANS src/i18n.auto.js, PAR INSERTION
//  CIBLÉE (jamais complete-i18n.cjs, qui régénère et écrase).
//
//  Usage : node scripts/smart/i18n-einfuegen.mjs <fichier.json>
//  Le JSON : { "<clé allemande>": { fr, en, tr, pl, ro } }.
//  Une clé déjà écrite dans une langue n'est PAS réécrite (i18n.doublons
//  refuse une clé écrite deux fois) ; l'outil le dit, langue par langue.
//  L'insertion se fait en tête du bloc de chaque langue, après `"xx": {`.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const datei = process.argv[2];
if (!datei) { console.error("usage: node scripts/smart/i18n-einfuegen.mjs <fichier.json>"); process.exit(2); }
const eintraege = JSON.parse(readFileSync(resolve(datei), "utf8"));
const pfad = resolve("src/i18n.auto.js");
const zeilen = readFileSync(pfad, "utf8").split("\n");

const kopf = (lang) => zeilen.findIndex((l) => l.trim() === `"${lang}": {`);
const esc = (s) => JSON.stringify(String(s));
const vorhanden = (lang, key) => {
  const start = kopf(lang);
  const naechste = SPRACHEN.map(kopf).filter((i) => i > start);
  const ende = naechste.length ? Math.min(...naechste) : zeilen.length;
  const such = `    ${esc(key)}:`;
  for (let i = start; i < ende; i++) if (zeilen[i].startsWith(such)) return true;
  return false;
};

let eingefuegt = 0, uebersprungen = 0;
// De la dernière langue vers la première : les indices des blocs du haut ne
// bougent pas pendant qu'on insère dans ceux du bas.
for (const lang of [...SPRACHEN].reverse()) {
  const i = kopf(lang);
  if (i < 0) { console.error(`bloc "${lang}" introuvable`); process.exit(1); }
  const neu = [];
  for (const [key, trad] of Object.entries(eintraege)) {
    if (!trad || typeof trad[lang] !== "string" || !trad[lang]) { console.error(`${lang}: pas de traduction pour ${esc(key)}`); process.exit(1); }
    if (vorhanden(lang, key)) { uebersprungen++; continue; }
    neu.push(`    ${esc(key)}: ${esc(trad[lang])},`);
    eingefuegt++;
  }
  if (neu.length) zeilen.splice(i + 1, 0, `    // 07.10.2026 - SMART v2 (clauses 380 a 387) : la couche visible, les sept mots`, ...neu);
}
writeFileSync(pfad, zeilen.join("\n"), "utf8");
console.log(`i18n : ${eingefuegt} insérées, ${uebersprungen} déjà présentes.`);
