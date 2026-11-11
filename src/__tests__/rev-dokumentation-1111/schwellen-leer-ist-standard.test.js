// rev-dokumentation 8 (11.11.2026) — l'écran dit « Leer = Standardwert ».
// `schwellen()` lisait `Number("")` et `Number(null)` : 0. Un seuil vidé, ou
// une valeur `null` d'un ancien enregistrement, devenait « alerte dès le jour
// même » sur toute la maison (LN fehlt après 0 jour, Tankbeleg après 0 jour…).
// Zéro TAPÉ reste un réglage valable (S117-3). La règle est désormais celle
// de `_gemeinsam.js#schwelle` (le lecteur des livres), à la lettre.
import { schwelle } from "../../modules/dokumentation/buecher/_gemeinsam.js";
import { describe, it, expect } from "vitest";
import { schwellen, SCHWELLEN_STANDARD } from "../../modules/dokumentation/regeln.js";

describe("schwellen — vide n'est pas zéro", () => {
  it("\"\", null, undefined → le standard", () => {
    const s = schwellen({ lnTage: "", materialTage: null, tuevTage: undefined });
    expect(s.lnTage).toBe(SCHWELLEN_STANDARD.lnTage);
    expect(s.materialTage).toBe(SCHWELLEN_STANDARD.materialTage);
    expect(s.tuevTage).toBe(SCHWELLEN_STANDARD.tuevTage);
  });
  it("les deux portes disent la même chose, \"\" et null compris", () => {
    for (const v of ["", null, undefined, 0, "0", 3, "5", -1, "abc", 1.5])
      expect(schwellen({ lnTage: v }).lnTage, JSON.stringify(v)).toBe(schwelle(v, SCHWELLEN_STANDARD.lnTage));
  });
  it("0 et \"0\" tapés restent 0 ; « 12 » vaut 12 ; négatif et texte → standard", () => {
    const s = schwellen({ lnTage: 0, tankbelegTage: "0", materialTage: "12", tuevTage: -3, panneTage: "abc" });
    expect([s.lnTage, s.tankbelegTage, s.materialTage]).toEqual([0, 0, 12]);
    expect(s.tuevTage).toBe(SCHWELLEN_STANDARD.tuevTage);
    expect(s.panneTage).toBe(SCHWELLEN_STANDARD.panneTage);
  });
});
