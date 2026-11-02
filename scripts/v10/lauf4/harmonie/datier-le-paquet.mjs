// ============================================================
//  DATER DES PAQUETS SUR LE DISQUE : DE QUEL ARBRE VIENNENT-ILS ?
//
//  LE PIÈGE (mesuré par la fenêtre Plugin, commit f1b4dc6e2) : `preview_start`
//  par NOM lit le `launch.json` du checkout PRINCIPAL et lance Vite depuis
//  CETTE racine. Une fenêtre qui travaille dans un worktree mesure alors l'app
//  de l'arbre principal — à 4fb68befc, 2 082 commits de retard — en croyant
//  mesurer la sienne.
//
//  LE TEST PAR NOMS D'IDENTIFIANTS NE MARCHE QUE SUR LA SOURCE. Compter
//  `kastenFortsetzen`, `WOCHENPLAN_DICHTE_KEY`, `uebersetzungenLaden`,
//  `zeilenOrdnen` départage deux `App.jsx` (2-3 contre 0) et départage deux
//  serveurs VITE, qui servent des modules non minifiés. Sur un `dist`
//  construit, il ne départage RIEN : mesuré le 13.10 sur trois paquets — la
//  copie figée du J0, le `dist` de ce worktree et celui de l'arbre principal —
//  les trois lisent 0 / 0 / 1 / 0. Le minificateur mâche ces noms.
//
//  CE QUI SURVIT À LA MINIFICATION : les LITTÉRAUX. On marque donc par la
//  VALEUR, pas par le nom de la constante — un nom se renomme, et ici le
//  minificateur le renomme pour nous. Et les marqueurs se CALCULENT : une liste
//  en dur vieillit dès la prochaine fusion.
//
//  CE QU'IL ÉTABLIT : la LIGNÉE et le MILLÉSIME, pas l'IDENTITÉ. Deux branches
//  nées du même socle portent les mêmes littéraux. Pour l'identité, c'est le
//  nom du morceau d'entrée qui tranche (il porte l'empreinte de son contenu) :
//  `paquet-servi.mjs --attendu-entree index-XXXX.js`, sur le serveur.
//
//  UNE SEULE IMPLÉMENTATION : le calcul des marqueurs vit dans
//  `paquet-servi.mjs` et s'importe. Deux copies dériveraient.
//
//   node scripts/v10/lauf4/harmonie/datier-le-paquet.mjs \
//        --paquet C:/Users/wilfr/JosanV10/lauf4-dist-B5qs7fIN \
//        [--paquet <autre>] [--reference C:/Users/wilfr/josan-app]
// ============================================================
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marqueursCalcules } from "./paquet-servi.mjs";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const args = process.argv.slice(2);
const vals = (n) => args.map((a, i) => (a === n ? args[i + 1] : null)).filter(Boolean);
const arg = (n, d) => vals(n)[0] || d;
const PAQUETS = vals("--paquet");

const calc = marqueursCalcules(arg("--reference", "C:/Users/wilfr/josan-app"));
console.log(`### DATER UN PAQUET · arbre ${W}\n    reference : ${calc.reference}\n`);
if (!calc.utilisable) {
  // Une référence absente ne donne pas un bon résultat, elle n'en donne AUCUN :
  // la soustraction rendrait tous les littéraux d'ici, que le paquet porte
  // forcément, et le « passe » viendrait de l'absence de référence.
  console.log("MARQUEURS INUTILISABLES — " + calc.pourquoi);
  process.exit(1);
}
const marqueurs = calc.marqueurs;
console.log(`${marqueurs.length} litteraux presents ici et absents de la reference :`);
for (const m of marqueurs) console.log("   " + m);

const dater = (dir) => {
  const assets = existsSync(join(dir, "assets")) ? join(dir, "assets") : dir;
  if (!existsSync(assets)) return { fehlt: `« ${dir} » n a ni assets/ ni fichiers` };
  const vus = [];
  let morceaux = 0, octets = 0, entree = null;
  for (const f of readdirSync(assets)) {
    if (!/\.(js|css)$/.test(f)) continue;
    if (/^index-.*\.js$/.test(f)) entree = f;
    const t = readFileSync(join(assets, f), "utf8");
    morceaux += 1; octets += statSync(join(assets, f)).size;
    for (const m of marqueurs) if (t.includes(m) && !vus.includes(m)) vus.push(m);
  }
  return { entree, morceaux, octets, vus, manquants: marqueurs.filter((m) => !vus.includes(m)) };
};

console.log("\n-- les paquets --");
for (const p of PAQUETS.length ? PAQUETS : [join(W, "dist"), join(calc.reference, "dist")]) {
  const r = dater(p);
  if (r.fehlt) { console.log(`  ✗ ${p} : ${r.fehlt}`); continue; }
  // UN VERDICT NE PARLE PAS AU NOM DE L APP : on dit ce qu on a compte, et ce
  // que cela permet de conclure — ni plus.
  const dit = r.vus.length === 0 ? "AUCUN marqueur : ce paquet est bati d une source qui ne les a pas (la reference, ou plus ancienne)"
    : r.vus.length === marqueurs.length ? "TOUS les marqueurs : bati d une source aussi recente que celle d ici"
    : `${r.vus.length}/${marqueurs.length} : bati d une source de CET arbre mais plus ancienne que sa tete (manque ${r.manquants.join(", ")})`;
  console.log(`  ${r.vus.length ? "✔" : "✗"} ${p}`);
  console.log(`      entree ${r.entree || "(aucune)"} · ${r.morceaux} morceaux · ${Math.round(r.octets / 1024 / 1024 * 10) / 10} Mo`);
  console.log(`      ${dit}`);
}
console.log("\n(la lignee, pas l identite : pour prouver QUEL build un serveur sert,\n paquet-servi.mjs --base <url> --attendu-entree <index-XXXX.js>)");
