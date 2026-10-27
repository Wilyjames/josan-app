// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 6 — LA RÈGLE ③ DU SCORE NE
//  SONNAIT JAMAIS.
//
//  Le scénario : la Schicht a lieu le 07.10.2026, le Tankbeleg date du
//  20.10.2026 — treize jours d'écart, au-delà des deux jours tolérés. Le
//  Leitstand (LeitstandAnfragen.jsx) passe `schichtInfo.datum`, écrit au
//  dépôt par `dateLabel` : « 07.10.26 », pas de l'ISO. La règle ③ calculait
//  `new Date("07.10.26T12:00:00")` → Invalid Date → NaN → pas de point :
//  aucun soupçon, jamais. Le libellé se lit comme `monatAus` le lit (jour
//  d'abord, année sur 2 ou 4 chiffres).
// ============================================================
import { describe, it, expect } from "vitest";
import { plausibilitaet } from "../plausibilitaet.js";

const ANFRAGE = { id: "a1", maId: "m1", betragVorschlag: 20, kmBerechnet: 100 };
const punkt3 = (u) => plausibilitaet(ANFRAGE, u).punkte.filter((p) => /Tage auseinander/.test(p.grund));

describe("Défaut 6 · plausibilité ③ avec le libellé de Schicht du Leitstand", () => {
  it("Schicht « 07.10.26 », Beleg du 20.10.2026 : l'écart est vu", () => {
    const p = punkt3({ belegDatum: "2026-10-20T09:15:00.000Z", schichtDatum: "07.10.26" });
    expect(p).toHaveLength(1);
    expect(p[0].grund).toContain("13 Tage");
  });

  it("la même date, année sur quatre chiffres : pareil", () => {
    expect(punkt3({ belegDatum: "2026-10-20T09:15:00.000Z", schichtDatum: "07.10.2026" })).toHaveLength(1);
  });

  it("témoins : un jour d'écart ne sonne pas, l'ISO continue de marcher", () => {
    expect(punkt3({ belegDatum: "2026-10-08T09:15:00.000Z", schichtDatum: "07.10.26" })).toHaveLength(0);
    expect(punkt3({ belegDatum: "2026-10-20", schichtDatum: "2026-10-07" })).toHaveLength(1);
  });
});
