// L'ANCRE FIXE POSÉE DANS UN COMPOSANT ENFANT INSTANCIÉ PLUSIEURS FOIS —
//   node _outils/prise-de-groupe-enfant.mjs
//
// L'ANGLE MORT QUE `prise-de-groupe.mjs` NE POUVAIT PAS VOIR, ET CE SONT LES PRODUCTRICES QUI L'ONT
// TROUVÉ, CHACUNE DE SON CÔTÉ. CET-S1 sur `verwaltungRepository.dokumentAnfordern` : l'ancre est
// fixe, posée dans `AnfordernKnopf` (VerwaltungBereich.jsx:120), instancié trois fois — l'ancre est
// donc HORS du `.map(` du fichier appelant, et l'outil d'origine, qui ne regarde que les itérations
// du fichier où l'ancre est écrite, ne la voit jamais. CET-S2 sur
// `koordinationRepository.todoPruefungAufheben` et `notationRepository.stellungnahmeAntworten` :
// même forme, `AufgabeZeile` (TeamleiterBereich.jsx:624) et `SchuldZeile`
// (StellungnahmeBereich.jsx:312), montés dans des itérations, sans aucune clef de rangée DOM —
// `key={t.id}` est une clef REACT, elle n'existe pas dans le DOM. Les deux avaient raison, et mon
// outil rendait « élémentaire » les trois.
//
// LE TEST. On relève les composants qui portent une ancre CONSTANTE, et on écarte celles qui sont
// discriminées SUR LEUR PROPRE BALISE ou sur la RACINE du composant — les seuls endroits qui
// distinguent une copie dans le DOM. Puis on compte les instanciations, et on rend DEUX listes qui
// ne valent pas pareil : (A) le composant est instancié DANS UNE ITÉRATION → N copies, c'est
// certain ; (B) il est instancié plusieurs fois DANS LE MÊME FICHIER → probable, à relire, car deux
// instanciations peuvent être exclusives. Ma version précédente mêlait les deux et rendait
// `LnPostfach` (74 ancres, deux écrans différents) comme prise de groupe : faux.
//
// ③ LA SEULE QUESTION QUI DÉCIDE POUR LE CATALOGUE est en fin de sortie : parmi ces ancres, quelles
// occurrences le catalogue vise-t-il SANS PORTÉE ? C'est là qu'il a trouvé les quatre pas de
// `tor-auditMappeRepository-gleisSetzen` sur `auditmappe.gleis.person`.
//
// CE QU'IL NE PRÉTEND PAS : lire JSX comme un arbre. Un discriminant posé par un composant
// GRAND-PARENT lui échappe encore, et une balise racine mal devinée peut blanchir à tort. LISTE À
// RELIRE, JAMAIS UN VERDICT.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const R = process.cwd();
const fichiers = [];
(function w(d) { for (const e of readdirSync(d)) { const p = join(d, e);
  if (e === "node_modules" || e === "__tests__" || e === "diagnose") continue;
  if (statSync(p).isDirectory()) w(p); else if (/\.jsx$/.test(e)) fichiers.push(p.slice(R.length + 1)); } })(join(R, "src"));
