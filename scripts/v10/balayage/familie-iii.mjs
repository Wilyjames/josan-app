// ============================================================
//  V10 · BALAYAGE FAMILLE (iii) — « le déclencheur manquant », traqué
//  par sa forme la plus mesurable : LA PROMESSE CHIFFRÉE SANS MÉCANISME.
//  Un texte d'écran qui promet « älter als 7 Tage » pendant que le
//  nombre 7 ne vit dans AUCUNE ligne de code du module est exactement le
//  défaut du Rückgabe-Radar (Q5, Wortlaut 160) : la règle est affichée,
//  lue, promise — et rien ne l'exécute.
//
//  MÉTHODE : premièrement, extraire des fichiers de production toutes
//  les chaînes littérales portant un nombre suivi d'une unité de temps
//  allemande (Tag, Woche, Monat, Stunde, Minute) ; deuxièmement,
//  chercher ce nombre dans le CODE du même fichier puis du même dossier,
//  chaînes et commentaires retirés ; troisièmement, ne rapporter que les
//  promesses dont le nombre est INTROUVABLE dans le code. En annexe :
//  l'inventaire des textes qui promettent « automatisch », le terrain de
//  chasse classique de la famille, livré SANS verdict.
//
//  HONNÊTETÉ : le nombre peut vivre ailleurs (une constante nommée dans
//  un autre module, une donnée de réglage) — chaque ligne est un
//  CANDIDAT à instruire, pas un condamné.
//
//  Usage : node scripts/v10/balayage/familie-iii.mjs
//  Sortie : docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-III.md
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
    if (statSync(p).isDirectory()) marcher(p);
    else if (/\.(js|jsx)$/.test(n) && !/__tests__|\.test\.|i18n\.auto/.test(p)) fichiers.push(p);
  }
})(SRC);

const RE_CHAINE = /(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g;
const RE_PROMESSE = /(\d{1,3})\s*(Tagen|Tage|Tag|Wochen|Woche|Monaten|Monate|Monat|Stunden|Stunde|Minuten|Minute)\b/g;

const sansChaines = (texte) => texte
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/(^|[^:])\/\/[^\n]*/g, "$1")
  .replace(RE_CHAINE, '""');

const codeParFichier = new Map(fichiers.map((f) => [f, sansChaines(readFileSync(f, "utf8"))]));
const dossiers = new Map();
for (const f of fichiers) {
  const d = dirname(f);
  if (!dossiers.has(d)) dossiers.set(d, []);
  dossiers.get(d).push(f);
}

const promesses = [];
const automatisch = [];
for (const f of fichiers) {
  const texte = readFileSync(f, "utf8");
  for (const m of texte.matchAll(RE_CHAINE)) {
    const chaine = m[2];
    if (chaine.length < 8) continue;
    const ligne = texte.slice(0, m.index).split("\n").length;
    if (/automatisch/i.test(chaine)) {
      automatisch.push({ fichier: relative(repo, f).replaceAll("\\", "/"), ligne, texte: chaine.slice(0, 110) });
    }
    for (const p of chaine.matchAll(RE_PROMESSE)) {
      const nombre = +p[1];
      if (nombre < 2) continue;
      const reNombre = new RegExp(`(?<![\\d.])${nombre}(?![\\d])`);
      const dansFichier = reNombre.test(codeParFichier.get(f));
      const dansDossier = dansFichier || dossiers.get(dirname(f)).some((x) => reNombre.test(codeParFichier.get(x)));
      if (dansDossier) continue;
      promesses.push({
        fichier: relative(repo, f).replaceAll("\\", "/"), ligne,
        promesse: `${p[1]} ${p[2]}`, texte: chaine.slice(0, 110),
      });
    }
  }
}
promesses.sort((a, b) => a.fichier.localeCompare(b.fichier) || a.ligne - b.ligne);

const jour = new Date().toISOString().slice(0, 10);
let md = `# BALAYAGE FAMILLE (iii) : LES PROMESSES CHIFFRÉES SANS MÉCANISME

Généré le ${jour} par scripts/v10/balayage/familie-iii.mjs. ${fichiers.length}
fichiers de production ; ${promesses.length} promesses dont le nombre ne vit
ni dans le code du fichier ni dans celui de son dossier (chaînes et
commentaires retirés) ; ${automatisch.length} textes « automatisch » en annexe.

AVERTISSEMENT : des CANDIDATS, pas des condamnés. Le nombre peut vivre
dans une constante d'un autre module ou dans un réglage. Le précédent qui
fonde la chasse : le Rückgabe-Radar promettait « älter als 7 Tage » et le
7 ne vivait nulle part (Q5, Wortlaut 160). Instruction par la campagne :
pour chaque ligne, trouver le code qui tient la promesse, ou nommer le
déclencheur manquant.

## Les promesses au nombre introuvable

| fichier | ligne | promesse | texte |
|---|---|---|---|
`;
for (const c of promesses) md += `| ${c.fichier} | ${c.ligne} | ${c.promesse} | ${c.texte.replace(/\|/g, "\\|")} |\n`;
md += `
## Annexe, sans verdict : les textes qui promettent « automatisch »

| fichier | ligne | texte |
|---|---|---|
`;
for (const c of automatisch) md += `| ${c.fichier} | ${c.ligne} | ${c.texte.replace(/\|/g, "\\|")} |\n`;
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "BALAYAGE-FAMILIE-III.md"), md);
console.log(`BALAYAGE (iii): ${promesses.length} promesses sans nombre au code, ${automatisch.length} textes automatisch.`);
console.log("Rapport: docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-III.md");
