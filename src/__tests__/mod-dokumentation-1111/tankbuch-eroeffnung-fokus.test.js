// ============================================================
//  mod-dokumentation 5 (11.11.2026) — L'OUVERTURE DU TANKBUCH IGNORAIT LE
//  FOKUS.
//
//  Les Kennzahlen du Tankbuch (« Belege offen », « Lohnabzüge »…) comptent les
//  Vorgänge du Fokus ; « Eröffnung und Schluss » balayait TOUS les Vorgänge,
//  toutes les Rückzahlungen et tous les Lohnabzüge de la maison. Un livre
//  tiré sur UN Mitarbeiter ouvrait sur les versements sans Beleg de tous les
//  autres. Sans Fokus, rien ne change.
// ============================================================
import { describe, it, expect } from "vitest";
import { tankbuch } from "../../modules/dokumentation/buecher/kraftstoff.js";
import { posten } from "./_welt.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 8, 30, 12);
// Deux hommes, chacun un versement d'août resté sans Beleg, une Rückzahlung
// ouverte et un Lohnabzug proposé — tous nés AVANT septembre.
const fuelreq = () => ({
  anfragen: [
    { id: "a1", ts: "2026-08-18T08:00:00", maName: "Mia Muster", status: "genehmigt", betrag: 60 },
    { id: "a2", ts: "2026-08-19T08:00:00", maName: "Ben Beispiel", status: "genehmigt", betrag: 80 },
  ],
  transaktionen: [
    { id: "t1", anfrageId: "a1", betrag: 60, gesendetAm: "2026-08-20T09:00:00" },
    { id: "t2", anfrageId: "a2", betrag: 80, gesendetAm: "2026-08-21T09:00:00" },
  ],
  belege: [],
  rueckzahlungen: [
    { id: "r1", anfrageId: "a1", betrag: 10, status: "offen", ts: "2026-08-25T09:00:00" },
    { id: "r2", transaktionId: "t2", betrag: 15, status: "offen", ts: "2026-08-26T09:00:00" },
  ],
  lohnabzuege: [
    { id: "l1", anfrageId: "a1", betrag: 60, status: "vorgeschlagen", vorgeschlagenAm: "2026-08-28T09:00:00" },
    { id: "l2", transaktionId: "t2", betrag: 80, status: "vorgeschlagen", vorgeschlagenAm: "2026-08-29T09:00:00" },
  ],
});
const buchMit = (fokus) => tankbuch({ fuelreq: fuelreq(), verlauf: [] }, { spanne: SEP, jetzt: JETZT, fokus }).buch;

describe("Tankbuch — Eröffnung und Schluss sous un Fokus", () => {
  it("sans Fokus : toute la maison (2 → 2 sur les trois postes)", () => {
    const buch = buchMit("");
    expect(posten(buch, "Auszahlungen ohne Beleg")).toMatchObject({ anfang: 2, ende: 2 });
    expect(posten(buch, "Rückzahlungen offen")).toMatchObject({ anfang: 2, ende: 2 });
    expect(posten(buch, "Lohnabzüge vorgeschlagen")).toMatchObject({ anfang: 2, ende: 2 });
  });

  it("Fokus « Mia Muster » : seulement ses postes (1 → 1)", () => {
    const buch = buchMit("Mia Muster");
    expect(posten(buch, "Auszahlungen ohne Beleg")).toMatchObject({ anfang: 1, ende: 1 });
    expect(posten(buch, "Rückzahlungen offen")).toMatchObject({ anfang: 1, ende: 1 });
    expect(posten(buch, "Lohnabzüge vorgeschlagen")).toMatchObject({ anfang: 1, ende: 1 });
  });
});
