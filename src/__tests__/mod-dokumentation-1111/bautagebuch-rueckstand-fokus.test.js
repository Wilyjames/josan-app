// ============================================================
//  mod-dokumentation 2 (11.11.2026) — LE RÜCKSTAND D'OUVERTURE DU
//  BAUTAGEBUCH IGNORAIT LE FOKUS.
//
//  « Eröffnung und Schluss » compte ce qui était déjà en retard AVANT la
//  période (120 jours en arrière) et ce qui l'est à sa fin. Le compte d'avant
//  balayait TOUTES les Baustellen, celui de la période seulement celles du
//  Fokus : un livre tiré sur UNE Baustelle ouvrait sur le retard de toute la
//  maison. Même faute que S112-2 (Fuhrpark), S114-3 (Unterkunft) et F13
//  (Statistik), déjà réparées dans leurs livres.
// ============================================================
import { describe, it, expect } from "vitest";
import { bautagebuch } from "../../modules/dokumentation/buecher/einsatzleitung.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
import { KW36, KW37, elWelt, posten } from "./_welt.js";

const TAG = periodeSpanne({ art: "tag", datum: "2026-09-11" });
const JETZT = new Date(2026, 8, 25, 12);
// Avant la période : une Schicht sans Konstat sur chacune des deux Baustellen.
const welt = () => elWelt([
  KW36([{ titel: "Alpha Hbf", schichten: [{ d: 2, name: "Mia Muster" }] }, { titel: "Beta Nord", schichten: [{ d: 2, name: "Ben Beispiel" }] }]),
  KW37([{ titel: "Alpha Hbf", schichten: [{ d: 4, name: "Mia Muster" }] }, { titel: "Beta Nord", schichten: [{ d: 4, name: "Ben Beispiel" }] }]),
]);

describe("Bautagebuch — Eröffnung und Schluss sous un Fokus", () => {
  it("sans Fokus : les deux Baustellen comptent (2 à l'ouverture, 4 à la clôture)", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT });
    expect(posten(buch, "Durchführungen ohne Konstat")).toMatchObject({ anfang: 2, ende: 4 });
    expect(posten(buch, "Leistungsnachweise fehlend")).toMatchObject({ anfang: 2, ende: 4 });
  });

  it("Fokus « Alpha » : l'ouverture ne porte que le retard d'Alpha (1 → 2), plus celui de Beta", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, fokus: "Alpha" });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["Alpha Hbf"]);
    expect(posten(buch, "Durchführungen ohne Konstat")).toMatchObject({ anfang: 1, ende: 2 });
    expect(posten(buch, "Leistungsnachweise fehlend")).toMatchObject({ anfang: 1, ende: 2 });
  });

  it("Fokus sur un Mitarbeiter : le retard de l'autre n'entre pas", () => {
    const { buch } = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, fokus: "Ben Beispiel" });
    expect(posten(buch, "Durchführungen ohne Konstat")).toMatchObject({ anfang: 1, ende: 2 });
  });
});
