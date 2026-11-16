// Profil ≥ 1024 : colonnes équilibrées (constat k4 c1q). Banc de répartition sur les hauteurs mesurées à 1440 ;
// la mesure réelle (navigateur) : scripts/maquette/spalten-hoehe.cjs [--mutant]. Mutant : l'ancienne répartition dépasse la borne → ROUGE.
import { describe, it, expect } from "vitest";
import { BUERO_SPALTEN, HOEHEN_1440, SPALTEN_BORNE } from "../spalten.js";

const summe = (ids) => ids.reduce((s, id) => s + HOEHEN_1440[id], 0) + (ids.length - 1) * 14;
const abstand = (sp) => Math.abs(summe(sp[0]) - summe(sp[1]));
const ALT = [["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-fz", "pf-unterk", "pf-fg"], ["pf-anz", "pf-notf", "pf-verf", "pf-push", "pf-pw", "fuss"]];

describe("Profil bureau · colonnes équilibrées", () => {
  it("chaque carte est dans une colonne, une seule fois (14 sections + pied)", () => {
    expect([...BUERO_SPALTEN.flat()].sort()).toEqual(Object.keys(HOEHEN_1440).sort());
  });
  it("l'écart de hauteur entre les colonnes est borné", () => {
    expect(abstand(BUERO_SPALTEN)).toBeLessThanOrEqual(SPALTEN_BORNE);
  });
  it("mutant : l'ancienne répartition dépasse la borne → ROUGE", () => {
    expect(abstand(ALT)).toBeGreaterThan(SPALTEN_BORNE);
  });
});
