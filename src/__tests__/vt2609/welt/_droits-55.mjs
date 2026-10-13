// ============================================================
//  13.10.2026 · LAUF 4 — LES 55 LIGNES « DROITS » PASSÉES À L'INSTRUMENT DE K4.
//
//  Ordre de la deuxième adjointe. L'instrument n'est PAS de moi : c'est
//  `scripts/v10/lauf4/droits-pass.mjs` de K4, au commit 810ff8522 de la branche
//  lauf4-k4-kontrollen. Je ne juge aucun droit moi-même — je joins l'ACTEUR depuis le Drehbuch,
//  parce que l'acteur n'est écrit que là et jamais dans le monde, j'appelle sa fonction, et je
//  range le verdict avec le motif et les lignes de preuve qu'elle rend.
//
//  OÙ CE SCRIPT TOURNE. Il a besoin de l'instrument, qui n'est pas sur ma branche. Je l'ai donc
//  joué dans un arbre séparé posé sur 810ff8522, avec le node_modules du dépôt prêté le temps de
//  la course, puis retiré ; l'arbre était propre avant et après, vérifié. Commande exacte :
//
//    git worktree add --detach <arbre> 810ff8522
//    ln -s <depot>/node_modules <arbre>/node_modules
//    cd <arbre> && node <ce fichier> <K3-99-ORACLE.json> <sortie.json>
//
//  Le jour où la passe de droits est fondue au socle, il tourne sans arbre séparé.
// ============================================================
// K3, 13.10.2026 — les 55 lignes de droits passées à l'instrument de K4 (droits-pass.mjs,
// commit 810ff8522). Je ne juge rien moi-même : je joins l'ACTEUR depuis le Drehbuch, j'appelle
// sa fonction, et je range le verdict. Lecture pure.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { passeDeDroits } from "./scripts/v10/lauf4/droits-pass.mjs";

const [, , entree, sortie] = process.argv;
const c = JSON.parse(readFileSync(entree, "utf8"));
// L'acteur n'est que dans le Drehbuch : on le rejoint par l'identifiant du geste.
const D = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/";
const geste = new Map();
for (const f of readdirSync(D).filter((x) => x.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(D + f, "utf8"));
  for (const g of j.gesten || []) if (g.id) geste.set(g.id, g);
}
const lignes = c.weiterOffen.filter((r) => r.instrument === "la matrice des droits et l'ACTEUR du geste");
const out = { _: "Les lignes « droits » des VERGLEICH, passées à la passe de droits de K4 (scripts/v10/lauf4/droits-pass.mjs au commit 810ff8522). OUI = l'acteur AVAIT le droit, donc l'attendu qui exigeait un refus de droit est trop sévère : correction de sol. NON = l'acteur n'avait pas le droit, donc la garde de droit aurait dû refuser et une AUTRE a mordu d'abord : question d'ordre des gardes. INDÉCIDABLE = l'instrument le dit lui-même, et alors c'est l'instrument qu'on regarde, pas la ligne.",
  instrument: "scripts/v10/lauf4/droits-pass.mjs @ 810ff8522", anzahl: lignes.length, je: [] };
for (const r of lignes) {
  const g = geste.get(r.id);
  const profil = g && g.akteur && g.akteur.profil;
  const v = g ? passeDeDroits({ tor: g.tor, akteur: g.akteur }) : { verdict: "INDECIDABLE", motif: "geste introuvable dans le Drehbuch", preuve: [] };
  out.je.push({ id: r.id, tag: r.tag, tor: r.tor, besitzer: String(r.id).split("#")[1] || null,
    profil: profil || null, attendu: r.attendu, obtenu: r.obtenu,
    verdict: v.verdict, motif: v.motif, preuve: v.preuve,
    folge: v.verdict === "OUI" ? "l'attendu est trop sévère : correction de SOL"
      : v.verdict === "NON" ? "la garde de droit aurait dû refuser, une autre a mordu d'abord : ORDRE DES GARDES"
        : "l'instrument ne tranche pas, et il dit pourquoi" });
}
out.compte = out.je.reduce((o, x) => ((o[x.verdict] = (o[x.verdict] || 0) + 1), o), {});
out.parBesitzer = out.je.reduce((o, x) => ((o[x.besitzer || "(sans)"] = (o[x.besitzer || "(sans)"] || 0) + 1), o), {});
out.indecidableParMotif = out.je.filter((x) => x.verdict === "INDECIDABLE")
  .reduce((o, x) => { const k = String(x.motif).replace(/^[^:]*: /, ""); o[k] = (o[k] || 0) + 1; return o; }, {});
writeFileSync(sortie, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.compte), "| par propriétaire :", JSON.stringify(out.parBesitzer));
console.log("motifs d'indécidable :", JSON.stringify(out.indecidableParMotif, null, 1));
