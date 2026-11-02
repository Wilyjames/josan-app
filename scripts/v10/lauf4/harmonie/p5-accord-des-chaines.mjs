// ============================================================
//  UNE CORRECTION DE CHAÎNE A DEUX LIEUX. LES DEUX DOIVENT S'ACCORDER.
//
//  Dans `P5-A-OUVRIR.json`, la chaîne d'une porte s'écrit à DEUX endroits :
//  `ouverture.anker` (+ `anker_alle`) et `ouverture.portes[].anker`. Mon
//  vérificateur lit `portes` d'abord ; un autre outil peut lire `anker`. Une
//  correction posée à un seul des deux est une correction à demi, et celui qui
//  lit l'autre endroit mesure l'ANCIEN MONDE.
//
//  C'est arrivé deux fois, et les deux fois c'était moi : `datencenter-
//  blicke-suche` (relevé par la coordination) et `bilanz-listen` (trouvé par
//  cette garde, à sa première exécution). C'est la règle de maison « changer
//  une forme de stockage cherche TOUS ses lecteurs », appliquée à une
//  correction — je ne l'avais pas appliquée à moi-même.
//
//  ET LA FAMILLE EST SYMÉTRIQUE : un critère qui teste UNE forme possible au
//  lieu de chercher la chose là où elle peut être produit des faux verts ET des
//  faux rouges. La fenêtre des lectures a lu `portes[].anker` sans regarder
//  `anker`, et a conclu « correction absente » sur un registre qui la portait.
//  Même faute de fond que mes deux faux verts, dans l'autre sens.
//
//   node scripts/v10/lauf4/harmonie/p5-accord-des-chaines.mjs [--ecrire]
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// Le JOUR vient d une seule implementation : .slice(0,10) sur toISOString()
// normalise au jour UTC et non au jour VECU — faux a 0 h et 1 h locales.
import { horodatage } from "./paquet-servi.mjs";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const F = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const ECRIRE = process.argv.includes("--ecrire");
const d = JSON.parse(readFileSync(F, "utf8"));

const constats = [];
for (const s of d.schirme || []) {
  const o = s.ouverture;
  if (!o) continue;
  const dans = new Set((o.portes || []).flatMap((p) => p.anker || []));
  if (!dans.size) { if (o.anker) constats.push({ id: s.id, quoi: `aucune porte ne porte d ancre, alors que anker vaut « ${o.anker} »` }); continue; }
  if (o.anker && !dans.has(o.anker)) constats.push({ id: s.id, quoi: `anker « ${o.anker} » n est dans AUCUNE porte (les portes disent : ${[...dans].join(", ")})` });
  for (const a of o.anker_alle || []) if (!dans.has(a)) constats.push({ id: s.id, quoi: `anker_alle contient « ${a} », qu aucune porte ne porte` });
}
console.log(`### ACCORD DES DEUX ENDROITS · ${(d.schirme || []).length} ecrans`);
if (!constats.length) console.log("  les deux endroits s accordent partout.");
for (const c of constats) console.log(`  ⚠ ${c.id.padEnd(28)} ${c.quoi}`);
if (ECRIRE) {
  d.porte_3.accord_des_deux_endroits = { ...(d.porte_3.accord_des_deux_endroits || {}), verifie_le: horodatage().releve_le, desaccords_restants: constats.map((c) => `${c.id} : ${c.quoi}`) };
  writeFileSync(F, JSON.stringify(d, null, 1) + "\n", "utf8");
  console.log("\nP5-A-OUVRIR.json : le relevé de l accord est écrit");
}
process.exit(constats.length ? 1 : 0);
