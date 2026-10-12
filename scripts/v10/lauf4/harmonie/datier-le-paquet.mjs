// ============================================================
//  DATER UN PAQUET SERVI : DE QUEL ARBRE VIENT-IL ?
//
//  LE PIÈGE (mesuré par la fenêtre Plugin, commit f1b4dc6e2) : `preview_start`
//  par NOM lit le `launch.json` du checkout PRINCIPAL et lance Vite depuis
//  CETTE racine. Une fenêtre qui travaille dans un worktree mesure alors l'app
//  de l'arbre de Wilfrid en croyant mesurer la sienne.
//
//  LE TEST PAR NOMS D'IDENTIFIANTS NE MARCHE QUE SUR LA SOURCE. Compter
//  `kastenFortsetzen`, `WOCHENPLAN_DICHTE_KEY`, `uebersetzungenLaden`,
//  `zeilenOrdnen` départage deux `App.jsx` (2-3 contre 0) et départage deux
//  serveurs VITE, qui servent des modules non minifiés. Sur un `dist`
//  construit, il ne départage RIEN : mesuré le 13.10 sur trois paquets — la
//  copie figée du J0, le `dist` de mon worktree et celui de l'arbre principal —
//  les trois lisent 0 / 0 / 1 / 0. Le minificateur mâche ces noms. Une fenêtre
//  qui applique les quatre à un `dist` et lit zéro conclurait « arbre
//  principal » alors que le build de son PROPRE arbre lit zéro aussi.
//
//  CE QUI SURVIT À LA MINIFICATION : les LITTÉRAUX. Une clef de stockage, un
//  nom de canal, une ancre écrite en clair traversent le build intacts. On
//  marque donc par la VALEUR, pas par le nom de la constante — la même leçon
//  que « surveiller le geste, pas le nom » : un nom se renomme, et ici le
//  minificateur le renomme pour nous.
//
//  LES MARQUEURS NE SONT PAS ÉCRITS EN DUR ICI : on les CALCULE en comparant
//  les deux sources. Un marqueur en dur vieillit dès la prochaine fusion ; une
//  liste calculée dit toujours la vérité du jour.
//
//   node scripts/v10/lauf4/harmonie/datier-le-paquet.mjs \
//        --paquet C:/Users/wilfr/JosanV10/lauf4-dist-B5qs7fIN \
//        [--paquet <autre>] [--autre-arbre C:/Users/wilfr/josan-app]
// ============================================================
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const args = process.argv.slice(2);
const vals = (n) => args.map((a, i) => (a === n ? args[i + 1] : null)).filter(Boolean);
const arg = (n, d) => vals(n)[0] || d;
const AUTRE = arg("--autre-arbre", "C:/Users/wilfr/josan-app");
const PAQUETS = vals("--paquet");

/** Les littéraux « parlants » d'un arbre : clefs de stockage et ancres en clair. */
const litterauxDe = (racine) => {
  const out = new Set();
  const src = join(racine, "src");
  if (!existsSync(src)) return out;
  const marcher = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!/^(node_modules|__tests__|dist)$/.test(e.name)) marcher(p); continue; }
      if (!/\.(js|jsx)$/.test(e.name) || /\.test\.js$/.test(e.name)) continue;
      const t = readFileSync(p, "utf8");
      for (const m of t.matchAll(/["']((?:josan:|josan_)[a-z0-9:._-]{6,60})["']/gi)) out.add(m[1]);
    }
  };
  marcher(src);
  return out;
};

const mien = litterauxDe(W);
const sien = litterauxDe(AUTRE);
// On garde les marqueurs PRÉCIS : un préfixe comme « josan:smart: » se retrouve
// dans toutes ses clefs filles et compterait plusieurs fois pour rien.
const marqueurs = [...mien].filter((x) => !sien.has(x) && !x.endsWith(":")).sort();
console.log(`### DATER UN PAQUET · marqueurs calcules entre ${W} et ${AUTRE}\n`);
if (!marqueurs.length) {
  console.log("AUCUN marqueur : les deux arbres portent les memes litteraux. Ce test ne peut pas les departager aujourd hui — c est un resultat, pas une panne.");
  process.exit(0);
}
console.log(`${marqueurs.length} litteraux presents ici et absents de l autre arbre :`);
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
for (const p of PAQUETS.length ? PAQUETS : [join(W, "dist"), join(AUTRE, "dist")]) {
  const r = dater(p);
  if (r.fehlt) { console.log(`  ✗ ${p} : ${r.fehlt}`); continue; }
  const part = `${r.vus.length}/${marqueurs.length}`;
  // UN VERDICT NE PARLE PAS AU NOM DE L APP : on dit ce qu on a compte, et ce
  // que cela permet de conclure — ni plus.
  const dit = r.vus.length === 0 ? "AUCUN marqueur : ce paquet est bati d une source qui ne les a pas (l autre arbre, ou plus ancien)"
    : r.vus.length === marqueurs.length ? "TOUS les marqueurs : bati d une source aussi recente que celle d ici"
    : `${part} : bati d une source de CET arbre mais plus ancienne que sa tete (manque ${r.manquants.join(", ")})`;
  console.log(`  ${r.vus.length ? "✔" : "✗"} ${p}`);
  console.log(`      entree ${r.entree || "(aucune)"} · ${r.morceaux} morceaux · ${Math.round(r.octets / 1024 / 1024 * 10) / 10} Mo`);
  console.log(`      ${dit}`);
}
