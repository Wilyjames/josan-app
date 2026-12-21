// ============================================================
//  GF-06 (train 41, couloir C2a, part statistik) — periodeSchritt : le pas
//  d'une période (‹ ›) en fonction pure, pour l'écran GF (porteur C1a) et
//  App.jsx (assembleuses). Règle de `verschiebe` (StatistikBereich) : le
//  PREMIER du mois avant de changer de mois ou d'année ; un Quartal = trois mois.
//  Fonction nouvelle, sans appelant dans cette branche : aucun écran ne change ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { periodeSchritt } from "../../modules/statistik/logic.js";

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const T = (s) => new Date(`${s}T12:00:00`);

describe("GF-06 · periodeSchritt", () => {
  it("tag et woche avancent de 1 et 7 jours", () => {
    expect(iso(periodeSchritt(T("2026-11-14"), "tag", 1))).toBe("2026-11-15");
    expect(iso(periodeSchritt(T("2026-11-14"), "woche", -1))).toBe("2026-11-07");
  });
  it("monat : le 31 janvier ne saute pas février (le 1er d'abord)", () => {
    expect(iso(periodeSchritt(T("2026-01-31"), "monat", 1))).toBe("2026-02-01");
    expect(iso(periodeSchritt(T("2026-03-31"), "monat", -1))).toBe("2026-02-01");
  });
  it("quartal = trois mois, jahr = un an, depuis le 1er", () => {
    expect(iso(periodeSchritt(T("2026-11-14"), "quartal", 1))).toBe("2027-02-01");
    expect(iso(periodeSchritt(T("2026-11-14"), "quartal", -1))).toBe("2026-08-01");
    expect(iso(periodeSchritt(T("2024-02-29"), "jahr", 1))).toBe("2025-02-01");
  });
  it("ne modifie pas l'ancre reçue", () => {
    const a = T("2026-05-20"); periodeSchritt(a, "monat", 1);
    expect(iso(a)).toBe("2026-05-20");
  });
  it("une ancre illisible rend une date valide (aujourd'hui), jamais NaN", () => {
    expect(Number.isNaN(periodeSchritt("pas une date", "monat", 1).getTime())).toBe(false);
  });
});
