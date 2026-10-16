// BUGS-947 / L03 — S073-1 et S073-2 (lnwVordruck.js)
//
// S073-1 : le commentaire disait « un jour sans date passe EN FIN », le tri
//   disait l inverse. `.sort()` compare des chaines, et la chaine VIDE passe
//   AVANT toutes les dates : le bloc sans date ouvrait la feuille 1, ses
//   lignes s imprimaient avant celles du premier vrai jour, et `tage`
//   commencait par "". L en-tete du FWD annonce « Datum = erster Tag des
//   Blattes » : ce qui ouvre la feuille decide ce que l en-tete affirme.
//
// S073-2 : le bloc d un jour vaut ses lignes PLUS une ligne vide (regle 4).
//   Avec exactement dix vraies lignes sur un FWD, le bloc en compte onze donc
//   il « debordait » : la feuille 2 ne portait QUE la ligne vide et recevait
//   une marque `ueberlauf`, alors que les dix lignes tiennent sur UNE feuille.
//   Un faux debordement annonce au donneur d ordre que la regle « un jour n
//   est jamais coupe » a cede, alors qu elle tient.
import { describe, it, expect } from "vitest";
import { lnwBlaetter, LNW_ZEILEN_PRO_BLATT } from "../../../lib/lnwVordruck.js";

const TYP = "FWD";
const MAX = LNW_ZEILEN_PRO_BLATT[TYP];
const z = (datum, name) => ({ datum, name });
const noms = (b) => b.zeilen.map((x) => x.name || "(leer)");

describe("S073-1 — le bloc sans date passe en FIN, comme la regle le dit", () => {
  it("les lignes datees s impriment avant celles sans date", () => {
    const r = lnwBlaetter(TYP, [
      z("", "P-Ohne Datum"), z("2026-10-05", "P-Berta"), z("2026-10-06", "P-Cem"),
    ]);
    expect(r).toHaveLength(1);
    expect(noms(r[0])).toEqual(["P-Berta", "(leer)", "P-Cem", "(leer)", "P-Ohne Datum", "(leer)"]);
    expect(r[0].tage).toEqual(["2026-10-05", "2026-10-06", ""]);
  });

  it("la feuille porte le PREMIER jour reel, et c est ce que l en-tete affirme", () => {
    const r = lnwBlaetter(TYP, [z("", "P-Ohne Datum"), z("2026-10-05", "P-Berta")]);
    expect(r[0].datum).toBe("2026-10-05");
  });

  it("les dates gardent leur ordre croissant", () => {
    const r = lnwBlaetter(TYP, [z("2026-10-06", "P-Cem"), z("2026-10-05", "P-Berta")]);
    expect(r[0].tage).toEqual(["2026-10-05", "2026-10-06"]);
  });

  it("des lignes toutes sans date restent visibles, dans leur bloc", () => {
    const r = lnwBlaetter(TYP, [z("", "P-Eins"), z("", "P-Zwei")]);
    expect(noms(r[0])).toEqual(["P-Eins", "P-Zwei", "(leer)"]);
  });
});

describe("S073-2 — la ligne vide de fin ne fait pas deborder un jour qui tient", () => {
  it("exactement dix lignes tiennent sur UNE feuille, sans marque de debordement", () => {
    const dix = Array.from({ length: MAX }, (_, i) => z("2026-10-05", `P-MA ${i}`));
    const r = lnwBlaetter(TYP, dix);
    expect(r).toHaveLength(1);
    expect(r[0].zeilen).toHaveLength(MAX);
    expect(r[0].ueberlauf).toEqual([]);
    // Les dix vraies lignes sont la, toutes.
    expect(r[0].zeilen.filter((x) => x.name)).toHaveLength(MAX);
  });

  it("un VRAI debordement se dit toujours", () => {
    const onze = Array.from({ length: MAX + 1 }, (_, i) => z("2026-10-05", `P-MA ${i}`));
    const r = lnwBlaetter(TYP, onze);
    expect(r).toHaveLength(2);
    expect(r[0].ueberlauf).toContain("2026-10-05");
    // Et la deuxieme feuille porte de VRAIES lignes, pas une ligne vide seule.
    expect(r[1].zeilen.filter((x) => x.name).length).toBeGreaterThan(0);
  });

  it("neuf lignes plus la ligne vide tiennent, comme avant", () => {
    const neuf = Array.from({ length: MAX - 1 }, (_, i) => z("2026-10-05", `P-MA ${i}`));
    const r = lnwBlaetter(TYP, neuf);
    expect(r).toHaveLength(1);
    expect(r[0].zeilen).toHaveLength(MAX);
    expect(r[0].ueberlauf).toEqual([]);
  });

  it("deux jours de dix lignes font deux feuilles, chacune sans faux debordement", () => {
    const liste = [
      ...Array.from({ length: MAX }, (_, i) => z("2026-10-05", `P-A ${i}`)),
      ...Array.from({ length: MAX }, (_, i) => z("2026-10-06", `P-B ${i}`)),
    ];
    const r = lnwBlaetter(TYP, liste);
    expect(r).toHaveLength(2);
    expect(r[0].ueberlauf).toEqual([]);
    expect(r[1].ueberlauf).toEqual([]);
    expect(r[0].datum).toBe("2026-10-05");
    expect(r[1].datum).toBe("2026-10-06");
  });
});

// Le garde-fou du banc : si le nombre de lignes par feuille disparait, ce banc
// doit le DIRE au lieu de mesurer un defaut par defaut.
describe("le garde-fou du banc", () => {
  it("le type FWD a bien un nombre de lignes par feuille", () => {
    expect(Number.isInteger(MAX) && MAX > 1).toBe(true);
  });
});
