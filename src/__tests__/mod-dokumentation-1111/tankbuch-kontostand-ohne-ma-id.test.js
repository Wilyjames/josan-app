// ============================================================
//  mod-dokumentation 6 (11.11.2026) — `null === null` DONNAIT LE MÊME
//  KONTOSTAND À TOUS LES HOMMES SANS `maId`.
//
//  « Kontostand (Bewegungen gesamt) » rattache les Bewegungen à l'homme par
//  `b.maId === maId`. Une Anfrage ancienne sans `maId` porte `null` ; une
//  Bewegung sans `maId` aussi : l'égalité tenait, et la même Bewegung entrait
//  dans le Kontostand de CHAQUE homme sans identifiant. Même forme que S112-6
//  (Lohnabzug rattaché à tout le monde), réparée là, restée ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { tankbuch } from "../../modules/dokumentation/buecher/kraftstoff.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const kontostand = (buch, name) => {
  const t = buch.objekte.find((o) => o.titel === name).bloecke.find((b) => b.titel === "Zusammenfassung " + name);
  return t.zeilen.find((z) => z[0].startsWith("Kontostand"))[1];
};

describe("Tankbuch — le Kontostand n'appartient qu'à son homme", () => {
  it("une Bewegung sans maId ne tombe dans le Kontostand de personne", () => {
    const { buch } = tankbuch({ verlauf: [], fuelreq: {
      anfragen: [
        { id: "a1", ts: "2026-09-10T08:00:00", maName: "Mia Muster", status: "eingereicht", betrag: 60 },
        { id: "a2", ts: "2026-09-11T08:00:00", maName: "Ben Beispiel", status: "eingereicht", betrag: 80 },
      ],
      bewegungen: [{ id: "bw1", maId: null, betrag: 50, ts: "2026-09-01T08:00:00" }],
    } }, { spanne: SEP, jetzt: new Date(2026, 8, 30, 12) });
    expect(kontostand(buch, "Mia Muster")).toBe("—");
    expect(kontostand(buch, "Ben Beispiel")).toBe("—");
  });

  it("avec un maId, ou par le nom : la Bewegung reste à son homme", () => {
    const { buch } = tankbuch({ verlauf: [], fuelreq: {
      anfragen: [
        { id: "a1", ts: "2026-09-10T08:00:00", maId: "m1", maName: "Mia Muster", status: "eingereicht", betrag: 60 },
        { id: "a2", ts: "2026-09-11T08:00:00", maName: "Ben Beispiel", status: "eingereicht", betrag: 80 },
      ],
      bewegungen: [{ id: "bw1", maId: "m1", betrag: 50 }, { id: "bw2", maName: "Ben Beispiel", betrag: 20 }],
    } }, { spanne: SEP, jetzt: new Date(2026, 8, 30, 12) });
    expect(kontostand(buch, "Mia Muster")).toMatch(/^50,00/);
    expect(kontostand(buch, "Ben Beispiel")).toMatch(/^20,00/);
  });
});
