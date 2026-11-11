// REPRIS (rev-fuhrpark 11.11.2026, vert) — ROUGE VOULU à l origine : un véhicule créé à 00:33 (Berlin) se dit « erst 2 Tage im Bestand » — à verdir par la correction dans src/modules/fuhrpark/effizienz.js
//
// Parcours 069 (Geschäftsführung · Fuhrpark), joué en local le 11.11.2026 à 00:33
// (heure de Berlin) : « ＋ Fahrzeug hinzufügen » → « Fahrzeug speichern » ; la
// carte du véhicule saisi à l'instant affiche « erst 2 Tage im Bestand ».
// Cause : `beobachtet` (effizienz.js) prend le jour de création par
// `createdAt.slice(0, 10)` — le jour UTC de l'horodatage ISO (« 2026-11-10T23:33Z »),
// alors que `heute` est le jour de Berlin (« 2026-11-11 »). Entre minuit et 01:00
// (02:00 en été), tout véhicule saisi a un jour de trop ; le 1er du mois, il
// compte même un mois de travers.
import { describe, it, expect } from "vitest";
import { effizienzDatenJeFahrzeug, effizienzAnzeige } from "../../modules/fuhrpark/effizienz.js";

describe("Parcours 069 · Fuhrpark — jours observés au jour de Berlin", () => {
  it("un véhicule créé à 00:33 (Berlin) le 11.11 compte 1 jour, pas 2", () => {
    const f = { id: "f1", kennzeichen: "KA-XY 1", createdAt: "2026-11-10T23:33:55.259Z" };
    const daten = effizienzDatenJeFahrzeug({ fahrzeuge: [f], monat: "2026-11", heute: "2026-11-11" });
    expect(daten.f1.periodeTage).toBe(1);
    const a = effizienzAnzeige(f, daten.f1);
    const text = JSON.stringify(a);
    expect(text).not.toMatch(/2 Tage im Bestand/);
  });

  it("créé le 1er décembre à 00:20 (Berlin) : observé en décembre, pas dans le mois de novembre", () => {
    const f = { id: "f2", kennzeichen: "KA-XY 2", createdAt: "2026-11-30T23:20:00.000Z" };
    const nov = effizienzDatenJeFahrzeug({ fahrzeuge: [f], monat: "2026-11", heute: "2026-12-01" });
    expect(nov.f2.periodeTage).toBe(0);
  });

  it("témoin vert : créé à 14:00 le 11.11 → 1 jour", () => {
    const f = { id: "f3", kennzeichen: "KA-XY 3", createdAt: "2026-11-11T13:00:00.000Z" };
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: [f], monat: "2026-11", heute: "2026-11-11" });
    expect(d.f3.periodeTage).toBe(1);
  });
});
