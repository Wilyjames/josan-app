// ============================================================
//  K-EMPREINTES-2 (compte 3) — la LISTE FERMÉE des blocs du lot concept:v2_szenarien_echt_1219 (K-SZENARIEN-ECHT), pour calculer l'« avant »
//  du banc szenarien-echt-1219 ② sur l'arbre TESTÉ (train, essai ou branche) : chaque bloc [aujourd'hui, avant] doit se trouver EXACTEMENT
//  une fois dans V2Zwilling.jsx ; il est remplacé par « avant » ("" = lignes ajoutées par le lot). Les fichiers szenarienEcht/* créés par le
//  lot restent en place (plus rien ne les importe une fois les 2 lignes ôtées). Aucun sha, aucune empreinte : l'avant = HEAD moins ces blocs.
//  Une ligne du lot changée → bloc introuvable → ROUGE. Relevé du diff 95f36ee9b1 → c3/szenarien-echt-1219 (2 lignes) ; jamais à la main sur un rouge.
// ============================================================
export const LOT_DATEIEN = Object.freeze({
  "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx": Object.freeze([
    ["import { SzenarienEcht } from \"../szenarienEcht/SzenarienEcht.jsx\"; import { v2SzenarienEchtAn } from \"../szenarienEcht/schalter.js\";   // c3 K-SZENARIEN-ECHT : clé concept:v2_szenarien_echt_1219 (AUS : V2Szenarien d'hier)\n",
     ""],
    ["  if (v2SzenarienEchtAn()) return <SzenarienEcht zuTab={zuTab} />;   // c3 K-SZENARIEN-ECHT : la semaine réelle, sans les clés d'exercice ; AUS → la suite, à l'octet\n",
     ""],
  ]),
});
