// ============================================================
//  08.11.2026 · MA-DESIGN (A 14:22Z, css2 46qc) — les pastilles or de la barre du bas (.mx-bdg.g) en CLAIR :
//  chiffre en --mx-auf-nacht (blanc de la carte) sur --mx-gold-tief. #8F7434 ne faisait que 4,45:1 ; #8A6F31 : 4,77:1.
//  Lu des jetons (ma-app-tokens.js, bloc html:not([data-theme="dark"]) .maapp) et de la règle (ma-app.js).
//  Mutant tué : L108 remise à #8F7434 → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_TOKENS_CSS as ROH } from "../../../styles/ma-app-tokens.js";
import { jetonsAufgeloest } from "./jetonsAufloesen.js";
// La coque lit par var() les valeurs déjà déclarées une fois (digue wortlaut-444) : on les juge en valeurs.
const MA_APP_TOKENS_CSS = jetonsAufgeloest(ROH);
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { C } from "../../../styles/tokens.js";

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// Tous les blocs de ce sélecteur (la coque en a plusieurs) : on lit celui qui définit la variable.
const bloecke = (css, kopf) => css.split(kopf + "{").slice(1).map((r) => r.slice(0, r.indexOf("}")));
const wert = (b, n) => { const m = new RegExp(`${n}:([^;\\n}]+)`).exec(b); return m ? m[1].trim() : null; };

describe("Contraste en clair : les pastilles or de la barre", () => {
  it(".mx-bdg écrit en --mx-auf-nacht, .mx-bdg.g pose --mx-gold-tief", () => {
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-bdg\{[^}]*color:var\(--mx-auf-nacht\)/);
    expect(MA_APP_CSS).toContain(".maapp .mx-bdg.g{background:var(--mx-gold-tief)}");
    expect(wert(MA_APP_TOKENS_CSS, "--mx-auf-nacht")).toBe(C.card);
  });
  it("blanc sur l'or tief du clair ≥ 4,5:1", () => {
    const hell = bloecke(MA_APP_TOKENS_CSS, 'html:not([data-theme="dark"]) .maapp').filter((b) => wert(b, "--mx-gold-tief"));
    expect(hell).toHaveLength(1);
    const gold = wert(hell[0], "--mx-gold-tief");
    expect(gold).toMatch(/^#[0-9A-F]{6}$/i);
    expect(kontrast("#FFFFFF", C.card)).toBe(1);
    expect(kontrast(C.card, gold)).toBeGreaterThanOrEqual(4.5);
  });
});
