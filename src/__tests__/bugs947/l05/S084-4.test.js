//  S084-4 (MEDIUM) — la paie d'un AUTRE mois, sous le titre de ce mois.
//
//  La branche `art: "monat"` verifiait la forme du mois demande (`AAAA-MM`),
//  puis ne le passait a personne : `personenDesMonats` et
//  `anomalienDesMonats` lisaient `welt.lohnRes` quel que soit le mois qu'il
//  porte. L'ecran ouvert sur octobre montrait les chiffres de septembre, sans
//  un mot. Un chiffre faux sous le bon titre est pire qu'un chiffre absent.
import { describe, it, expect } from "vitest";
import { verbundenFuer } from "../../../lib/smart/verbunden.js";

const ZEILEN = [
  { name: "Adel Mansour", maId: "ma-1", rows: [], brutto: 2000 },
  { name: "Bea Bauer", maId: "ma-2", rows: [], brutto: 2100 },
];
const welt = (monat) => ({ lohnRes: { monat, rows: ZEILEN }, lohnabzuege: [] });
const nachTitel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));
const monat = (m, w) => nachTitel(verbundenFuer({ art: "monat", monat: m }, w));

describe("S084-4 — le resultat de paie doit nommer CE mois", () => {
  it("le mois demande et celui de la paie concordent : les groupes se lisent", () => {
    const g = monat("2026-10", welt("2026-10"));
    expect(g["Personen des Monats"].gelesen).toBe(true);
    expect(g["Personen des Monats"].eintraege[0].zahl).toBe(2);
    expect(g["Anomalien des Monats"].gelesen).toBe(true);
  });

  it("la paie de septembre sous octobre : une source manque, et on le dit", () => {
    const g = monat("2026-10", welt("2026-09"));
    expect(g["Personen des Monats"].gelesen, "septembre ne repond pas pour octobre").toBe(false);
    expect(g["Personen des Monats"].grund).toBe("quelle_fehlt");
    expect(g["Personen des Monats"].eintraege).toEqual([]);
    expect(g["Anomalien des Monats"].gelesen).toBe(false);
    expect(g["Anomalien des Monats"].eintraege).toEqual([]);
  });

  it("une paie qui ne nomme PAS son mois n'est pas rapprochable", () => {
    const g = monat("2026-10", { lohnRes: { rows: ZEILEN }, lohnabzuege: [] });
    expect(g["Personen des Monats"].gelesen).toBe(false);
    expect(g["Personen des Monats"].grund).toBe("quelle_fehlt");
  });
});
