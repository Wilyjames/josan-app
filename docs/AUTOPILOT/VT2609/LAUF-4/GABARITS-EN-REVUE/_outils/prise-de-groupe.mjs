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
// EXPORTÉE DEPUIS LE 15.10.2026, ET CE N'EST PAS UN DÉTAIL DE FORME. `groupe-au-catalogue.mjs`
// portait une COPIE de ce test ; j'ai réparé l'original et la copie est restée fausse, si bien que
// le catalogue rendait encore « 0 sans discriminant » alors que six de ses pas visent une prise de
// groupe. Un instrument qu'on corrige d'un côté et pas de l'autre ne protège de rien : la détection
// vit ICI et nulle part ailleurs, et les autres outils l'importent.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const DETAIL = process.argv.includes("--detail");
const fichiers = [];
(function w(d) { for (const e of readdirSync(d)) { const p = join(d, e);
  if (e === "node_modules" || e === "__tests__" || e === "diagnose") continue;
  if (statSync(p).isDirectory()) w(p); else if (/\.jsx$/.test(e)) fichiers.push(p.slice(R.length + 1)); } })(join(R, "src"));

const ANCRE_CONST = /data-anker="([^"]+)"/g;
const INTERPOLE = /(data-[a-z-]+|testId)=\{/;

// LA DÉTECTION, PAR SOURCE, ET EXPORTÉE — une seule définition pour toute la maison. Les autres
// outils l'importent (`groupe-au-catalogue.mjs`) et la réconciliation d'un écart entre deux arbres
// s'en sert aussi : CET-S1 a mesuré 247 là où j'avais 241, sur un socle plus avancé que ma base.
// Comparer deux arbres exige la MÊME fonction appliquée aux deux, pas deux copies qui divergent.
export function groupesDansSource(src) {
  const trouves = [], elems = new Set();
  const blocs = [];
  for (let i = 0; (i = src.indexOf(".map(", i)) !== -1; i += 5) {
    let d = 0, j = i + 4;
    for (; j < src.length; j++) { const c = src[j];
      if (c === "(") d++; else if (c === ")") { d--; if (d === 0) break; } }
    blocs.push([i, j]);
  }
  // Le discriminant doit être SUR LA BALISE DE L'ANCRE ou sur la RACINE de l'itération — les seuls
  // endroits qui distinguent une copie dans le DOM. Le test portait d'abord sur TOUT le corps de
  // l'itération : UNE seule valeur interpolée n'importe où dedans blanchissait toutes ses ancres, et
  // il a laissé passer `auditmappe.gleis.person` (AuditMappe.jsx:138, un `<li>` qui n'a que
  // `key={p.id || i}`, clef REACT, quand deux `data-stand={…}` vivent plus bas, :162-163) que le
  // catalogue cite quatre fois. Même faute d'un cran que celle que CET-S1 m'a signalée au niveau du
  // FICHIER, et que S1 et S2 ont retrouvée au niveau du COMPOSANT ENFANT.
  const baliseDe = (txt, k) => {
    let deb = k;
    while (deb > 0 && !(txt[deb] === "<" && /[A-Za-z]/.test(txt[deb + 1] || ""))) deb--;
    let d = 0;
    for (let i = deb; i < txt.length; i++) {
      if (txt[i] === "{") d++; else if (txt[i] === "}") d--;
      else if (txt[i] === ">" && d === 0) return txt.slice(deb, i + 1);
    }
    return txt.slice(deb, Math.min(txt.length, deb + 600));
  };
  ANCRE_CONST.lastIndex = 0; let m;
  while ((m = ANCRE_CONST.exec(src))) {
    const pos = m.index;
    const dedans = blocs.filter(([a, b]) => a < pos && pos < b).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).pop();
    if (!dedans) { elems.add(m[1]); continue; }          // hors map : une seule occurrence rendue
    const corps = src.slice(dedans[0], dedans[1]);
    const racine = baliseDe(corps, corps.indexOf("<"));
    if (INTERPOLE.test(baliseDe(src, pos)) || INTERPOLE.test(racine)) { elems.add(m[1]); continue; }
    trouves.push({ ancre: m[1], ligne: src.slice(0, pos).split("\n").length });
  }
  return { groupe: trouves, elementaire: elems };
}

export const groupe = []; export const elementaire = new Set();
for (const f of fichiers) {
  const r = groupesDansSource(readFileSync(join(R, f), "utf8"));
  for (const g of r.groupe) groupe.push({ f, ...g });
  for (const e of r.elementaire) elementaire.add(e);
}

export const parAncre = new Map();
for (const g of groupe) { const l = parAncre.get(g.ancre) || []; l.push(g); parAncre.set(g.ancre, l); }

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  console.log(`${fichiers.length} fichiers .jsx lus · ${elementaire.size} ancres constantes qui désignent un ÉLÉMENT (hors map, ou dans une itération qui porte une valeur interpolée)`);
  console.log(`${parAncre.size} ancres constantes DANS UNE ITÉRATION SANS AUCUNE VALEUR INTERPOLÉE — elles désignent un GROUPE, un pas qui les vise trouve N éléments\n`);
  for (const [a, l] of [...parAncre].sort((x, y) => y[1].length - x[1].length)) {
    console.log(`  ${a}`);
    for (const g of (DETAIL ? l : l.slice(0, 2))) console.log(`        ${g.f}:${g.ligne}`);
  }
  console.log(`\nÀ RELIRE À LA MAIN — l'outil lit le texte, pas l'arbre React : un discriminant posé par un composant enfant lui échappe.`);
  
}