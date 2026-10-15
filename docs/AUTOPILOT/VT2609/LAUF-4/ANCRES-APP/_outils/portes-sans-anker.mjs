// LA LIGNE 474 DU GÉNÉRATEUR, MESURÉE SUR SES 519 PORTES.
// `kontrollen.mjs:474` : anker = f.anker || f.ansicht || "objekt".
// Combien de portes tombent dans chacune des trois branches ?
import fs from "node:fs";
const t = fs.readFileSync("/home/user/josan-app/scripts/v10/lauf4/kontrollen.mjs", "utf8");
// chaque porte est une entrée  "<module>Repository.<geste>": { … }  dans le grand littéral
const re = /\n  "([A-Za-z]+(?:Repository|repository)?\.[A-Za-z]+)": \{/g;
const pos = [];
for (const m of t.matchAll(re)) pos.push({ nom: m[1], i: m.index + m[0].length });
const C = { anker: [], ansicht: [], objekt: [] };
for (let k = 0; k < pos.length; k++) {
  const corps = t.slice(pos[k].i, k + 1 < pos.length ? pos[k + 1].i : pos[k].i + 20000);
  const aAnker = /"anker"\s*:\s*"/.test(corps);
  const aAnsicht = /"ansicht"\s*:\s*"([^"]*)"/.exec(corps);
  if (aAnker) C.anker.push(pos[k].nom);
  else if (aAnsicht && aAnsicht[1]) C.ansicht.push(`${pos[k].nom} -> ${aAnsicht[1]}`);
  else C.objekt.push(pos[k].nom);
}
console.log(`portes trouvées dans le littéral : ${pos.length}`);
console.log(`  ${String(C.anker.length).padStart(4)}  portent leur propre \`anker\`      -> la citation est juste`);
console.log(`  ${String(C.ansicht.length).padStart(4)}  n'ont que \`ansicht\`              -> la citation reçoit un NOM DE VUE`);
console.log(`  ${String(C.objekt.length).padStart(4)}  n'ont ni l'un ni l'autre         -> la citation reçoit « objekt »`);
console.log(`\nles portes qui donnent « objekt » (${C.objekt.length}) :`);
console.log("  " + C.objekt.slice(0, 40).join("  "));
console.log(`\nquelques portes qui donnent un nom de vue (${C.ansicht.length}) :`);
console.log("  " + C.ansicht.slice(0, 14).join("\n  "));
