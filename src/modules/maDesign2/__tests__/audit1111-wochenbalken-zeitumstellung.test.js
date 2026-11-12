// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — Stunden, « Netto je Woche » : la semaine était « lundi 00:00 + 7 × 24 h ».
//  La semaine du passage à l'heure d'été n'a que 167 h : sa borne de fin tombait le lundi suivant à 01:00, et la
//  Schicht de ce lundi (datée 00:00) entrait dans la barre de la semaine d'AVANT. Cas : lundi 29.03.2027 (KW 13)
//  compté dans la KW 12. Règle : une semaine va de son lundi au lundi suivant, par date calendaire.
// ============================================================
// process : globale Node, eslint.config.js bloc des bancs (F22b)
process.env.TZ = "Europe/Berlin";
import { describe, it, expect } from "vitest";
import { wochenRaster, wocheFuer } from "../stunden/monate.js";

describe("audit 11.11 · Stunden : les huit semaines du graphique", () => {
  it("six passées, celle-ci, la suivante — du lundi au lundi", () => {
    const f = wochenRaster(new Date(2026, 10, 11, 10, 0));   // mer. 11.11.2026, KW 46
    expect(f.map((w) => w.kw)).toEqual(["40", "41", "42", "43", "44", "45", "46", "47"]);
    expect(f.filter((w) => w.cur).map((w) => w.kw)).toEqual(["46"]);
    expect(f[6].key).toBe("2026-11-09");
  });
  it("le lundi 29.03.2027 (lendemain du passage à l'heure d'été) est dans SA semaine, la KW 13", () => {
    const f = wochenRaster(new Date(2027, 2, 31, 10, 0));
    const w = wocheFuer(f, new Date(2027, 2, 29));
    expect(w.kw).toBe("13");
    expect(w.cur).toBe(true);
    expect(wocheFuer(f, new Date(2027, 2, 28)).kw).toBe("12");   // le dimanche du changement reste en KW 12
  });
  it("le dimanche 25.10.2026 (25 h) reste dans la KW 43 jusqu'à minuit", () => {
    const f = wochenRaster(new Date(2026, 10, 3, 10, 0));
    expect(wocheFuer(f, new Date(2026, 9, 25, 23, 30)).kw).toBe("43");
    expect(wocheFuer(f, new Date(2026, 9, 26)).kw).toBe("44");
  });
  it("hors des huit semaines, ou sans date : rien", () => {
    const f = wochenRaster(new Date(2026, 10, 11, 10, 0));
    expect(wocheFuer(f, new Date(2026, 0, 5))).toBe(null);
    expect(wocheFuer(f, null)).toBe(null);
  });
});
