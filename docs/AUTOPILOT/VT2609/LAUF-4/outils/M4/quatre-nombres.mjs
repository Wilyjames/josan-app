#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT M4 · LES QUATRE NOMBRES D'UNE COURSE, ET LE REFUS
//  DE N'EN PUBLIER QU'UN
//
//  POURQUOI CET OUTIL EXISTE : il est né de deux corrections du même jour,
//  une de chaque côté, et aucune des deux n'était une erreur de calcul.
//
//    · MOI (correction n° 11). J'ai publié « le dossier coûte 717,61 s ».
//      C'était l'en-tête `Duration`, donc un MUR — mais mesuré sur un dossier
//      qui contenait encore mon propre banc, et 76 % de ce mur a tourné à côté
//      d'un second `vitest` (548 s de recouvrement, 4 cœurs). Trois fautes
//      dans un nombre, et la question qui les a sorties ne demandait qu'une
//      étiquette d'unité.
//    · D2. Elle a publié « −33,5 s sur la somme du dossier » et « −68 % » —
//      le premier tiré d'une comparaison avant/après sans mesure du bruit, le
//      second d'une course d'UN SEUL fichier présentée comme un résultat de
//      dossier. Elle a relancé et retiré les deux elle-même.
//
//  CE QUE LES DEUX FAUTES ONT EN COMMUN : un nombre juste, publié sans ce qui
//  le rend lisible. D'où les trois règles, qui sont ici MÉCANIQUES et non
//  morales :
//    ① un total ne dit pas son unité — donc chaque nombre sort AVEC sa
//      définition, jamais seul ;
//    ② un mur ne dit pas avec qui il l'a partagé, ni ce qui l'observait —
//      donc la population des fichiers est imprimée, et un mur réclame la
//      vérification de non-partage ;
//    ③ un chiffre d'une seule course ne dit pas son bruit — donc UNE course
//      est REFUSÉE, sauf aveu explicite qui s'imprime dans la sortie.
//
//  ET CE QU'IL NE FAIT PAS, DIT D'ABORD : il ne moyenne jamais. Il imprime
//  l'ÉTENDUE (min → max) course par course. On ne moyenne pas des
//  divergences, on les nomme. Il ne juge rien non plus : il n'a pas de nombre
//  déclaré, donc il ne peut pas rougir sur un verdict — il rougit seulement
//  sur SON PROPRE usage, ce qui est le seul refus qu'un instrument de mesure
//  de coût peut honnêtement opposer.
//
//  USAGE
//    node outils/M4/quatre-nombres.mjs <rapport1.json> [<rapport2.json> …]
//    node outils/M4/quatre-nombres.mjs --une-seule-course <rapport.json>
//    (option --fichiers=N : combien de porteurs imprimer, défaut 6)
//
//  OÙ TROUVER LES RAPPORTS
//    npx vitest run <chemin> --reporter=default --reporter=json \
//        --outputFile=/tmp/....json
//
//  EXIT  0 si la lecture tient ; 1 si une seule course est donnée sans aveu,
//        si un rapport est illisible, ou si les courses ne portent pas la
//        MÊME population de fichiers (comparer deux populations différentes
//        est la faute n° 11 elle-même).
// ============================================================
import fs from "node:fs";

const args = process.argv.slice(2);
const aveu = args.includes("--une-seule-course");
const nF = Number((args.find((a) => a.startsWith("--fichiers=")) || "").split("=")[1] || 6);
const chemins = args.filter((a) => !a.startsWith("--"));

if (!chemins.length) {
  console.log("USAGE  node outils/M4/quatre-nombres.mjs <rapport1.json> [<rapport2.json> …]");
  process.exit(1);
}
if (chemins.length === 1 && !aveu) {
  console.log("REFUS  une seule course ne dit pas son bruit.");
  console.log("");
  console.log("  D2 a retiré deux chiffres sur trois en relançant. Et chez elle, deux");
  console.log("  courses COMPARABLES du même dossier ont bougé de 21,8 s sur la somme");
  console.log("  par fichier sans qu'aucun fichier ne change. Donne-m'en au moins");
  console.log("  deux, ou avoue :");
  console.log("");
  console.log(`  node outils/M4/quatre-nombres.mjs --une-seule-course ${chemins[0]}`);
  console.log("");
  console.log("  L'aveu s'imprimera dans la sortie, pour que personne ne cite le");
  console.log("  nombre sans savoir qu'il est seul.");
  process.exit(1);
}

