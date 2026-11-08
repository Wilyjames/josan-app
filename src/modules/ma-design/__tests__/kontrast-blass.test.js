// ============================================================
//  08.11.2026 · MA-DESIGN — C ehs4 (A 16:12Z) : « frei » / « Krank » (bande Woche de Heute .mx-day i, jour libre du Plan
//  .mx-pd-free) en --mx-blass = C.slate2 #9AA0A8 : 2,48:1 sur --grund en CLAIR. Il faut ≥ 4,5:1, clair ET sombre.
//  Le clair lit désormais --tx-muted de la palette (#5F656F) ; le sombre garde sa valeur.
//  Mesure train-ecrans-1 (390, kf.cjs) : clair 2,48 → 5,53 (Heute ×2, Plan) ; sombre 6,68 inchangé.
//  ① en clair, --mx-blass vaut --tx-muted et tient ≥ 4,5:1 sur --grund et sur la carte ;
//  ② les deux textes « frei » lisent bien --mx-blass ;
//  ③ en sombre, --mx-blass tient ≥ 4,5:1 sur le fond sombre de la carte.
//  Mutant tué : la ligne --mx-blass du bloc clair retirée → C.slate2 (2,48:1) → ① rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_TOKENS_CSS as ROH } from "../../../styles/ma-app-tokens.js";
import { jetonsAufgeloest } from "./jetonsAufloesen.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { C } from "../../../styles/tokens.js";

const T = jetonsAufgeloest(ROH);
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const bloecke = (css, kopf) => css.split(kopf + "{").slice(1).map((r) => r.slice(0, r.indexOf("}")));
const wert = (b, n) => { const m = new RegExp(`${n}:([^;\\n}]+)`).exec(b); return m ? m[1].trim() : null; };
const HELL = 'html:not([data-theme="dark"]) .maapp';

describe("contraste · « frei » et les textes pâles (--mx-blass)", () => {
  it("① clair : --mx-blass = --tx-muted, ≥ 4,5:1 sur --grund et sur la carte", () => {
    const roh = bloecke(ROH, HELL).find((b) => wert(b, "--tx-muted"));
    // A 08.11 : la même couleur que --tx-muted du bloc, en littéral — charte4b interdit qu un jeton de texte (--tx-*) serve
    // de valeur à un jeton qui peint aussi un fond (team-b1.css:75). Même rigueur : valeur identique exigée, et l alias interdit.
    expect(wert(roh, "--mx-blass").toUpperCase()).toBe(wert(roh, "--tx-muted").toUpperCase());
    expect(wert(roh, "--mx-blass")).not.toBe("var(--tx-muted)");
    const b = bloecke(T, HELL).find((x) => wert(x, "--tx-muted"));
    const auf = (v) => (/^var\(--[\w-]+\)$/.test(v) ? wert(b, v.slice(4, -1)) : v);
    const blass = auf(wert(b, "--mx-blass")), grund = wert(b, "--grund");
    expect(blass).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(kontrast(blass, grund)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(blass, C.card)).toBeGreaterThanOrEqual(4.5);
  });
  it("② les deux « frei » lisent --mx-blass", () => {
    expect(MA_APP_CSS).toContain(".maapp .mx-day.off i{color:var(--mx-blass)}");
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-pd-free\{[^}]*color:var\(--mx-blass\)/);
  });
  it("③ sombre : la valeur de base (aucun bloc sombre ne la change) ≥ 4,5:1 sur la carte sombre (#151B24, styles.js)", () => {
    expect(bloecke(ROH, '[data-theme="dark"] .maapp').some((x) => wert(x, "--mx-blass"))).toBe(false);
    expect(wert(T, "--mx-blass")).toBe(C.slate2);
    expect(kontrast(C.slate2, "#151B24")).toBeGreaterThanOrEqual(4.5);
  });
});
