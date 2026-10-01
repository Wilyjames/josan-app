// ============================================================
//  Clause 314 (tranché par la fenêtre 1, 01.10.2026, sur les trois Vorlagen,
//  page 3 : « jedes Material mit Menge, dann der Status des Tages ») — mesuré
//  dans l'aperçu du Schicht-Detail : « 1 x atws, 4 x warnweste, Aufbau, Aufbau
//  und Abbau ». Deux statuts à la suite, et la casse du plan perdue.
// ============================================================
import { describe, it, expect } from "vitest";
import { bemerkungBefund } from "../lnwMaterial.js";
import { VORLAGE, MATERIAL_MODUS } from "../nachweis.js";

const zeile = (o) => ({ von: "2026-09-28", bis: "2026-09-29", modus: MATERIAL_MODUS.AUFENTHALT, ...o });

describe("clause 314 — un statut par jour, ou un statut par matériel, jamais deux à la suite", () => {
  it("statuts différents : chacun juste après sa quantité, aucun statut global, la casse du plan", () => {
    const r = bemerkungBefund({ vorlage: VORLAGE.INFRAGO, tag: "2026-09-28", material: [
      zeile({ artikel: "atws", name: "ATWS", menge: 1 }),
      zeile({ artikel: "warnweste", name: "Warnweste", menge: 4, bis: "2026-09-28", modus: MATERIAL_MODUS.TAEGLICH }),
    ] });
    expect(r.text).toBe("1 x ATWS Aufbau, 4 x Warnweste Aufbau und Abbau");
    expect(r.text).not.toMatch(/(Aufbau|Abbau|Vorhaltung), (Aufbau|Abbau|Vorhaltung)/);
  });

  it("TÉMOIN — un statut commun s'écrit une seule fois, en fin de remarque", () => {
    const r = bemerkungBefund({ vorlage: VORLAGE.INFRAGO, tag: "2026-09-29", material: [
      zeile({ artikel: "atws", name: "ATWS", menge: 1 }),
      zeile({ artikel: "warnweste", name: "Warnweste", menge: 4 }),
    ] });
    expect(r.text).toBe("1 x ATWS, 4 x Warnweste, Abbau");
  });

  it("la casse survit au passage par le Nachweis normalisé (sans `name`)", () => {
    const r = bemerkungBefund({ vorlage: VORLAGE.INFRAGO, tag: "2026-09-29", material: [
      zeile({ artikel: "ATWS", menge: 1 }),
    ] });
    expect(r.text).toBe("1 x ATWS, Abbau");
  });
});
