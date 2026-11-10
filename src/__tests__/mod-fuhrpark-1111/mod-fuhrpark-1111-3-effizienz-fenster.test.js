// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « fuhrpark » (lot a/mod-fuhrpark-1111) — ③ Effizienz : jours d'affectation et jours observés sur la même fenêtre.
//  Banc de COMPORTEMENT : rouge sur la tête de départ, vert après.
// ============================================================
import { describe, it, expect } from "vitest";
import { effizienzDatenJeFahrzeug, effizienzAnzeige, einsatzTageImMonat } from "../../modules/fuhrpark/effizienz.js";

describe("③ Effizienz : les jours d'affectation se comptent dans la fenêtre observée", () => {
  const fahrzeuge = [{ id: "fz1", kennzeichen: "MOD-E 1", createdAt: "2026-01-05T08:00:00.000Z" }];
  const zuordnungen = [{ id: "z1", fahrzeugId: "fz1", mitarbeiterId: "anna", von: "2026-11-09T00:00:00.000Z", bis: null }];

  it("affectée le 9, vue le 10 : 2 jours sur 10, pas 22 sur 10", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge, zuordnungen, monat: "2026-11", heute: "2026-11-10" }).fz1;
    expect(d.periodeTage).toBe(10);
    expect(d.einsatzTage).toBe(2);
    const e = effizienzAnzeige(fahrzeuge[0], d);
    expect(e.auslastung).toBeCloseTo(0.2, 6);
    expect(e.punkte.map((p) => p.grund).join(" | ")).toMatch(/kaum genutzt \(20 % der Tage\)/);
  });

  it("un véhicule créé le 20 n'est pas « affecté » avant d'exister", () => {
    const neu = [{ id: "fz2", kennzeichen: "MOD-E 2", createdAt: "2026-11-20T08:00:00.000Z" }];
    const z = [{ id: "z2", fahrzeugId: "fz2", mitarbeiterId: "anna", von: "2026-11-01T00:00:00.000Z", bis: "2026-11-21T00:00:00.000Z" }];
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: neu, zuordnungen: z, monat: "2026-11", heute: "2026-11-30" }).fz2;
    expect(d.periodeTage).toBe(11);
    expect(d.einsatzTage).toBe(2);
  });

  it("mois clos ou sans `heute` : le mois entier, comme avant", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge, zuordnungen, monat: "2026-11" }).fz1;
    expect(d.periodeTage).toBe(30);
    expect(d.einsatzTage).toBe(22);
    expect(einsatzTageImMonat(zuordnungen, "fz1", "2026-11", 30)).toBe(22);
  });

  it("le jour est celui de Berlin : affectée le 01.11 à 00:30, la voiture n'a pas roulé en octobre", () => {
    const z = [{ id: "d", fahrzeugId: "fz4", mitarbeiterId: "ben", von: "2026-10-31T23:30:00.000Z", bis: null }];
    expect(einsatzTageImMonat(z, "fz4", "2026-10", 31)).toBe(0);
    expect(einsatzTageImMonat(z, "fz4", "2026-11", 30)).toBe(30);
  });
});
