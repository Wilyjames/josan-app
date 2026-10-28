// ============================================================
//  R35 · Cockpit « HEUTE IM EINSATZ » (Inhaber, Prod 3.4) — l'heure s'écrivait
//  de trois façons côte à côte (« AB 09H00 », « 06:00-18:00 », « 07:00 - 17:45 »).
//  L'AFFICHAGE s'unifie (« 07:00 – 17:45 », « ab 09:00 ») ; la valeur saisie ne
//  bouge pas. Les colonnes, elles, se mesurent au navigateur :
//  scripts/r35/cockpit-heute/bank.mjs (390 / 768 / 1280 px, clair et sombre).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { uhrzeitAnzeige } from "../../lib/uhrzeitAnzeige.js";

describe("R35 · Cockpit — une seule graphie de l'heure", () => {
  it("les trois graphies du screenshot", () => {
    expect(uhrzeitAnzeige("AB 09H00")).toBe("ab 09:00");
    expect(uhrzeitAnzeige("06:00-18:00")).toBe("06:00 – 18:00");
    expect(uhrzeitAnzeige("07:00 - 17:45")).toBe("07:00 – 17:45");
  });
  it("les variantes tapées à la main", () => {
    expect(uhrzeitAnzeige("ab 9h")).toBe("ab 09:00");
    expect(uhrzeitAnzeige("7.30–16.00")).toBe("07:30 – 16:00");
    expect(uhrzeitAnzeige("22:00 – 06:00")).toBe("22:00 – 06:00");
  });
  it("ce qui n'est pas une heure reste tel quel ; le vide reste vide", () => {
    expect(uhrzeitAnzeige("nach Absprache")).toBe("nach Absprache");
    expect(uhrzeitAnzeige("")).toBe("");
    expect(uhrzeitAnzeige(null)).toBe("");
  });
  it("la ligne du Cockpit passe par elle, le texte saisi reste au survol, les colonnes ont leur grille", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain('className="drow heute-zeile"');
    expect(app).toContain('{uhrzeitAnzeige(e.uhrzeit)||"—"}');
    expect(app).toContain('<span className="b w150" title={e.name}>');
    expect(app).toContain('<span className="heute-marken">');
    const css = readFileSync(new URL("../../styles.js", import.meta.url), "utf8");
    expect(css).toMatch(/\.drow\.heute-zeile\{display:grid;/);
    // Retour coordination 7510e72b4 : UN groupe de marques a droite, sans trou ; Baustelle et marques
    // sous le nom (deux lignes des 380 px de carte) ; marge sous 1020 px pour le bouton de l'assistant.
    expect(app).toContain('<span className="heute-z2"><span className="grow fns" title={e.baustelle}>');
    expect(css).toMatch(/\.heute-marken\{display:flex;align-items:center;gap:6px;/);
    expect(css).toContain('grid-template-areas:"zeit name fn ." ". z2 z2 z2"');
    expect(css).toMatch(/@media\(max-width:1020px\)\{\.drow\.heute-zeile\{padding-right:/);
  });
});
