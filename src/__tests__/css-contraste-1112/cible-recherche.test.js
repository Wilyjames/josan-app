// ============================================================
//  Cible de la barre de recherche (PATCH de M2.t-urgent, …ux7z ①, posé sous le
//  jeton styles.js par M2.smart-f3, 12.11.2026) — banc STATIQUE.
//  Audit buero (M3, @573ca2b0a1, rang 8) : `div.fsearch-bar > input` haut de
//  34 px à la souris (162 cas, 27 vues) ; le 44 px n'existait que sous 560 px.
//  La règle de base pose maintenant 44 px, et la barre resserre son padding
//  vertical pour garder sa hauteur. Re-mesure navigateur : chef-preuves.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { wert } from "./_kontrast.js";

describe("barre de recherche · cible de 44 px à toutes les largeurs", () => {
  it("le champ porte min-height:44px hors de toute media query", () => {
    expect(wert(css, ".fsearch-bar input", "min-height")).toBe("44px");
  });
  it("la barre resserre son padding vertical (4px 12px)", () => {
    expect(wert(css, ".fsearch-bar", "padding")).toBe("4px 12px");
  });
});
