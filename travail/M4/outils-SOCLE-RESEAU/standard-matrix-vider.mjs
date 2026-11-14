// Vide `standardMatrix()` en JSON (profil → droits triés) — SOCLE-RESEAU, 14.11.2026.
//
//   node standard-matrix-vider.mjs <arbre> > matrice.json
//
// Lit le catalogue SANS carte d'interrupteurs posée : c'est donc l'état AUS, celui
// qui doit rester identique quand un lot ajoute un comportement derrière un
// interrupteur. À jouer sur la base puis sur la branche, et à diffé avec
// `standard-matrix-diff.py`.
import path from "node:path";
import process from "node:process";

const arbre = process.argv[2];
if (!arbre) { console.error("usage : node standard-matrix-vider.mjs <arbre>"); process.exit(2); }
const { standardMatrix } = await import(path.resolve(arbre, "src/lib/rechteKatalog.js"));
const sortie = {};
for (const [profil, menge] of Object.entries(standardMatrix())) sortie[profil] = [...menge].sort();
console.log(JSON.stringify(sortie));
