// Empreinte du bloc W4 et état de `saatFehlt` — SOCLE-RESEAU, 14.11.2026.
//
//   node w4-bloc-empreinte.mjs <arbre>
//
// <arbre> : racine du dépôt ou d'un arbre détaché (`git worktree add --detach`).
// Imprime la longueur et le sha256 de `saatBlock()` ainsi que `saatFehlt()`.
//
// À QUOI ÇA SERT : la W4 (20261028030000) est JOUÉE en production et ne se retouche
// jamais. Un lot qui ajoute un droit au catalogue du code doit donc le mettre dans
// NACH_W4, et le bloc W4 doit rester IDENTIQUE. On joue l'outil sur la base, puis sur
// la branche : même longueur et même sha = la W4 n'est pas effleurée, sans relire une
// ligne. `saatFehlt()` doit rendre [] des deux côtés (un droit du code sans ligne de
// catalogue dans AUCUNE migration reste rouge).
//
// Mesuré le 14.11.2026 sur P48/P94 : len 82627, sha 8ac87d79… des deux côtés.
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process";

const arbre = process.argv[2];
if (!arbre) { console.error("usage : node w4-bloc-empreinte.mjs <arbre>"); process.exit(2); }

// `rechte-saat.mjs` lit les migrations sous process.cwd() : on se place dans l'arbre.
process.chdir(path.resolve(arbre));
const mod = await import(path.resolve(arbre, "scripts/w4/rechte-saat.mjs"));
const bloc = mod.saatBlock();
console.log("arbre     : " + path.resolve(arbre));
console.log("saatBlock : len=" + bloc.length + " sha=" + createHash("sha256").update(bloc).digest("hex"));
console.log("saatFehlt : " + JSON.stringify(mod.saatFehlt()));
