// ============================================================
//  V10 · BALAYAGE FAMILLE (iii) — « le déclencheur manquant », traqué
//  par sa forme la plus mesurable : LA PROMESSE CHIFFRÉE SANS MÉCANISME.
//  Un texte d'écran qui promet « älter als 7 Tage » pendant que le
//  nombre 7 ne vit dans AUCUNE ligne de code du module est exactement le
//  défaut du Rückgabe-Radar (Q5, Wortlaut 160) : la règle est affichée,
//  lue, promise — et rien ne l'exécute.
//
//  MÉTHODE : premièrement, découper chaque fichier de production en DEUX
//  matières par un seul balayage caractère par caractère — les chaînes
//  littérales d'un côté (on y lit les promesses), le code sans chaînes ni
//  commentaires de l'autre (on y cherche le nombre) ; deuxièmement,
//  extraire des chaînes tout nombre suivi d'une unité de temps allemande
//  (Tag, Woche, Monat, Stunde, Minute) ; troisièmement, ne rapporter que
//  les promesses dont le nombre est INTROUVABLE dans le code du fichier
//  puis de son dossier. En annexe : l'inventaire des textes qui
//  promettent « automatisch », terrain de chasse classique de la famille,
//  livré SANS verdict.
//
//  03.09.2026 — POURQUOI UN SEUL BALAYAGE ET PLUS DEUX PASSES DE REGEX.
//  L'instrument retirait d'abord les commentaires, puis les chaînes. Deux
//  aveuglements mesurés dans src/ cette nuit : (1) un commentaire français
//  (« l'écran », « d'un ») ouvrait une fausse chaîne pour l'extracteur,
//  qui pouvait en tirer une promesse que personne n'affiche ; (2) un `//`
//  DANS une chaîne (une URL, un chemin) coupait la fin de la ligne de code
//  avant qu'on y cherche le nombre — le mécanisme existait, l'instrument
//  le déclarait absent. Le balayage unique connaît son état (code,
//  commentaire, chaîne, gabarit) et ne peut plus se tromper de matière.
//
//  CE QUE LE BALAYAGE NE LIT PAS : __tests__ (dont les bancs d'agents
//  src/**/__tests__/agenten-<territoire>-*.test.js, où un défaut PROUVÉ
//  s'écrit `it.fails(...)` et se retourne en `it(...)` à la réparation :
//  une promesse y est une citation, jamais un écran) et i18n.auto.js.
//
//  HONNÊTETÉ : le nombre peut vivre ailleurs (une constante nommée dans
//  un autre module, une donnée de réglage) — chaque ligne est un
//  CANDIDAT à instruire, pas un condamné.
//
//  ÉTAT MESURÉ (03.09.2026, après les 15 agents qui ont posé les 31 règles
//  tranchées par le propriétaire ; mesure refaite, pas recopiée) : 293 fichiers de
//  production, 8 promesses dont le nombre ne vit ni dans le code du
//  fichier ni dans celui de son dossier, 143 textes « automatisch » en
//  annexe. Les règles du matin ont posé des PHRASES d'écran (Q1 « Datum
//  unlesbar », Q4 « Stunden gerundet angezeigt », Q10 la case (offen) du
//  PDF, Q14 les deux sujets de Mitteilungen, Q20 la phrase du panneau des
//  droits) : aucune ne promet un délai chiffré, et le compte des promesses
//  sans mécanisme n'a donc pas de raison d'avoir bougé de leur fait. C'est
//  le genre de non-mouvement qui ne vaut QUE s'il est remesuré — il l'est.
//
//  Usage : node scripts/v10/balayage/familie-iii.mjs
//  Sortie : docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-III.md
// ============================================================
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SRC = join(repo, "src");

const fichiers = [];
// 03.09.2026 : un dossier déjà visité ne se revisite pas — un lien
// symbolique qui pointe vers un parent ferait tourner la marche sans fin.
const dossiersVus = new Set();
(function marcher(d) {
  if (dossiersVus.has(d)) return;
  dossiersVus.add(d);
  for (const n of readdirSync(d).sort()) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) marcher(p);
    else if (/\.(js|jsx|ts|tsx|mjs)$/.test(n) && !/__tests__|\.test\.|i18n\.auto/.test(p)) fichiers.push(p);
  }
})(SRC);

const RE_PROMESSE = /(\d{1,3})\s*(Tagen|Tage|Tag|Wochen|Woche|Monaten|Monate|Monat|Stunden|Stunde|Minuten|Minute)\b/g;

/** 03.09.2026 — UN SEUL BALAYAGE, DEUX MATIÈRES. Rend les chaînes
 *  littérales (avec leur ligne) et le code débarrassé des chaînes ET des
 *  commentaires. L'état courant décide : dans un commentaire, une
 *  apostrophe n'ouvre rien ; dans une chaîne, `//` ne ferme rien. Une
 *  chaîne '…' ou "…" ne franchit pas la fin de ligne — ainsi un littéral
 *  d'expression régulière mal deviné n'abîme jamais plus d'une ligne. */
