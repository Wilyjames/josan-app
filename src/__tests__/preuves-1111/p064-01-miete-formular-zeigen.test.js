// P064-01 — « ✎ Bearbeiten » sur une location : le formulaire s'ouvrait hors de l'écran (1366 × 768), rien ne bougeait
// (banc navigateur p064-gf-material-browser.rouge.test.js:48-58, m2/v13-1111 @37d290180e).
// Correction derrière l'interrupteur `material:miete_formular_zeigen` (AUS ; fiche docs/schalter/material-miete-formular-zeigen.md).
// Ce banc, SANS navigateur, juge la règle (src/modules/material/mieteFormularZeigen.js) et son câblage dans MaterialMiete.jsx.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { mieteFormularZeigen, MIETE_FORMULAR_ZEIGEN_SCHALTER } from "../../modules/material/mieteFormularZeigen.js";

const element = (top) => ({ getBoundingClientRect: () => ({ top }), scrollIntoView: vi.fn() });
const QUELLE = readFileSync(new URL("../../modules/material/components/MaterialMiete.jsx", import.meta.url), "utf8");

describe("P064-01 · le formulaire de location ouvert se montre à l'écran", () => {
  it("le nom de l'interrupteur est celui de la fiche", () => {
    expect(MIETE_FORMULAR_ZEIGEN_SCHALTER).toBe("material:miete_formular_zeigen");
  });
  it("EIN : formulaire au-dessus de la fenêtre (top −1200) → défilement, haut du bloc en haut", () => {
    const el = element(-1200);
    expect(mieteFormularZeigen(el, { an: true, hoehe: 768 })).toBe(true);
    expect(el.scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  });
  it("EIN : formulaire sous la fenêtre (top 900 pour 768) → défilement aussi", () => {
    const el = element(900);
    expect(mieteFormularZeigen(el, { an: true, hoehe: 768 })).toBe(true);
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1);
  });
  it("EIN : déjà visible (top 120) → rien ne bouge", () => {
    const el = element(120);
    expect(mieteFormularZeigen(el, { an: true, hoehe: 768 })).toBe(false);
    expect(el.scrollIntoView).not.toHaveBeenCalled();
  });
  it("AUS : rien ne bouge, même hors écran (comportement d'avant)", () => {
    const el = element(-1200);
    expect(mieteFormularZeigen(el, { an: false, hoehe: 768 })).toBe(false);
    expect(el.scrollIntoView).not.toHaveBeenCalled();
  });
  it("câblage : la section du formulaire porte la référence, l'effet suit l'ouverture et la location éditée", () => {
    expect(QUELLE).toMatch(/<section ref=\{formularRef\} className="sec mat-miete-form" data-anker="material-miete-formular">/);
    expect(QUELLE).toMatch(/useEffect\(\(\) => \{ if \(formularSchluessel\) mieteFormularZeigen\(formularRef\.current\); \}, \[formularSchluessel\]\)/);
  });
});
