// ============================================================
//  statistik W1 (10.11.2026) — LE WIRTSCHAFTSBUCH DIT « MARGE 4000 % ».
//
//  Le livre lit les lignes de `rentabilitaetJeBaustelle` (il ne recalcule
//  pas). Le moteur rend la marge EN POUR CENT (`marge: 40` pour 40 %), les
//  règles aussi (`margeGruen: 12`). Le livre multipliait encore par 100, et
//  comparait un pour-cent à une fraction :
//     Erlös 1 000 €, Kosten 600 €  → « Marge 4000 % »      (attendu « 40 % »)
//     Erlös 1 000 €, Kosten 970 €, Ziel 12 % → aucun « Marge unter Ziel »
//                                              (3 < 0,12 est faux)
//  Les lignes viennent du VRAI moteur, pas d'une forme inventée pour le livre.
//  Monde inventé et anonyme.
// ============================================================
import { describe, it, expect } from "vitest";
import { wirtschaftsbuch } from "../buecher/statistik.js";
import { rentabilitaetJeBaustelle } from "../../statistik/logic.js";

const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const EINSAETZE = [
  { id: "e1", date: "2026-11-03", baustelle: "BS-Gut", kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } },
  { id: "e2", date: "2026-11-03", baustelle: "BS-Knapp", kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } },
];
const rent = () => rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, lohnBy: { e1: 600, e2: 970 },
  erloes: { e1: 1000, e2: 1000 }, periode: "monat", ankerIso: "2026-11-01" });
const buchVon = (regeln) => wirtschaftsbuch({ rent: rent(), kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln, rechnungen: [] },
  { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") }).buch;
const postenVon = (buch, bs) => Object.fromEntries(buch.objekte.find((o) => o.id === bs).bloecke[0].zeilen);

describe("statistik W1 — Wirtschaftsbuch · la marge est en pour cent, une seule fois", () => {
  it("① le moteur rend 40 et 3 (pour cent) — c'est la forme que le livre reçoit", () => {
    const z = Object.fromEntries(rent().zeilen.map((r) => [r.baustelle, r.marge]));
    expect(z).toEqual({ "BS-Gut": 40, "BS-Knapp": 3 });
  });

  it("② « Marge 40 % » et « Marge 3 % » — plus « 4000 % » ; la Zielmarge se lit « 12 % »", () => {
    const buch = buchVon({ margeGruen: 12, margeOrange: 5 });
    expect(postenVon(buch, "BS-Gut").Marge).toBe("40 %");
    expect(postenVon(buch, "BS-Gut").Zielmarge).toBe("12 %");
    expect(postenVon(buch, "BS-Knapp").Marge).toBe("3 %");
    expect(buch.objekte.find((o) => o.id === "BS-Gut").untertitel).toContain("Marge 40 %");
    expect(JSON.stringify(buch)).not.toMatch(/\d{3,} %/);
  });

  it("③ 3 % sous une Zielmarge de 12 % : « Marge unter Ziel » sonne ; 40 % ne sonne pas", () => {
    const buch = buchVon({ margeGruen: 12, margeOrange: 5 });
    const a = buch.auffaelligkeiten.map((x) => [x.regel, x.objekt]);
    expect(a).toEqual([["Marge unter Ziel", "BS-Knapp"]]);
    expect(buch.auffaelligkeiten[0].text).toContain("(3 %)");
  });

  it("④ la Kennzahl de tête : 430 / 2 000 = « 21,5 % », avec la virgule allemande", () => {
    const k = Object.fromEntries(buchVon({ margeGruen: 12 }).kennzahlen.map((x) => [x.label, x.wert]));
    expect(k["Marge"]).toBe("21,5 %");
    expect(k["Gewinn"]).toBe("430,00 €");
  });

  it("⑤ une ligne sans `marge` (repli gewinn / erloes) rend le même pour-cent", () => {
    const { buch } = wirtschaftsbuch({ rent: { zeilen: [{ baustelle: "BS-Alt", erloes: 2000, kosten: 1500, gewinn: 500 }], summe: {} },
      kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") });
    expect(postenVon(buch, "BS-Alt").Marge).toBe("25 %");
  });
});
