// ============================================================
//  V10 · BALAYAGE FAMILLE (ii) — « une valeur que personne ne lit »
//  (KONZEPT-V10.md, chapitre 4.3). Cherche mécaniquement les exports de
//  src/ qu'aucun fichier de production n'importe ni n'utilise.
//
//  HONNÊTETÉ DU PROCÉDÉ : heuristique textuelle. Un usage dynamique,
//  une ré-exportation ou une convention inhabituelle peuvent produire un
//  faux positif. Les résultats sont des CANDIDATS à instruire, jamais
//  des verdicts — la leçon du garde-fou qui cache le manque, et celle
//  du Wortlaut 158 (le réglage ÜZ ressemble à du code mort et il est
//  VOULU), s'appliquent à chaque ligne du rapport.
//
//  Usage : node scripts/v10/balayage/familie-ii.mjs
//  Sortie : docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-II.md
// ============================================================

import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SRC = join(repo, "src");

const fichiers = [];
(function marcher(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== "node_modules") marcher(p); }
    else if (/\.(js|jsx)$/.test(n)) fichiers.push(p);
  }
})(SRC);

const estTest = (p) => /__tests__|\.test\./.test(p);
const production = fichiers.filter((p) => !estTest(p));
const tests = fichiers.filter(estTest);

// Les exports déclarés, fichier par fichier.
const RE_EXPORT = /export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
const declarations = [];
for (const f of production) {
  const texte = readFileSync(f, "utf8");
  for (const m of texte.matchAll(RE_EXPORT)) {
    declarations.push({ nom: m[1], fichier: f });
  }
}

// Combien de lecteurs, hors du fichier qui déclare.
const contenus = new Map(fichiers.map((f) => [f, readFileSync(f, "utf8")]));
const compterLecteurs = (nom, sauf, liste) => {
  let n = 0;
  const re = new RegExp(`(?<![A-Za-z0-9_$.])${nom}(?![A-Za-z0-9_$])`);
  for (const f of liste) {
    if (f === sauf) continue;
    if (re.test(contenus.get(f))) n++;
  }
  return n;
};

const candidats = [];
for (const d of declarations) {
  const prod = compterLecteurs(d.nom, d.fichier, production);
  if (prod > 0) continue;
  const test = compterLecteurs(d.nom, d.fichier, tests);
  candidats.push({ nom: d.nom, fichier: relative(repo, d.fichier).replaceAll("\\", "/"), test });
}
candidats.sort((a, b) => a.fichier.localeCompare(b.fichier) || a.nom.localeCompare(b.nom));

const jour = new Date().toISOString().slice(0, 10);
let md = `# BALAYAGE FAMILLE (ii) : LES EXPORTS SANS LECTEUR DE PRODUCTION

Généré le ${jour} par scripts/v10/balayage/familie-ii.mjs (V10, l'organe des
balayages). ${declarations.length} exports examinés dans ${production.length}
fichiers de production ; ${candidats.length} candidats sans aucun lecteur de
production hors de leur propre fichier.

AVERTISSEMENT, à relire avant toute action : ceci est une liste de
CANDIDATS, pas de condamnés. Trois pièges connus et documentés :
premièrement, un usage dynamique ou une convention inhabituelle échappe à
la détection textuelle ; deuxièmement, certains « code mort » sont VOULUS
et protégés par le Wortlaut (l'exemple canonique est l'entrée 158, le
réglage ÜZ) ; troisièmement, un export lu seulement par les bancs peut
être une surface de test légitime. Chaque candidat exige l'instruction
complète de la campagne : mesure, question s'il le faut, jamais de
suppression sans motif écrit.

| export | fichier | lecteurs de test |
|---|---|---|
`;
for (const c of candidats) md += `| ${c.nom} | ${c.fichier} | ${c.test} |\n`;
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "BALAYAGE-FAMILIE-II.md"), md);
console.log(`BALAYAGE: ${declarations.length} exports, ${candidats.length} candidats sans lecteur de production.`);
console.log("Rapport: docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-II.md");
