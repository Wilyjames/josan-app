// COMBIEN DE PRISES DE L'APP DÉSIGNENT UN GROUPE AU LIEU D'UN ÉLÉMENT ? —
//   node _outils/prise-de-groupe.mjs [--detail]
//
// LA FAMILLE QUE LA COORDINATION VEUT COMPTER. Trois lots l'ont rencontrée séparément le 15.10 :
// `bewertungHinzufuegen` (des boutons générés par `aktionen.map`, tous porteurs de LA MÊME ancre
// constante, StellungnahmeBereich.jsx:857), les deux gabarits de S3 qui identifiaient une rangée par
// le TEXTE de son `typName`, et les composants partagés d'ANC1. Même forme à chaque fois : UNE PRISE
// QUI DÉSIGNE UN GROUPE. Un pas qui la vise trouve N éléments et tombe en mode strict.
//
// LE TEST, ET IL EST VOLONTAIREMENT ÉTROIT. Une ancre CONSTANTE rendue à l'intérieur d'un `.map(`
// est répétée une fois par élément de la liste. Elle ne désigne un élément que si cette même
// itération porte aussi une valeur INTERPOLÉE qui distingue l'élément — `data-x-key={o.id}`,
// `data-wert="..."` d'un bouton unique, `testId={"x-" + d.id}`. C'est l'idiome des 7 gabarits que
// j'ai posés : une clef par rangée, une ancre fixe par geste à l'intérieur. S'il n'y a AUCUNE
// interpolation dans l'itération la plus intérieure qui porte l'ancre, la prise est de groupe.
//
// CE QUE L'OUTIL NE PRÉTEND PAS. Il lit le texte, pas l'arbre React : une ancre dont le
// discriminant est posé par un composant enfant (un `testId` passé en prop) lui échappe, et il
// comptera de groupe une prise qui n'en est pas une. C'EST DONC UNE LISTE À RELIRE, PAS UN VERDICT —
// la même règle que pour `prise-par-nom.mjs`, dont j'ai appris cette nuit qu'il ne prouvait qu'une
// moitié de l'idiome.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const R = process.cwd();
const DETAIL = process.argv.includes("--detail");
const fichiers = [];
(function w(d) { for (const e of readdirSync(d)) { const p = join(d, e);
  if (e === "node_modules" || e === "__tests__" || e === "diagnose") continue;
  if (statSync(p).isDirectory()) w(p); else if (/\.jsx$/.test(e)) fichiers.push(p.slice(R.length + 1)); } })(join(R, "src"));

const ANCRE_CONST = /data-anker="([^"]+)"/g;
const INTERPOLE = /(data-[a-z-]+|testId)=\{/;
const groupe = []; const elementaire = new Set();
for (const f of fichiers) {
  const src = readFileSync(join(R, f), "utf8");
  // les blocs `.map(` : de l'occurrence jusqu'à la fermeture de sa parenthèse
  const blocs = [];
  for (let i = 0; (i = src.indexOf(".map(", i)) !== -1; i += 5) {
    let d = 0, j = i + 4;
    for (; j < src.length; j++) { const c = src[j];
      if (c === "(") d++; else if (c === ")") { d--; if (d === 0) break; } }
    blocs.push([i, j]);
  }
  ANCRE_CONST.lastIndex = 0; let m;
  while ((m = ANCRE_CONST.exec(src))) {
    const pos = m.index;
    // l'itération la PLUS INTÉRIEURE qui contient l'ancre
    const dedans = blocs.filter(([a, b]) => a < pos && pos < b).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).pop();
    if (!dedans) { elementaire.add(m[1]); continue; }   // hors map : une seule occurrence rendue
    const corps = src.slice(dedans[0], dedans[1]);
    if (INTERPOLE.test(corps)) { elementaire.add(m[1]); continue; }
    const ligne = src.slice(0, pos).split("\n").length;
    groupe.push({ f, ligne, ancre: m[1] });
  }
}
const parAncre = new Map();
for (const g of groupe) { const l = parAncre.get(g.ancre) || []; l.push(g); parAncre.set(g.ancre, l); }
console.log(`${fichiers.length} fichiers .jsx lus · ${elementaire.size} ancres constantes qui désignent un ÉLÉMENT (hors map, ou dans une itération qui porte une valeur interpolée)`);
console.log(`${parAncre.size} ancres constantes DANS UNE ITÉRATION SANS AUCUNE VALEUR INTERPOLÉE — elles désignent un GROUPE, un pas qui les vise trouve N éléments\n`);
for (const [a, l] of [...parAncre].sort((x, y) => y[1].length - x[1].length)) {
  console.log(`  ${a}`);
  for (const g of (DETAIL ? l : l.slice(0, 2))) console.log(`        ${g.f}:${g.ligne}`);
}
console.log(`\nÀ RELIRE À LA MAIN — l'outil lit le texte, pas l'arbre React : un discriminant posé par un composant enfant lui échappe.`);