const src = new Map(fichiers.map((f) => [f, readFileSync(join(R, f), "utf8")]));
const borne = (t, k) => { let d = 0; for (let i = k; i < t.length; i++) { if (t[i] === "{") d++; else if (t[i] === "}") { d--; if (!d) return i; } } return -1; };
const INTERPOLE = /(data-[a-z-]+|testId)=\{/;
// 1. les composants déclarés, leur corps, et les ancres constantes dedans
const comps = [];
for (const [f, t] of src) {
  for (const m of t.matchAll(/(?:export\s+)?(?:default\s+)?function\s+([A-Z][A-Za-z0-9_]*)\s*\(/g)) {
    // le corps commence APRÈS la parenthèse de paramètres : le premier « { » est souvent
    // la déstructuration des props, et c'est ce qui a fait rendre « 5 composants » à ma
    // première version au lieu de 180.
    const par = t.indexOf("(", m.index);
    let d = 0, j = par;
    for (; j < t.length; j++) { const c = t[j]; if (c === "(") d++; else if (c === ")") { d--; if (!d) break; } }
    const k = t.indexOf("{", j);
    if (k === -1) continue;
    const fin = borne(t, k); if (fin === -1) continue;
    const corps = t.slice(k, fin + 1);
    // PAR ANCRE, ET NON PAR COMPOSANT : ma deuxième version excluait AufgabeZeile en entier
    // parce qu'UNE de ses ancres porte `data-koordination-key={t.id}` sur son propre input
    // (TeamleiterBereich.jsx:864) — les six autres, dont `todo-pruefung-aufheben`, n'ont rien.
    const baliseDe = (txt, k) => {
      let deb = k;
      while (deb > 0 && !(txt[deb] === "<" && /[A-Za-z]/.test(txt[deb + 1] || ""))) deb--;
      let d2 = 0;
      for (let i = deb; i < txt.length; i++) {
        if (txt[i] === "{") d2++; else if (txt[i] === "}") d2--;
        else if (txt[i] === ">" && d2 === 0) return txt.slice(deb, i + 1);
      }
      return txt.slice(deb, Math.min(txt.length, deb + 600));
    };
    const racine = baliseDe(corps, corps.indexOf("<"));
    const anc = [];
    for (const a of corps.matchAll(/data-anker="([^"]+)"/g)) {
      const bal = baliseDe(corps, a.index);
      if (INTERPOLE.test(bal) || INTERPOLE.test(racine)) continue;   // discriminée sur sa balise ou sur la racine
      anc.push(a[1]);
    }
    if (anc.length) comps.push({ f, nom: m[1], ligne: t.slice(0, m.index).split("\n").length, anc, corps });
  }
}
// 2. où chaque composant est instancié, et si c'est dans une itération
const dansMap = (t, pos) => {
  const blocs = [];
  for (let i = 0; (i = t.indexOf(".map(", i)) !== -1; i += 5) {
    let d = 0, j = i + 4;
    for (; j < t.length; j++) { const c = t[j]; if (c === "(") d++; else if (c === ")") { d--; if (!d) break; } }
    blocs.push([i, j]);
  }
  return blocs.filter(([a, b]) => a < pos && pos < b).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).pop() || null;
};
const trouves = [];
for (const c of comps) {
  const sites = [];
  for (const [f, t] of src) for (const m of t.matchAll(new RegExp(`<${c.nom}\\b`, "g"))) {
    const d = dansMap(t, m.index);
    const propsFin = t.indexOf(">", m.index);
    const props = t.slice(m.index, propsFin === -1 ? m.index + 300 : propsFin);
    sites.push({ f, ligne: t.slice(0, m.index).split("\n").length, iteration: !!d, props });
  }
  if (!sites.length) continue;
  const enBoucle = sites.filter((s) => s.iteration);
  // DEUX CRITÈRES, ET ILS NE VALENT PAS PAREIL — donc ils sont rendus séparément.
  // (A) instancié DANS une itération : il y a N copies à l'écran, c'est certain.
  // (B) instancié plusieurs fois DANS LE MÊME FICHIER : probable (c'est le cas que CET-S1
  //     décrit sur AnfordernKnopf), mais deux instanciations dans DEUX fichiers sont deux
  //     écrans différents et ne font aucune copie simultanée — ma version précédente les
  //     comptait et rendait LnPostfach (74 ancres) comme prise de groupe : faux.
  const parFichier = new Map();
  for (const x of sites) parFichier.set(x.f, (parFichier.get(x.f) || 0) + 1);
  const memeFichier = Math.max(...parFichier.values());
  if (!enBoucle.length && memeFichier < 2) continue;
  c.critere = enBoucle.length ? "A · dans une itération" : `B · ${memeFichier}× dans ${[...parFichier.entries()].find(([, n]) => n >= 2)[0]}`;
  // le composant reçoit-il un discriminant posé en ATTRIBUT DOM par l'appelant ? (key= est React, pas DOM)
  const discrDom = sites.some((s) => INTERPOLE.test(s.props));
  // ou le composant pose-t-il lui-même un attribut DOM interpolé autour de son ancre ?
  if (discrDom) continue;
  trouves.push({ ...c, sites: sites.length, enBoucle: enBoucle.length, critere: c.critere });
}
const A = trouves.filter((x) => x.enBoucle), B = trouves.filter((x) => !x.enBoucle);
console.log(`${comps.length} composants portent au moins une ancre constante SANS discriminant sur sa balise ni sur leur racine`);
console.log(`${A.length} sont instanciés DANS UNE ITÉRATION — N copies à l'écran, c'est certain`);
console.log(`${B.length} sont instanciés plusieurs fois DANS LE MÊME FICHIER — probable, à relire\n`);
const dire = (l) => { for (const x of l.sort((a, b) => b.anc.length - a.anc.length)) {
  console.log(`  ${x.nom} (${x.f}:${x.ligne}) · ${x.critere} · ${x.sites} instanciation(s) · ${x.anc.length} ancre(s)`);
  for (const a of [...new Set(x.anc)].slice(0, 8)) console.log(`        ${a}`); } };
console.log("=== A · CERTAIN : le composant est rendu dans une itération");
dire(A);
console.log("\n=== B · PROBABLE, À RELIRE : plusieurs instanciations dans un même fichier (elles peuvent être exclusives)");
dire(B);

// ③ ET LA SEULE QUESTION QUI DÉCIDE POUR LE CATALOGUE : en cite-t-il une sans portée ?
const DISCR = /\$\{|:has\(|:has-text\(|:text-is\(|:nth-|data-wert=/;
const CHAMPS = ["klick", "doppelklick", "fuelle", "waehle", "lies", "warte", "zeichne", "bestaetige", "lade", "geh"];
const DIR = join(R, "scripts/v10/lauf4/ecran/rezepte");
const ancA = new Set(A.flatMap((x) => x.anc));
const nus = [], portees = [];
for (const n of readdirSync(DIR).filter((e) => e.endsWith(".json"))) {
  const g = JSON.parse(readFileSync(join(DIR, n), "utf8"));
  for (const [i, pas] of (g.schritte || []).entries()) for (const c of CHAMPS) {
    const sel = pas[c];
    if (typeof sel !== "string") continue;
    for (const m of sel.matchAll(/\[data-anker="([^"]+)"\]/g)) {
      if (!ancA.has(m[1])) continue;
      const avant = sel.slice(0, m.index), apres = sel.slice(m.index + m[0].length);
      const colle = /^(:|\[)/.test(apres) && DISCR.test(apres.split(" ")[0]);
      (DISCR.test(avant) || colle ? portees : nus).push({ n, i: i + 1, c, a: m[1], sel });
    }
  }
}
console.log(`\n=== ③ LE CATALOGUE : ${portees.length} occurrence(s) de ces ancres AVEC portée · ${nus.length} SANS`);
for (const x of nus) console.log(`  ⚠ ${x.n} pas ${x.i} (${x.c}) → ${x.a}\n        ${x.sel.slice(0, 130)}`);
for (const x of portees) console.log(`  ok ${x.n} pas ${x.i} (${x.c}) → ${x.a}`);
