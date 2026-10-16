//  S081-8 (MEDIUM) — deux homonymes lisaient les demandes l'un de l'autre.
//
//  `offeneAntraege` ne comparait que le NOM, alors que l'Antrag porte
//  `mitarbeiterId` et que la coque passe `{ name, maId }` (App.jsx l.19537).
//  Deux Mitarbeiter qui s'appellent pareil — ce n'est pas rare sur un chantier
//  — voyaient chacun la demande de l'autre dans sa bande « Josan denkt mit ».
import { describe, it, expect } from "vitest";
import { offeneAntraege, beifahrerMitarbeiter, BEIFAHRER_TEXT } from "../../../lib/smart/beifahrerMitarbeiter.js";

const ANTRAEGE = [
  { id: "a1", name: "Adel Mansour", mitarbeiterId: "ma-1", typ: "Urlaub", status: "beantragt" },
  { id: "a2", name: "Adel Mansour", mitarbeiterId: "ma-2", typ: "Tausch", status: "beantragt" },
  { id: "a3", name: "Adel Mansour", mitarbeiterId: "ma-2", typ: "Urlaub", status: "abgelehnt" },
];

describe("S081-8 — l'identifiant tranche entre deux memes noms", () => {
  it("chacun ne voit QUE sa demande", () => {
    const einer = offeneAntraege(ANTRAEGE, { name: "Adel Mansour", maId: "ma-1" });
    expect(einer.map((a) => a.id)).toEqual(["a1"]);
    const anderer = offeneAntraege(ANTRAEGE, { name: "Adel Mansour", maId: "ma-2" });
    expect(anderer.map((a) => a.id)).toEqual(["a2"]);
  });

  it("et la bande ne porte plus la demande du voisin", () => {
    const saetze = beifahrerMitarbeiter({
      data: { antraege: ANTRAEGE }, person: { name: "Adel Mansour", maId: "ma-1" },
      welt: null, vorschau: null, tab: "antr", max: 9,
    });
    const offene = saetze.filter((s) => s.text === BEIFAHRER_TEXT.ANTRAG_OFFEN);
    expect(offene).toHaveLength(1);
    expect(offene[0].namen).toContain("Urlaub");
  });

  it("une demande SANS identifiant retombe sur le nom : rien n'est perdu", () => {
    const alt = [{ id: "alt", name: "Adel Mansour", typ: "Urlaub", status: "beantragt" }];
    expect(offeneAntraege(alt, { name: "Adel Mansour", maId: "ma-1" }).map((a) => a.id)).toEqual(["alt"]);
  });

  it("une personne donnee en simple chaine se lit toujours par son nom", () => {
    expect(offeneAntraege(ANTRAEGE, "Adel Mansour").map((a) => a.id)).toEqual(["a1", "a2"]);
  });

  it("et une liste non lue reste `null` — pas « aucune demande »", () => {
    expect(offeneAntraege(null, { name: "Adel Mansour", maId: "ma-1" })).toBe(null);
  });
});
