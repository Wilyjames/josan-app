// ============================================================
//  statistik W4 (10.11.2026) — UN CHANTIER SANS FACTURE N'EST PAS « IM MINUS ».
//
//  Le moteur l'a tranché (logic.js, S-116 / S-120) : « un chantier sans AUCUNE
//  recette enregistrée n'est pas déficitaire : il est incomplet » —
//  `defizit: false`, `erloesFehlt: true`. L'écran Rentabilität et le
//  GF-Cockpit comptent ainsi. Le Wirtschaftsbuch, lui, recomptait
//  `gewinn < 0` : même monde, « Baustellen im Minus : 1 » dans le livre
//  contre 0 à l'écran, et une Auffälligkeit « Baustelle im Minus » pour une
//  facture pas encore rattachée.
//     BS-Wartet : Kosten 500 €, Erlös 0 €   → écran 0 Defizit / livre 1  (attendu 0, « Erlös fehlt »)
//     BS-Minus  : Kosten 900 €, Erlös 600 € → Defizit des deux côtés
//  Monde inventé et anonyme.
// ============================================================
import { describe, it, expect } from "vitest";
import { wirtschaftsbuch } from "../buecher/statistik.js";
import { rentabilitaetJeBaustelle } from "../../statistik/logic.js";

const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const EINSAETZE = [
  { id: "e1", date: "2026-11-03", baustelle: "BS-Wartet", kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } },
  { id: "e2", date: "2026-11-03", baustelle: "BS-Minus", kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } },
];

describe("statistik W4 — Wirtschaftsbuch · « im Minus » se lit comme le moteur", () => {
  const rent = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, lohnBy: { e1: 500, e2: 900 }, erloes: { e2: 600 }, periode: "monat", ankerIso: "2026-11-01" });
  const { buch } = wirtschaftsbuch({ rent, kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") });
  const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, x.wert]));

  it("① le moteur : 1 Defizit, 1 « Erlös fehlt »", () => {
    expect([rent.summe.defizitaer, rent.summe.erloesFehlt]).toEqual([1, 1]);
  });

  it("② la Kennzahl du livre = celle de l'écran", () => {
    expect(k["Baustellen im Minus"]).toBe(rent.summe.defizitaer);
  });

  it("③ le chantier qui attend sa facture est NOMMÉ « Erlös fehlt », pas « im Minus » ; le vrai déficit reste un déficit", () => {
    expect(buch.auffaelligkeiten.map((a) => [a.regel, a.objekt]).sort()).toEqual([["Baustelle im Minus", "BS-Minus"], ["Erlös fehlt", "BS-Wartet"]]);
    expect(buch.auffaelligkeiten.find((a) => a.regel === "Erlös fehlt").text).toContain("500,00 €");
  });

  it("④ une ligne sans verdict du moteur (forme ancienne) garde le repli gewinn < 0", () => {
    const alt = wirtschaftsbuch({ rent: { zeilen: [{ baustelle: "BS-Alt", erloes: 100, kosten: 300, gewinn: -200 }], summe: {} }, kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: {}, rechnungen: [] },
      { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") }).buch;
    expect(Object.fromEntries(alt.kennzahlen.map((x) => [x.label, x.wert]))["Baustellen im Minus"]).toBe(1);
  });
});
