// LES DÉCISIONS « resolu » QUE LE JOUEUR NE RÉSOUT PAS.
// `resolu` dit « ce nom ne demande plus de pose ». Mais le joueur, lui, vise
// `selektorVon(nom)`. Combien de `resolu` sont ABSENTS du code, et que sont-ils ?
import fs from "node:fs";
import { codeAnker, ankerRegister, ankerPruefen } from "/home/user/josan-app/scripts/v10/lauf4/code-anker.mjs";
const D = "/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4";
const code = codeAnker(), reg = ankerRegister();

const resolu = new Map();
for (const tb of ["ANKER-LECTEUR-K7", "ANKER-LECTEUR-KONTROLLE", "ANKER-LECTEUR-V3"]) {
  const j = JSON.parse(fs.readFileSync(`${D}/${tb}.json`, "utf8"));
  for (const [n, d] of Object.entries(j.decisions || {})) {
    if (d.proposition !== "resolu") continue;
    const e = resolu.get(n) || { lots: new Set(), voc: new Set(), motif: d.motif || "" };
    e.lots.add(tb.replace("ANKER-LECTEUR-", "")); e.voc.add(d.vocabulaire || "-"); resolu.set(n, e);
  }
}
const cit = new Map();
for (const f of fs.readdirSync(`${D}/drehbuch`)) {
  if (!f.endsWith(".json")) continue;
  const j = JSON.parse(fs.readFileSync(`${D}/drehbuch/${f}`, "utf8"));
  for (const g of (j.gesten || [])) {
    if (g.rezept) for (const n of [...(g.rezept.anker || []), ...(g.rezept.ankerVorschlag || [])]) cit.set(n, (cit.get(n) || 0) + 1);
    for (const l of (g.lesen || [])) if (l && l.anker) cit.set(l.anker, (cit.get(l.anker) || 0) + 1);
  }
}
const C = { vu: [], recette: [], regle: [], resigne: [], absent: [] };
for (const [n, e] of resolu) {
  const x = { nom: n, cit: cit.get(n) || 0, lots: [...e.lots], voc: [...e.voc] };
  if (ankerPruefen(n, { code, register: reg }).anker) { C.vu.push(x); continue; }
  if (/^hoch474-/.test(n) || e.voc.has("recette-d-ecran-p5")) { C.recette.push(x); continue; }
  if (/-r\d+$|-n$/.test(n)) { C.regle.push(x); continue; }
  if (/RE-SIGNÉ AUTOMATIQUEMENT/.test(e.motif)) { C.resigne.push(x); continue; }
  C.absent.push(x);
}
const som = (a) => a.reduce((t, x) => t + x.cit, 0);
console.log(`décisions « resolu » distinctes : ${resolu.size}`);
for (const [k, l] of [
  ["vu",       "RELEVÉES dans le code — `resolu` est juste"],
  ["recette",  "ids de recette P5 — `resolu` est juste (pas des ancres)"],
  ["regle",    "ids de règle de sonde (-rN) — `resolu` est juste"],
  ["resigne",  "re-signées automatiquement par --resigner"],
  ["absent",   "⚠ NI relevées, NI recette, NI règle : le joueur ne les résout pas"],
]) console.log(`  ${String(C[k].length).padStart(4)} noms  ${String(som(C[k])).padStart(5)} cit.  ${l}`);
console.log("\n=== LES PLUS LOURDES DU DERNIER GROUPE ===");
for (const x of C.absent.sort((a, b) => b.cit - a.cit).slice(0, 25))
  console.log(`  ${String(x.cit).padStart(4)} cit.  ${x.nom.padEnd(44)} voc=${x.voc.join(",")}  [${x.lots.join(",")}]`);
console.log(`\n  (${C.absent.filter((x) => x.cit === 0).length} des ${C.absent.length} n'ont AUCUNE citation : sans conséquence)`);

// LA QUATRIÈME ÉCRITURE : `ankerSelektor` passe par `ankerResolution()`
// (ANKER-RESOLUTION-LAUF3.json). Un nom résolu là est servi même s'il n'est
// pas un attribut. Combien des 143 y sont ?
const { ankerResolution } = await import("/home/user/josan-app/scripts/v10/lauf4/ecran/seite.mjs");
const R = ankerResolution();
const dansR = C.absent.filter((x) => Array.isArray(R[x.nom]) && R[x.nom].length);
const horsR = C.absent.filter((x) => !(Array.isArray(R[x.nom]) && R[x.nom].length));
console.log(`\n=== LA RÉSOLUTION (${Object.keys(R).length} entrées) ===`);
console.log(`  ${String(dansR.length).padStart(4)} noms  ${String(som(dansR)).padStart(5)} cit.  résolus par la passerelle — servis, « resolu » est juste`);
console.log(`  ${String(horsR.length).padStart(4)} noms  ${String(som(horsR)).padStart(5)} cit.  ⚠ NI attribut, NI recette, NI règle, NI résolution`);
console.log("\n  les 12 plus lourds du dernier groupe :");
for (const x of horsR.sort((a, b) => b.cit - a.cit).slice(0, 12))
  console.log(`    ${String(x.cit).padStart(4)} cit.  ${x.nom.padEnd(42)} voc=${x.voc.join(",")}`);
