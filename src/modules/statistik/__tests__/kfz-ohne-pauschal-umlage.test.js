// ============================================================
//  27.10.2026 · DÉCISION DE LE PROPRIÉTAIRE — « sépare le Kfz ».
//  Le poste « Kfz » portait le parc ET la Pauschal-Umlage (LNS-007, l.1231
//  de logic.js) : un forfait de logement ou de matériel réparti sur les
//  chantiers se lisait « Kfz ». Désormais « Kfz » est le PARC seul, et la
//  Pauschal-Umlage est un poste à son nom. La somme des postes reste
//  `kosten`, au centime.
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, POSTEN, defizitAnalyse } from "../logic.js";
import { kostenPostenAus } from "../firmenkosten.js";

const E = [{ id: "e1", baustelle: "B1", name: "A", date: new Date(2026, 9, 5), net: 480 },
  { id: "e2", baustelle: "B2", name: "B", date: new Date(2026, 9, 6), net: 480 }];
const res = () => rentabilitaetJeBaustelle({
  einsaetze: E, lohnBy: { e1: 100, e2: 100 }, fuelBy: {}, erloes: { e1: 500, e2: 500 },
  kostenPositionen: [
    { id: "k-leasing", kategorie: "leasing", betrag: 300, datum: "2026-10-01", baustelle: "B1", verteilungsregel: "direkt" },
    { id: "k-uk", kategorie: "unterkunft", betrag: 200, datum: "2026-10-01", verteilungsregel: "pauschal_gleich" },
  ],
  periode: "monat", ankerIso: "2026-10-15" });
const ct = (x) => Math.round((+x || 0) * 100);

describe("Kfz = le parc seul ; la Pauschal-Umlage sous son nom", () => {
  it("la ligne : Kfz ne porte plus le forfait", () => {
    const r = res();
    const b1 = r.zeilen.find((z) => z.baustelle === "B1");
    expect(b1.pauschalUmlage).toBe(100);
    expect(b1.kfz).toBe(300);
    const b2 = r.zeilen.find((z) => z.baustelle === "B2");
    expect(b2.kfz).toBe(0);
    expect(r.summe.kfz).toBe(300);
  });
  it("les postes du cahier nomment la Pauschal-Umlage et refont `kosten`", () => {
    expect(POSTEN.map((p) => p.key)).toContain("pauschal");
    const r = res();
    for (const z of r.zeilen) {
      const s = POSTEN.reduce((a, p) => a + ct(z[p.feld || p.key]), 0);
      expect(s).toBe(ct(z.kosten));
    }
    const a = defizitAnalyse(r.zeilen.find((z) => z.baustelle === "B2"), r.zeilen);
    expect(a.posten.find((p) => p.key === "pauschal").wert).toBe(100);
    expect(a.posten.find((p) => p.key === "kfz").wert).toBe(0);
  });
  it("le Cockpit aussi", () => {
    const p = kostenPostenAus(res().summe);
    expect(p.find((x) => x.key === "kfz").betrag).toBe(300);
    expect(p.find((x) => x.key === "pauschal").betrag).toBe(200);
    expect(p.reduce((a, x) => a + ct(x.betrag), 0)).toBe(ct(res().summe.kosten));
  });
});
