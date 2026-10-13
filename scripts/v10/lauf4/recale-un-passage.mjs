// Recalibrage en UN passage : tous les remaps sont calculés sur l'état
// d'origine, puis appliqués d'un coup. Trois étages de preuve, dans l'ordre :
// ① texte de la ligne de base unique aujourd'hui ; ② unique avec 3 lignes de
// contexte ; ③ décalage du voisin remappé le plus proche, texte vérifié.
// Les entrées exclues (écrites sur l'arbre d'aujourd'hui) ne sont pas lues.
// Usage : node recale_un_passage.mjs <racine> <rel> <base-git> [cle-exclue...]
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const [R, REL, BASE, ...EXCLUS] = process.argv.slice(2);
const MJS = join(R, "scripts/v10/lauf4/kontrollen.mjs");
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
const cites = [...new Set(s.match(new RegExp(quote(REL) + ":\\d+", "g")) || [])].map((c) => Number(c.split(":").pop())).sort((a, b) => a - b);

const t = (src, i) => ((src[i] || "").trim());
const ctx = (src, i) => [t(src, i - 2), t(src, i - 1), t(src, i)].join("\u0001");
const stales = [], plan = new Map();
for (const n of cites) {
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
let sorti = s;
for (const [n, [cible, preuve]] of [...plan].sort((x, y) => y[0] - x[0])) {
  sorti = sorti.split(`${REL}:${n}`).join(`${REL}:\u0000${cible}\u0000`);
  console.log(`:${n} -> :${cible} (${preuve})`);
}
sorti = sorti.replace(new RegExp(quote(REL) + ":\u0000(\\d+)\u0000", "g"), `${REL}:$1`);
for (let i = 0; i < coffres.length; i++) sorti = sorti.replace(`\u0000COFFRE${i}\u0000`, coffres[i]);
writeFileSync(MJS, sorti);
console.log(`${plan.size} remaps appliqués sur ${stales.length} périmées, ${cites.length} citations vues.`);
