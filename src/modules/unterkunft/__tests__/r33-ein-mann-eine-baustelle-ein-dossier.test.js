// ============================================================
//  R33 · UNTERKUNFT — ZWEI DOSSIERS FÜR EINEN AUFENTHALT.
//
//  Rolle Unterkunft, Ansicht Entscheidung (und der Wächter). Der Schlüssel
//  der Plantage war der rohe Text « Baustelle\0Name » : eine Woche
//  « Alzey »/« Anton Muster », die nächste « Alzey  »/« anton  muster » —
//  zwei Dossiers (6 + 2 Nächte statt 9), Fahrtkosten und Dringlichkeit
//  geteilt, zwei mögliche Kandidaten.
// ============================================================
import { describe, it, expect } from "vitest";
import { faelleAusPlan } from "../pruefung.js";

const woche = (monday, titel, name, tage) => ({
  tag: monday, monday,
  blocks: [{ titles: Object.fromEntries(tage.map((d) => [d, titel])),
    days: Object.fromEntries(tage.map((d) => [d, { uhrzeit: "07:00-16:00" }])),
    pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: name, abgerechnet: name }])) }] }],
});
const monde = (weeks) => ({ weeks, mitarbeiter: [{ id: "m1", name: "Anton Muster", start: "" }],
  baustellenAdr: {}, unterkuenfte: [], zuordnungen: [], kandidaten: [], tankAnfragen: [],
  distanzMatrix: null, fahrgemeinschaften: [], fgVorschlaege: [], gemessen: {} });

describe("R33 — Schreibvarianten bilden EIN Dossier", () => {
  it("zehn Tage, ein Fall", () => {
    const faelle = faelleAusPlan(monde([
      woche("2026-10-04T22:00:00.000Z", "Alzey", "Anton Muster", [0, 1, 2, 3, 4, 5, 6]),
      woche("2026-10-11T22:00:00.000Z", "Alzey ", "anton  muster", [0, 1, 2]),
    ]));
    expect(faelle).toHaveLength(1);
    expect(faelle[0].tage).toHaveLength(10);
    expect(faelle[0].mitarbeiterName).toBe("Anton Muster");
    expect(faelle[0].baustelle).toBe("Alzey");
  });
});
