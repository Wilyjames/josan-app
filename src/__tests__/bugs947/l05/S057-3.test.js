//  S057-3 — REJETE, ET VOICI LA PREUVE.
//
//  Le rapport craint ceci : « la cle de dedoublonnage est le nom en
//  minuscules, mais la recherche de la fiche passe par gleicherName, qui
//  tolere l'ecart. Deux graphies qui se resolvent vers la meme fiche donnent
//  deux lignes portant le meme maId. »
//
//  C'est impossible, et ce banc le montre des deux cotes :
//    ① `txt` vaut `clean` dans teilen.js (l.41), et `namensSchluessel` — la
//      cle que `gleicherName` compare — vaut `clean(x).toLowerCase()`. La cle
//      de dedoublonnage, `txt(name).toLowerCase()`, est donc bit pour bit
//      celle de `gleicherName` : les deux ne peuvent pas diverger ;
//    ② mesure sur la fonction : toutes les graphies que `gleicherName`
//      confond rendent UNE ligne et UN maId. Verifie sur le code intact de
//      origin/bugs947/base avant toute correction, puis garde ici pour que la
//      cle et la fiche ne puissent plus se separer.
import { describe, it, expect } from "vitest";
import { dokumentEmpfaenger } from "../../../lib/dokument/teilen.js";
import { gleicherName, namensSchluessel, clean } from "../../../lib/format.js";

const SD = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang", tel: "+49 1" }] };
const e = (name, over = {}) => ({
  name, funktion: "150 SA", weekTag: "28.09-04.10.26", block: 0, tag: 3, status: "", ...over,
});

//  Les ecarts que `gleicherName` pardonne : la casse, les espaces autour, les
//  espaces internes doubles, une tabulation.
const GRAPHIEN = ["Alain Nguemnang", "alain nguemnang", "  ALAIN NGUEMNANG  ", "Alain  Nguemnang", "Alain\tNguemnang"];

describe("S057-3 — la cle de dedoublonnage EST celle de la fiche", () => {
  it("① la cle et l'identite sont la meme fonction, ecrite deux fois", () => {
    for (const g of GRAPHIEN) {
      expect(clean(g).toLowerCase(), g).toBe(namensSchluessel(g));
      expect(gleicherName(g, "Alain Nguemnang"), g).toBe(true);
    }
  });

  it("② toute graphie que gleicherName confond rend UNE ligne", () => {
    for (const g of GRAPHIEN) {
      const r = dokumentEmpfaenger([e("Alain Nguemnang"), e(g, { tag: 4 })], SD);
      expect(r.length, g).toBe(1);
      expect(r[0].maId, g).toBe("m1");
      expect(r[0].schichten, g).toBe(2);
    }
  });

  it("et deux personnes differentes restent deux", () => {
    const sd = { mitarbeiter: [...SD.mitarbeiter, { id: "m2", name: "Malik Sow", tel: "+49 2" }] };
    const r = dokumentEmpfaenger([e("Alain Nguemnang"), e("Malik Sow", { tag: 4 })], sd);
    expect(r.map((x) => x.maId)).toEqual(["m1", "m2"]);
  });

  it("sans fiche, le nom reste la cle, et personne ne fusionne par hasard", () => {
    const r = dokumentEmpfaenger([e("Unbekannt Eins"), e("Unbekannt Zwei", { tag: 4 })], { mitarbeiter: [] });
    expect(r.map((x) => x.name)).toEqual(["Unbekannt Eins", "Unbekannt Zwei"]);
    expect(r.every((x) => x.maId === null)).toBe(true);
  });
});