function decouper(texte) {
  const chaines = [];
  let code = "", i = 0, ligne = 1;
  while (i < texte.length) {
    const c = texte[i];
    if (c === "\n") { ligne++; code += "\n"; i++; continue; }
    if (c === "/" && texte[i + 1] === "/") {                      // commentaire de ligne
      while (i < texte.length && texte[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && texte[i + 1] === "*") {                      // commentaire de bloc
      i += 2;
      while (i < texte.length && !(texte[i] === "*" && texte[i + 1] === "/")) {
        if (texte[i] === "\n") { ligne++; code += "\n"; }
        i++;
      }
      i += 2;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {                    // chaîne ou gabarit
      const guillemet = c, depart = ligne;
      let valeur = "";
      i++;
      while (i < texte.length) {
        const d = texte[i];
        if (d === "\\") { valeur += texte[i + 1] ?? ""; i += 2; continue; }
        if (d === guillemet) { i++; break; }
        if (d === "\n") { ligne++; code += "\n"; if (guillemet !== "`") { i++; break; } }
        valeur += d; i++;
      }
      chaines.push({ ligne: depart, valeur });
      code += '""';
      continue;
    }
    code += c; i++;
  }
  return { chaines, code };
}

const decoupes = new Map(fichiers.map((f) => [f, decouper(readFileSync(f, "utf8"))]));
const dossiers = new Map();
for (const f of fichiers) {
  const d = dirname(f);
  if (!dossiers.has(d)) dossiers.set(d, []);
  dossiers.get(d).push(f);
}

const promesses = [];
const automatisch = [];
for (const f of fichiers) {
  const court = relative(repo, f).replaceAll("\\", "/");
  for (const { ligne, valeur } of decoupes.get(f).chaines) {
    if (valeur.length < 8) continue;
    if (/automatisch/i.test(valeur)) automatisch.push({ fichier: court, ligne, texte: valeur.slice(0, 110) });
    // 03.09.2026 : un commentaire `/* … */` DANS un gabarit n'est pas un
    // texte d'écran. src/styles.js l.381 porte « Wochen-Mosaik (7 Tage) »
    // au milieu de la grande feuille CSS — une promesse que personne ne
    // lit, et le premier faux candidat rendu par le balayage unique.
    for (const p of valeur.replace(/\/\*[\s\S]*?\*\//g, " ").matchAll(RE_PROMESSE)) {
      const nombre = +p[1];
      if (nombre < 2) continue;
      const reNombre = new RegExp(`(?<![\\d.])${nombre}(?![\\d])`);
      const dansFichier = reNombre.test(decoupes.get(f).code);
      const dansDossier = dansFichier || dossiers.get(dirname(f)).some((x) => reNombre.test(decoupes.get(x).code));
      if (dansDossier) continue;
      promesses.push({ fichier: court, ligne, promesse: `${p[1]} ${p[2]}`, texte: valeur.slice(0, 110) });
    }
  }
}
// Un rapport qui se compare d'un tick à l'autre doit sortir dans le même
// ordre à chaque fois, quelle que soit la marche du système de fichiers.
const parPlace = (a, b) => a.fichier.localeCompare(b.fichier) || a.ligne - b.ligne;
promesses.sort(parPlace);
automatisch.sort(parPlace);

// La date se lit à l'horloge, jamais en dur : un rapport daté d'un jour
// qui n'est pas le sien fait mentir tout ce qu'il porte.
const jour = new Date().toISOString().slice(0, 10);
let md = `# BALAYAGE FAMILLE (iii) : LES PROMESSES CHIFFRÉES SANS MÉCANISME

Généré le ${jour} par scripts/v10/balayage/familie-iii.mjs. ${fichiers.length}
fichiers de production (les bancs \`__tests__\`, ceux des agents compris, et
\`i18n.auto.js\` restent hors du balayage) ; ${promesses.length} promesses dont le
nombre ne vit ni dans le code du fichier ni dans celui de son dossier
(chaînes et commentaires séparés par un seul balayage, 03.09.2026) ;
${automatisch.length} textes « automatisch » en annexe.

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
const barre = (t) => t.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
for (const c of promesses) md += `| ${c.fichier} | ${c.ligne} | ${c.promesse} | ${barre(c.texte)} |\n`;
md += `
## Annexe, sans verdict : les textes qui promettent « automatisch »

| fichier | ligne | texte |
|---|---|---|
`;
for (const c of automatisch) md += `| ${c.fichier} | ${c.ligne} | ${barre(c.texte)} |\n`;
const sortie = join(repo, "docs", "AUTOPILOT", "V10", "BALAYAGE-FAMILIE-III.md");
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, md);
console.log(`BALAYAGE (iii): ${promesses.length} promesses sans nombre au code, ${automatisch.length} textes automatisch.`);
console.log("Rapport: docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-III.md");
