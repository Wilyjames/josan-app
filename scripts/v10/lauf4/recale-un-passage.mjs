// Recalibrage en UN passage : tous les remaps sont calculés sur l'état
// d'origine, puis appliqués d'un coup. Trois étages de preuve, dans l'ordre :
// ① texte de la ligne de base unique aujourd'hui ; ② unique avec 3 lignes de
// contexte ; ③ décalage du voisin remappé le plus proche, texte vérifié.
// Les entrées exclues (écrites sur l'arbre d'aujourd'hui) ne sont pas lues.
// Usage : node recale_un_passage.mjs <racine> <rel> <base-git> [cle-exclue...]
//         [--citeur <rel-du-citeur>] [--nom <nom-cité>] [--essai]
//  --citeur : le fichier qui cite (défaut : kontrollen.mjs).
//  --nom    : le nom tel que le citeur l'écrit (défaut : <rel>), p. ex. le nom
//             nu « planung.js » ; un préfixe de chemin écrit devant doit être un
//             suffixe de <rel>, sinon la citation est celle d'un autre fichier.
//  --essai  : calcule et dit le plan, n'écrit rien.
//  --laisse : numéros cités à NE PAS recaler (p. ex. « 93,120 », déjà périmés
//             sur la base : les recaler suivrait un texte que le citeur ne
//             désigne pas). Dits, jamais tus.
//  Une plage « :N-M » recale ses deux bords ; « :84 » ne mord jamais « :845 ».
//  Une suite « X.js:99 et :116 », « X.js:124, :931 » recale aussi ses « :N »
//  nus (séparateur « , » / « et » / « und » / « and », backticks admis).
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const ARGV = process.argv.slice(2), OPT = {};
for (const k of ["--citeur", "--nom", "--laisse"]) { const i = ARGV.indexOf(k); if (i >= 0) { OPT[k] = ARGV[i + 1]; ARGV.splice(i, 2); } }
const ESSAI = ARGV.includes("--essai"); if (ESSAI) ARGV.splice(ARGV.indexOf("--essai"), 1);
const [R, REL, BASE, ...EXCLUS] = ARGV;
const MJS = join(R, OPT["--citeur"] || "scripts/v10/lauf4/kontrollen.mjs");
const NOM = OPT["--nom"] || REL;
const LAISSE = new Set((OPT["--laisse"] || "").split(",").filter(Boolean).map(Number));
const alt = execSync(`git show ${BASE}:${REL}`, { cwd: R, maxBuffer: 1 << 26 }).toString().split("\n");
const neu = readFileSync(join(R, REL), "utf8").split("\n");

let s = readFileSync(MJS, "utf8");
const coffres = [];
for (const cle of EXCLUS) {
  const m = `  ${JSON.stringify(cle)}: `;
  const i = s.indexOf(m);
  if (i < 0) continue;
  const fin = s.indexOf("\n", i);
  coffres.push(s.slice(i, fin));
  s = s.slice(0, i) + `\u0000COFFRE${coffres.length - 1}\u0000` + s.slice(fin);
}
const quote = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SUITE = "((?:`?\\s*(?:,|et|und|and)\\s*`?:\\d+(?:[-–]\\d+)?(?!\\d))*)";
const CIT = new RegExp("(?<![\\w./-])((?:[\\w.-]+/)*)" + quote(NOM) + ":(\\d+)(?:([-–])(\\d+))?(?!\\d)" + SUITE, "g");
const NU = /:(\d+)(?:([-–])(\d+))?/g;
const nus = (suite) => [...(suite || "").matchAll(NU)].flatMap((m) => (m[3] ? [+m[1], +m[3]] : [+m[1]]));
const estLeMien = (pre) => { const plein = (pre + NOM).replace(/^(\.\.?\/)+/, ""); return REL === plein || REL.endsWith("/" + plein); };
const cites = [...new Set([...s.matchAll(CIT)].filter((m) => estLeMien(m[1])).flatMap((m) => [...(m[4] ? [+m[2], +m[4]] : [+m[2]]), ...nus(m[5])]))].sort((a, b) => a - b);

const t = (src, i) => ((src[i] || "").trim());
const ctx = (src, i) => [t(src, i - 2), t(src, i - 1), t(src, i)].join("\u0001");
const stales = [], plan = new Map();
for (const n of cites) {
  if (LAISSE.has(n)) { console.log(`== :${n} laissé (--laisse)`); continue; }
  const a = t(alt, n - 1);
  if (!a) { console.log(`?? :${n} : la base n'a pas cette ligne`); continue; }
  if (a === t(neu, n - 1)) continue; // juste aujourd'hui, rien à faire
  stales.push(n);
}
// ① et ② : unicité, brute puis par contexte.
const restes = [];
for (const n of stales) {
  const a = t(alt, n - 1);
  const brut = [], fein = [];
  for (let i = 0; i < neu.length; i++) if (t(neu, i) === a) {
    brut.push(i + 1);
    if (ctx(neu, i) === ctx(alt, n - 1)) fein.push(i + 1);
  }
  const cible = brut.length === 1 ? brut[0] : fein.length === 1 ? fein[0] : null;
  if (cible) { plan.set(n, [cible, brut.length === 1 ? "unique" : "contexte"]); }
  else restes.push(n);
}
// ③ : décalage du voisin déjà résolu le plus proche, texte vérifié.
for (const n of restes) {
  const a = t(alt, n - 1);
  let meilleur = null;
  for (const [vn, [vc]] of plan) {
    const dist = Math.abs(vn - n);
    if (!meilleur || dist < meilleur[0]) meilleur = [dist, vc - vn];
  }
  if (!meilleur) { console.log(`!! :${n} : aucun voisin résolu`); continue; }
  const cand = n + meilleur[1];
  if (t(neu, cand - 1) === a) plan.set(n, [cand, `voisin d=${meilleur[1]}`]);
  else console.log(`!! :${n} : le candidat :${cand} ne porte pas « ${a.slice(0, 45)} »`);
}
// Application d'un coup : chaque cible posée est enveloppée de marqueurs,
// donc jamais relue comme source par les remplacements suivants.
// Un seul remplacement par expression : chaque nombre est lu sur l'état
// d'origine, jamais sur une cible déjà posée.
for (const [n, [cible, preuve]] of [...plan].sort((x, y) => y[0] - x[0])) console.log(`:${n} -> :${cible} (${preuve})`);
const neuf = (n) => (plan.has(+n) ? plan.get(+n)[0] : n);
let sorti = s.replace(CIT, (tout, pre, a, tiret, b, suite) =>
  (estLeMien(pre) ? `${pre}${NOM}:${neuf(a)}${b ? tiret + neuf(b) : ""}`
    + (suite || "").replace(NU, (_, x, t2, y) => `:${neuf(x)}${y ? t2 + neuf(y) : ""}`) : tout));
for (let i = 0; i < coffres.length; i++) sorti = sorti.replace(`\u0000COFFRE${i}\u0000`, coffres[i]);
if (!ESSAI) writeFileSync(MJS, sorti);
console.log(`${plan.size} remaps appliqués sur ${stales.length} périmées, ${cites.length} citations vues.`);
