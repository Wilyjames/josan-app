// ============================================================
//  Test final 09.08 — LA CARTE « NÄCHSTE SCHICHT » DISAIT LE MAUVAIS JOUR.
//
//  Mesuré sur l'écran Mitarbeiter de Daniel Hebinger, dimanche 09.08 à 23:55,
//  pour FINALTEST-BAU-007 le mercredi 12.08 à 07:00 :
//      titre  : « IN 2 TAGEN · NÄCHSTE SCHICHT »   → mardi
//      phrase : « In 3 Tagen Einsatz — … »          → mercredi
//      réel   : mercredi.
//  Le titre venait de Math.floor((start-now)/864e5) — une DURÉE (2 j 7 h) —
//  et la phrase d'un nombre codé en dur dans le libellé du seau.
//
//  `tageBis` compte de minuit à minuit. Ces tests tiennent les trois heures
//  où la différence se voit : le soir tard, le petit matin, et la nuit du
//  changement d'heure.
// ============================================================
import { describe, it, expect } from "vitest";
import { tageBis } from "../dates.js";

const D = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min, 0, 0);

describe("tageBis — distance en jours calendaires", () => {
  it("① le cas mesuré : dimanche 23:55 → mercredi 07:00 = 3 jours, pas 2", () => {
    expect(tageBis(D(2026, 8, 12, 7, 0), D(2026, 8, 9, 23, 55))).toBe(3);
  });

  it("② le cas qui coûte : une Schicht DEMAIN 06:00 vue ce soir 23:00 n'est pas « HEUTE »", () => {
    expect(tageBis(D(2026, 8, 10, 6, 0), D(2026, 8, 9, 23, 0))).toBe(1);
    // …et l'ancienne règle, la durée arrondie, répondait 0 :
    const ancienne = Math.floor((D(2026, 8, 10, 6, 0) - D(2026, 8, 9, 23, 0)) / 864e5);
    expect(ancienne).toBe(0);
  });

  it("③ aujourd'hui reste aujourd'hui, même une Schicht de nuit vue au réveil", () => {
    expect(tageBis(D(2026, 8, 9, 22, 0), D(2026, 8, 9, 6, 0))).toBe(0);
    expect(tageBis(D(2026, 8, 9, 6, 0), D(2026, 8, 9, 6, 0))).toBe(0);
  });

  it("④ une Schicht déjà commencée aujourd'hui vaut encore 0, jamais −1", () => {
    expect(tageBis(D(2026, 8, 9, 6, 0), D(2026, 8, 9, 23, 30))).toBe(0);
  });

  it("⑤ le passé se compte en négatif, sans arrondi qui l'efface", () => {
    expect(tageBis(D(2026, 8, 7, 7, 0), D(2026, 8, 9, 6, 0))).toBe(-2);
  });

  it("⑥ le changement d'heure ne décale pas d'un jour (nuit de 23 h, 29.03.2026)", () => {
    // Nuit du samedi 28 au dimanche 29 mars : 02:00 → 03:00, journée de 23 h.
    expect(tageBis(D(2026, 3, 29, 7, 0), D(2026, 3, 28, 7, 0))).toBe(1);
    expect(tageBis(D(2026, 3, 30, 7, 0), D(2026, 3, 28, 20, 0))).toBe(2);
    // Nuit du 24 au 25 octobre : journée de 25 h.
    expect(tageBis(D(2026, 10, 25, 7, 0), D(2026, 10, 24, 7, 0))).toBe(1);
  });

  it("⑦ franchit les mois et les années sans se tromper", () => {
    expect(tageBis(D(2026, 9, 1, 7, 0), D(2026, 8, 31, 23, 0))).toBe(1);
    expect(tageBis(D(2027, 1, 1, 7, 0), D(2026, 12, 31, 23, 0))).toBe(1);
  });

  it("⑧ accepte une date ISO comme le reste du module, et rend null sur une entrée illisible", () => {
    expect(tageBis("2026-08-12T07:00:00", D(2026, 8, 9, 23, 55))).toBe(3);
    expect(tageBis(null, D(2026, 8, 9))).toBe(null);
    expect(tageBis(D(2026, 8, 12), "pas une date")).toBe(null);
  });

  it("⑨ le seau d'affichage tombe juste aux trois bornes (0 · 1 · 2-3 · au-delà)", () => {
    const seau = (n) => (n <= 0 ? "today" : n <= 1 ? "d1" : n <= 3 ? "d3" : "far");
    const now = D(2026, 8, 9, 23, 55);
    expect(seau(tageBis(D(2026, 8, 9, 23, 59), now))).toBe("today");
    expect(seau(tageBis(D(2026, 8, 10, 6, 0), now))).toBe("d1");
    expect(seau(tageBis(D(2026, 8, 11, 7, 0), now))).toBe("d3");
    expect(seau(tageBis(D(2026, 8, 12, 7, 0), now))).toBe("d3");
    expect(seau(tageBis(D(2026, 8, 13, 7, 0), now))).toBe("far");
  });
});
