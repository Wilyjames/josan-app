// ============================================================
//  l-revue-d — D-3 (schichtStand.js) : `amNormalisieren` acceptait
//  « 2026-02-30T10:00 » (Date.parse le reporte au 2 mars) : le lecteur aurait
//  dit une date que personne n'a écrite, contre l'en-tête du fichier
//  (« RIEN N'EST INVENTÉ … le lecteur dit « inconnu » »).
// ============================================================
import { describe, it, expect } from "vitest";
import { amNormalisieren, standNormalisieren } from "../../lib/schichtStand.js";

describe("D-3 · une date impossible se lit « inconnu »", () => {
  it("30 février, 31 avril, mois 13 → null", () => {
    for (const s of ["2026-02-30T10:00", "2026-04-31T08:00:00Z", "2026-13-01T08:00"]) expect(amNormalisieren(s), s).toBeNull();
    expect(standNormalisieren({ am: "2026-02-30T10:00:00Z", von: "x" })).toBeNull();
  });
  it("TÉMOIN : 29 février d'une année bissextile, heure ISO ordinaire → gardées", () => {
    expect(amNormalisieren("2028-02-29T10:00:00Z")).toBe("2028-02-29T10:00:00Z");
    expect(amNormalisieren("2026-11-11T15:00:00.123+01:00")).toBe("2026-11-11T15:00:00.123+01:00");
  });
});
