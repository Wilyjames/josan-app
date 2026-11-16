// rev-dokumentation 13 (11.11.2026) — mod-dokumentation 5 a mis le Fokus sur
// l'ouverture du Tankbuch en rattachant Rückzahlungen et Lohnabzüge par
// anfrageId / transaktionId / belegId. Or un Lohnabzug, tel que
// `kraftstoff/repository.js` l'écrit (l. ~1830), ne porte QUE maId et maName.
// Son banc inventait un Lohnabzug avec anfrageId. Sous un Fokus « Mia Muster »,
// « Lohnabzüge vorgeschlagen » tombait donc à 0 → 0, même pour SES Lohnabzüge.
import { describe, it, expect } from "vitest";
import { tankbuch } from "../../modules/dokumentation/buecher/kraftstoff.js";
import { posten } from "../mod-dokumentation-1111/_welt.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 8, 30, 12);
const fuelreq = () => ({
  anfragen: [{ id: "a1", ts: "2026-08-18T08:00:00", maId: "m1", maName: "Mia Muster", status: "genehmigt", betrag: 60 },
    { id: "a2", ts: "2026-08-19T08:00:00", maId: "m2", maName: "Ben Beispiel", status: "genehmigt", betrag: 80 }],
  transaktionen: [], belege: [], rueckzahlungen: [],
  // la forme du magasin : { id, maId, maName, betrag, monat, grund, status, vorgeschlagenAm, createdAt }
  lohnabzuege: [
    { id: "l1", maId: "m1", maName: "Mia Muster", betrag: 12, monat: "2026-08", status: "vorgeschlagen", vorgeschlagenAm: "2026-08-28T09:00:00" },
    { id: "l2", maId: "m2", maName: "Ben Beispiel", betrag: 8, monat: "2026-09", status: "vorgeschlagen", vorgeschlagenAm: "2026-09-10T09:00:00" },
  ],
});
const buchMit = (fokus) => tankbuch({ fuelreq: fuelreq(), verlauf: [] }, { spanne: SEP, jetzt: JETZT, fokus }).buch;

describe("Tankbuch — un Lohnabzug se rattache par la personne", () => {
  it("Fokus « Mia » : son Lohnabzug d'août compte (1 → 1), pas celui de Ben", () => {
    expect(posten(buchMit("Mia"), "Lohnabzüge vorgeschlagen")).toMatchObject({ anfang: 1, ende: 1 });
  });
  it("Fokus « Ben » : 0 → 1 (le sien naît en septembre)", () => {
    expect(posten(buchMit("Ben"), "Lohnabzüge vorgeschlagen")).toMatchObject({ anfang: 0, ende: 1 });
  });
  it("sans Fokus : toute la maison, comme avant (1 → 2)", () => {
    expect(posten(buchMit(""), "Lohnabzüge vorgeschlagen")).toMatchObject({ anfang: 1, ende: 2 });
  });
});
