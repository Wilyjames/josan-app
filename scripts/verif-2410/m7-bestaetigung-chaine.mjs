// ============================================================
//  MESURE M7 (lot verif-anforderungen-2410) — LA CHAINE DES BESTAETIGUNGEN.
//
//  Quatre exigences, mesurees sur la TETE POSEE :
//   ① la decision de l'Einsatzleitung QUITTE la liste a traiter et se LIT ;
//   ② la cloche « Bitte bestaetigen » se SOLDE ;
//   ③ PAS DE RETOUR EN ARRIERE : la confirmation du MA ne se renverse plus
//     elle-meme (defaut « selbstkipp », plainte MA du 24.10) ;
//   ④ regle du jour (decision Wilfrid 24.10) : PAS de Bestaetigung sur une
//     semaine NON ENVOYEE.
//
//  ①②③ passent par des portes et des ecrans : ils sont peses par leurs bancs
//  nommes (cites dans le RENDU). Ce script mesure ce qui se lit DANS LA
//  SOURCE et que seule une lecture tranche : la liste de dependances de
//  l'effet A2 (la cause racine de ③) et l'existence d'une porte EXPLICITE
//  pour ④.
// ============================================================
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const zeilen = APP.split("\n");
let rouges = 0;
const dit = (nom, ok, detail) => { if (!ok) rouges += 1; console.log(`  ${ok ? "OK   " : "ROUGE"} ${nom}${detail ? " — " + detail : ""}`); };

// ---------- ③ selbstkipp : la cause racine, lue dans la source ----------
console.log("③ selbstkipp — l'effet A2 et sa liste de dependances :");
const RUF = "rueckRepository.abwesenheitAbgleichen({week,istAbwesend,maId})";
const iRuf = APP.indexOf(RUF);
dit("l'effet A2 est reconnaissable dans App.jsx", iRuf > 0,
  `App.jsx:${APP.slice(0, iRuf).split("\n").length}`);
const m = /\},\[([^\]]*)\]\);/.exec(APP.slice(iRuf));
const deps = m ? m[1].split(",").map((s) => s.trim()).filter(Boolean) : [];
const iDeps = APP.slice(0, iRuf + m.index).split("\n").length;
console.log(`      dependances (App.jsx:${iDeps}) : [${deps.join(", ")}]  (${deps.length})`);
dit("`best.statusMap` N'EST PLUS une dependance (la cause racine est coupee)",
  !deps.includes("best.statusMap"));
dit("la detection reste armee : `abs` et `verf` sont toujours dans la liste",
  deps.includes("abs") && deps.includes("verf"));
dit("le magasin n'a pas ete desarme (abwesenheitAbgleichen est toujours appele)", iRuf > 0);

// ---------- ④ la porte « semaine non envoyee » ----------
console.log("\n④ PAS de Bestaetigung sur une semaine NON ENVOYEE :");
const nFreig = (APP.match(/schichtFreigegeben/g) || []).length;
const nWelt = (APP.match(/weltFuerMa/g) || []).length;
const nPorte = (APP.match(/wocheFreigegeben/g) || []).length;
const lFreig = zeilen.reduce((a, l, i) => (l.includes("schichtFreigegeben") ? [...a, i + 1] : a), []);
const lWelt = zeilen.reduce((a, l, i) => (l.includes("weltFuerMa(") ? [...a, i + 1] : a), []);
console.log(`      schichtFreigegeben : ${nFreig} occurrence(s), lignes ${lFreig.join(", ")}`);
console.log(`      weltFuerMa         : ${nWelt} occurrence(s), appel ligne ${lWelt.join(", ")}`);
console.log(`      wocheFreigegeben   : ${nPorte} occurrence(s)  (la porte EXPLICITE)`);
dit("l'autorite du « cette semaine lui a-t-elle ete envoyee ? » existe", nFreig >= 1);
dit("la cloche de Schicht est retenue par cette MEME autorite", lFreig.some((l) => l >= 8890 && l <= 8920),
  `App.jsx:${lFreig.filter((l) => l > 8000 && l < 9000).join(", ")}`);
const porteExplicite = nPorte > 0;
dit("une porte EXPLICITE ferme les DEUX gestes de Bestaetigung", porteExplicite,
  porteExplicite ? "" : "absente : la retenue n'existe que comme EFFET DE BORD du vidage de weltFuerMa");
const appelSansHeute = /weltFuerMa\(weltRoh,name,waState\)/.test(APP);
dit("`heute` est passe explicitement au juge (pas le jour UTC de la machine)", !appelSansHeute,
  appelSansHeute ? `App.jsx:${lWelt.join(", ")} appelle weltFuerMa avec TROIS arguments` : "");

console.log(`\nM7 : ${rouges} ROUGE(S)`);
process.exit(rouges ? 1 : 0);
