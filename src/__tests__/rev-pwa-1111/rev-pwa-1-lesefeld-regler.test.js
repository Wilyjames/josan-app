// ============================================================
//  11.11.2026 · REV-PWA 1 — décision D2 de l'audit, TRANCHÉE (délégation
//  du 10.11) : un champ en LECTURE SEULE, désactivé, un curseur (range) ou
//  un sélecteur de couleur gardés au focus ne sont pas une saisie. Avant :
//  focus sur un numéro de commande en lecture seule (pour le copier) ou sur
//  un curseur → `saisieLaeuftIrgendwo` vrai sans fin, la nouvelle version
//  ne s'appliquait jamais tant que le focus restait. Rien n'y est tapé :
//  laisser passer la mise à jour ne perd aucune donnée.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { nachDerEingabe, FREI_TAKT_MS } from "../../lib/updateOhneKlick.js";

let mod;
beforeEach(async () => { vi.useFakeTimers(); vi.resetModules(); mod = await import("../../modules/pwa/neue-version.js"); });
afterEach(() => vi.useRealTimers());

const doc = (el) => ({ activeElement: el });
describe("REV-PWA 1 · focus sans saisie possible", () => {
  for (const [nom, el] of [
    ["lecture seule", { tagName: "INPUT", type: "text", value: "A-2026-0042", readOnly: true }],
    ["textarea lecture seule", { tagName: "TEXTAREA", value: "Bemerkung", readOnly: true }],
    ["désactivé", { tagName: "INPUT", type: "text", value: "x", disabled: true }],
    ["curseur", { tagName: "INPUT", type: "range", value: "50" }],
    ["couleur", { tagName: "INPUT", type: "color", value: "#000000" }],
  ]) {
    it(nom + " : la nouvelle version attendue part à la première accalmie", () => {
      expect(mod.eingabeImDom(doc(el))).toBe(false);
      const neuladen = vi.fn();
      nachDerEingabe(() => mod.saisieLaeuftIrgendwo(doc(el)), neuladen);
      vi.advanceTimersByTime(FREI_TAKT_MS + 1);
      expect(neuladen).toHaveBeenCalledTimes(1);
    });
  }
  it("témoin : un champ texte modifiable rempli au focus retient toujours la mise à jour", () => {
    const el = { tagName: "INPUT", type: "text", value: "5,5", readOnly: false };
    expect(mod.eingabeImDom(doc(el))).toBe(true);
    const neuladen = vi.fn();
    nachDerEingabe(() => mod.saisieLaeuftIrgendwo(doc(el)), neuladen);
    vi.advanceTimersByTime(10 * FREI_TAKT_MS);
    expect(neuladen).not.toHaveBeenCalled();
  });
});
