// ============================================================
//  V10 · BALAYAGE FAMILLE (i) — « une porte de trop », traquée par sa
//  forme la plus dangereuse : L'ÉCRITURE NÉE D'UN MONTAGE. Un code qui
//  écrit depuis useEffect ou setInterval écrit SANS geste de
//  l'utilisateur — c'est la famille du n°302 (naviguer marquait « lu »)
//  et du n°307 (l'annuaire se ré-écrivait sans fin entre deux sessions).
//
//  HONNÊTETÉ DU PROCÉDÉ : certaines écritures de montage sont LÉGITIMES,
//  voire exigées (réparation au chargement, version du Service Worker,
//  rafraîchissement de session). Ceci est une liste de CANDIDATS à
//  instruire un par un : pour chacun, la question est « quel FAIT du
//  monde justifie cette écriture, et un montage est-il ce fait ? ».
//  Le parseur est un marcheur de parenthèses qui saute chaînes et
//  commentaires ; un code inhabituel peut lui échapper.
//
//  Usage : node scripts/v10/balayage/familie-i.mjs
//  Sortie : docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-I.md
// ============================================================
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SRC = join(repo, "src");

// « .delete() » SANS argument : c'est la signature supabase. Un
// URLSearchParams.delete("mat") ou un Map.delete(cle) portent un
// argument et ne sont pas des écritures de base (mesuré le 27.08 :
// quatre faux positifs de nettoyage d'URL sur le premier lauf).
const MARQUEURS = ["sSet(", "spiegelSchreiben(", ".insert(", ".upsert(", ".update(", ".rpc("];
const RE_DELETE_DB = /\.delete\(\s*\)/;
const DECLENCHEURS = ["useEffect(", "setInterval("];

const fichiers = [];
(function marcher(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) marcher(p);
    else if (/\.(js|jsx)$/.test(n) && !/__tests__|\.test\.|i18n\.auto/.test(p)) fichiers.push(p);
  }
})(SRC);

/** Extrait le bloc d'appel équilibré qui commence à l'ouvrante de `depuis`. */
function blocEquilibre(texte, depuis) {
  let i = texte.indexOf("(", depuis);
  if (i < 0) return null;
  let prof = 0;
  for (let j = i; j < texte.length; j++) {
    const c = texte[j];
    if (c === '"' || c === "'" || c === "`") {
      const q = c;
      j++;
      while (j < texte.length && texte[j] !== q) { if (texte[j] === "\\") j++; j++; }
      continue;
    }
    if (c === "/" && texte[j + 1] === "/") { while (j < texte.length && texte[j] !== "\n") j++; continue; }
    if (c === "/" && texte[j + 1] === "*") { j = texte.indexOf("*/", j) + 1; if (j === 0) return null; continue; }
    if (c === "(") prof++;
    else if (c === ")") { prof--; if (prof === 0) return texte.slice(i, j + 1); }
  }
  return null;
}

const candidats = [];
for (const f of fichiers) {
  const texte = readFileSync(f, "utf8");
  for (const dec of DECLENCHEURS) {
    let de = 0;
    while (true) {
      const pos = texte.indexOf(dec, de);
      if (pos < 0) break;
      de = pos + dec.length;
      const bloc = blocEquilibre(texte, pos);
      if (!bloc) continue;
      const trouves = MARQUEURS.filter((m) => bloc.includes(m));
      if (RE_DELETE_DB.test(bloc)) trouves.push(".delete()");
      if (!trouves.length) continue;
      const ligne = texte.slice(0, pos).split("\n").length;
      candidats.push({
        fichier: relative(repo, f).replaceAll("\\", "/"),
        ligne, declencheur: dec.replace("(", ""),
        ecritures: trouves.map((m) => m.replace("(", "")),
        taille: bloc.length,
      });
    }
  }
}
candidats.sort((a, b) => a.fichier.localeCompare(b.fichier) || a.ligne - b.ligne);

const jour = new Date().toISOString().slice(0, 10);
let md = `# BALAYAGE FAMILLE (i) : LES ÉCRITURES NÉES D'UN MONTAGE

Généré le ${jour} par scripts/v10/balayage/familie-i.mjs. ${fichiers.length}
fichiers de production parcourus ; ${candidats.length} blocs useEffect ou
setInterval contenant au moins un marqueur d'écriture (sSet,
spiegelSchreiben, insert, upsert, update, delete, rpc).

AVERTISSEMENT : des CANDIDATS, pas des condamnés. Une écriture de montage
peut être légitime et voulue (réparation au chargement, version du
Service Worker, session). Pour chaque ligne, la question d'instruction
est : quel FAIT du monde justifie cette écriture, et « le composant
s'est monté » est-il ce fait ? Les précédents payés : n°302 (naviguer
écrivait « il a lu ») et n°307 (deux sessions se ré-écrivaient sans fin).

| fichier | ligne | déclencheur | écritures vues | taille du bloc |
|---|---|---|---|---|
`;
for (const c of candidats) md += `| ${c.fichier} | ${c.ligne} | ${c.declencheur} | ${c.ecritures.join(", ")} | ${c.taille} |\n`;
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "BALAYAGE-FAMILIE-I.md"), md);
console.log(`BALAYAGE (i): ${fichiers.length} fichiers, ${candidats.length} ecritures de montage candidates.`);
console.log("Rapport: docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-I.md");
