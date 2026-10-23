// ============================================================
//  BUGS-947 · L01 · S011-2 — L'UNTERKUNFT ETAIT LOUEE AU HOMONYME.
//
//  La cellule du plan connaît la personne EFFECTIVE de la rangée :
//  `effektiveZelle(pd)` porte son `maId`, posé par la porte d'écriture
//  (c'est « abgerechnet als »). Le code voisin (l. 10642-10667) le lit
//  bien. Celui-ci, non : il repartait du NOM, par
//  `maByName(data.stammdaten,nmw)`, qui rend LE PREMIER homonyme. Deux
//  salariés du même nom, et la maison était réservée au mauvais.
//
//  Second manque, sur la même ligne : aucune lecture du mois clos, alors
//  que tous les autres gestes de la cellule passent par `monatSperrt(d)`.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S011-2 · l'Unterkunft suit la personne effective", () => {
  it("le maId vient d'abord de la cellule, le nom n'est plus que le repli", () => {
    expect(APP).not.toContain("                      const maId=(maByName(data.stammdaten,nmw)||{}).id||null;");
    expect(APP).toContain("const maId=effektiveZelle(pd).maId||(maByName(data.stammdaten,nmw)||{}).id||null;");
  });

  it("le geste demande le mois clos, comme ses voisins", () => {
    const i = APP.indexOf("const maId=effektiveZelle(pd).maId||");
    const avant = APP.slice(Math.max(0, i - 700), i);
    expect(avant).toContain("onChange={async e=>{try{if(monatSperrt(d))return;");
  });

  it("l'ordre est le bon : la garde AVANT l'ecriture du depot", () => {
    const g = APP.indexOf("onChange={async e=>{try{if(monatSperrt(d))return;");
    const w = APP.indexOf("await unterkunftRepository.tagSetzen({maId,name:nmw");
    expect(g).toBeGreaterThan(-1);
    expect(w).toBeGreaterThan(g);
  });
});
