// AUDIT-KOSTEN K05 — le coût d'une sortie de matériel se lit au prix ACTUEL de l'article
// (sammler.js:68 preisVon(inventar)), la bewegung ne porte aucun prix : changer le prix en
// novembre réécrit le coût de mars de chaque chantier.
import { describe, it, expect } from "vitest";
import { kostenAusMaterial } from "../modules/statistik/sammler.js";

const bew = [{ id: "b1", typ: "ausgabe", artikelId: "a1", menge: 10, baustelle: "BS-A", ts: "2026-03-10T08:00:00Z" }];
describe("K05 Materialpreis rückwirkend", () => {
  it("la sortie de mars garde le prix de mars après une hausse en novembre", () => {
    const maerz = kostenAusMaterial({ inventar: [{ id: "a1", name: "Leitkegel", preis: 10 }], bewegungen: bew });
    const nachHausse = kostenAusMaterial({ inventar: [{ id: "a1", name: "Leitkegel", preis: 15 }], bewegungen: bew });
    expect(maerz[0].betrag).toBe(100);
    expect(nachHausse[0].betrag, "ROUGE : mars passe de 100 € à 150 € par une saisie de novembre").toBe(100);
  });
});
