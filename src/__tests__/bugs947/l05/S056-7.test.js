//  S056-7 (MEDIUM) — « R-12 » sortait des pieces etrangeres.
//
//  Le numero de piece etait replie en « R12 », puis son chiffre nu « 12 »
//  compare par `endsWith` : « RE20260112 » finit par « 12 », et une facture
//  qui n'a rien a voir remontait dans la liste — avec, en plus, un motif qui
//  disait « belegNr », donc une raison FAUSSE affichee a l'humain qui lit.
//
//  Le numero NU ne vaut desormais que s'il porte au moins quatre chiffres ET
//  qu'il est un morceau ENTIER du numero d'origine, sur ses propres coupures.
import { describe, it, expect } from "vitest";
import { dokumenteSuchen } from "../../../lib/dokument/suche.js";

//  Le numero de piece vit dans l identite economique de l entree (`anzeige`),
//  la ou `trifft` le lit.
const eintrag = (wurzel, belegNr) => ({
  wurzel, name: `${wurzel}.pdf`, kategorie: "rechnung", dateien: [], zeiger: [],
  anzeige: { belegNr },
});

const FREMD = eintrag("re:2026-0112", "RE-2026-0112");
const ECHT = eintrag("re:12", "R-12");
const LANG = eintrag("re:4711", "RE 4711");

const such = (q, liste) => dokumenteSuchen(liste, q).treffer.map((t) => t.eintrag.wurzel);
const grund = (q, liste) => dokumenteSuchen(liste, q).treffer
  .flatMap((t) => t.gruende.map((g) => g.feld));

describe("S056-7 — un numero de piece se lit entier", () => {
  it("« R-12 » ne ramene plus « RE-2026-0112 »", () => {
    expect(such("R-12", [FREMD])).toEqual([]);
  });

  it("…mais il trouve toujours la piece qui porte vraiment ce numero", () => {
    expect(such("R-12", [ECHT])).toEqual(["re:12"]);
    expect(grund("R-12", [ECHT])).toContain("belegNr");
  });

  it("et les deux ensemble ne rendent que la bonne", () => {
    expect(such("R-12", [FREMD, ECHT])).toEqual(["re:12"]);
  });

  it("un numero de quatre chiffres se retrouve a travers ses coupures", () => {
    expect(such("RE 4711", [LANG])).toEqual(["re:4711"]);
    expect(such("RE-4711", [LANG])).toEqual(["re:4711"]);
  });

  it("un segment ENTIER de quatre chiffres compte, un fragment non", () => {
    const e = eintrag("re:0112", "RE-2026-0112");
    expect(such("RE-0112", [e]), "« 0112 » est un segment entier").toEqual(["re:0112"]);
    const f = eintrag("re:x", "RE-20260112");
    expect(such("RE-0112", [f]), "« 0112 » n'est qu'une fin de « 20260112 »").toEqual([]);
  });
});