function lis(p) {
  let j;
  try { j = JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return { err: `${p} illisible (${e.message})` }; }
  const R = j.testResults;
  if (!Array.isArray(R) || !R.length) return { err: `${p} ne porte pas de testResults` };
  let murFichiers = 0, sommeEssais = 0, nEssais = 0, min = Infinity, max = -Infinity;
  const fichiers = [];
  for (const f of R) {
    const d = (f.endTime && f.startTime) ? f.endTime - f.startTime : 0;
    murFichiers += d; min = Math.min(min, f.startTime); max = Math.max(max, f.endTime);
    let s = 0;
    for (const a of f.assertionResults || []) { s += a.duration || 0; nEssais++; }
    sommeEssais += s;
    fichiers.push({ nom: String(f.name).replace(/^.*\/(src|docs)\//, "$1/"), d: d / 1000, s: s / 1000, n: (f.assertionResults || []).length });
  }
  return { p, nFichiers: R.length, nEssais, A: (max - min) / 1000, B: murFichiers / 1000, C: sommeEssais / 1000, fichiers };
}

const courses = chemins.map(lis);
const mauvais = courses.filter((c) => c.err);
if (mauvais.length) { for (const m of mauvais) console.log("ROUGE  " + m.err); process.exit(1); }

// ── RÈGLE ② : la population AVANT les durées. Comparer deux populations
//    différentes est exactement la faute n° 11 (un banc de plus dans la
//    course, et le mur triple sans que rien ne le dise).
const pops = [...new Set(courses.map((c) => `${c.nFichiers} fichiers / ${c.nEssais} essais`))];
console.log("LA POPULATION, AVANT TOUTE DURÉE");
for (const c of courses) console.log(`  ${String(c.nFichiers).padStart(4)} fichiers · ${String(c.nEssais).padStart(5)} essais   ${c.p}`);
if (pops.length > 1) {
  console.log("");
  console.log("ROUGE  les courses ne portent PAS la même population :");
  for (const p of pops) console.log(`         ${p}`);
  console.log("  Un mur ne se compare pas d'une population à l'autre. C'est la");
  console.log("  correction n° 11 : un fichier de plus dans la course, et le mur");
  console.log("  change sans que le total le dise.");
  process.exit(1);
}
console.log("");

const etendue = (k, u = "s") => {
  const v = courses.map((c) => c[k]);
  const lo = Math.min(...v), hi = Math.max(...v);
  const corps = courses.map((c) => c[k].toFixed(2)).join(" · ");
  return courses.length === 1
    ? `${lo.toFixed(2)} ${u}`
    : `${corps} ${u}   → étendue ${(hi - lo).toFixed(2)} ${u} (${(hi ? (hi - lo) / hi * 100 : 0).toFixed(1)} %)`;
};

console.log("LES NOMBRES, CHACUN AVEC SA DÉFINITION — ET JAMAIS DE MOYENNE");
console.log(`  A · MUR              max(endTime) − min(startTime)            ${etendue("A")}`);
console.log(`  B · SOMME / FICHIER  Σ (endTime − startTime)                  ${etendue("B")}`);
console.log(`  C · SOMME / ESSAI    Σ duration des assertionResults          ${etendue("C")}`);
console.log("");
console.log("  A est ce que l'en-tête `Duration` imprime (vérifié à 0,2 s près des");
console.log("  deux côtés, deux branches). B compte une seconde autant de fois qu'il");
console.log("  y a d'ouvriers à cet instant. C ne compte NI `setup`, NI `import`, NI");
console.log("  `transform` — et l'en-tête `tests` est un QUATRIÈME nombre, qui n'est");
console.log("  ni B ni C parce qu'il somme par ouvrier, `setup` et `import` compris.");
console.log("  Rapport mesuré entre les extrêmes : 3,1 chez M4 comme chez D2.");
console.log("");

// ── RÈGLE ① appliquée aux porteurs : « hors essais » dit OÙ chercher.
console.log(`LES PORTEURS, PAR « HORS ESSAIS » — le nombre qui dit OÙ chercher (${nF} premiers)`);
const parNom = new Map();
for (const c of courses) for (const f of c.fichiers) {
  if (!parNom.has(f.nom)) parNom.set(f.nom, []);
  parNom.get(f.nom).push(f);
}
const lignes = [...parNom.entries()].map(([nom, v]) => {
  const hs = v.map((x) => x.d - x.s);
  return { nom, n: v[0].n, hsLo: Math.min(...hs), hsHi: Math.max(...hs),
    dLo: Math.min(...v.map((x) => x.d)), dHi: Math.max(...v.map((x) => x.d)),
    sLo: Math.min(...v.map((x) => x.s)), sHi: Math.max(...v.map((x) => x.s)) };
}).sort((a, b) => b.hsHi - a.hsHi);
for (const l of lignes.slice(0, nF)) {
  const e = (lo, hi) => (courses.length === 1 ? lo.toFixed(1) : `${lo.toFixed(1)}–${hi.toFixed(1)}`);
  console.log(`  hors essais ${e(l.hsLo, l.hsHi).padStart(13)} s   fichier ${e(l.dLo, l.dHi).padStart(13)} s   essais ${e(l.sLo, l.sHi).padStart(13)} s   n=${String(l.n).padStart(4)}  ${l.nom}`);
}
console.log("");
console.log("  « HORS ESSAIS » = durée du fichier − somme de ses essais : ce qui est");
console.log("  payé AVANT qu'une clause tourne (`beforeAll`, `setup`, `import`). Un");
console.log("  fichier à 118 s de durée pour 2,7 s d'essais n'est pas lent par ses");
console.log("  clauses — et le pourcentage « du dossier » ne le disait pas. La lecture");
console.log("  est de M4 sur le relevé, le chiffre utile est de D2.");
console.log("");

if (courses.length === 1) {
  console.log("AVEU IMPRIMÉ, PARCE QU'IL A ÉTÉ EXIGÉ EN LIGNE DE COMMANDE :");
  console.log("  CECI EST UNE SEULE COURSE. Elle ne dit pas son bruit. Chez D2, deux");
  console.log("  courses comparables du même dossier ont bougé de 21,8 s sur B sans");
  console.log("  qu'aucun fichier ne change. Ne cite aucun de ces nombres comme un");
  console.log("  écart tant qu'une seconde course ne l'a pas borné.");
} else {
  console.log("CE QUE L'ÉTENDUE AUTORISE À DIRE :");
  console.log("  un écart plus petit que l'étendue de la même mesure n'est pas un");
  console.log("  effet. Et l'étendue ci-dessus est mesurée sur CETTE population :");
  console.log("  elle ne se prête à aucune autre.");
}
