// ============================================================
//  08.11.2026 · MA-DESIGN (A 10:25Z, TRANCHÉ, pour B1) — avatars d'Abteilung de Team et colonne du bureau.
//  ① --mx-team-abt-{kr,qu,ei,ma,ve}-{bg,fg} en clair (les valeurs d'A) ET en sombre ; chaque paire ≥ 4,5:1
//     (mutant tué : la lettre sombre laissée à la couleur du clair → 2,x:1) ;
//  ② bureau : la colonne liste de Team fait 421 px CSS (450 de l'image à l'échelle 1285/1374), l'en-tête aussi —
//     par le jeton --mx-team-liste-b (C 11:06Z : plus de 421 brut) ; ③ --mx-ic-m = 18 px, clair = sombre (A 11:12Z).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_TOKENS_CSS as ROH } from "../../../styles/ma-app-tokens.js";
import { jetonsAufgeloest } from "./jetonsAufloesen.js";
// La coque lit par var() les valeurs déjà déclarées une fois (digue wortlaut-444) : on les juge en valeurs.
const MA_APP_TOKENS_CSS = jetonsAufgeloest(ROH);

const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export function abtJetons(tokCss) {
  const i = tokCss.indexOf('[data-theme="dark"] .maapp{');
  const lies = (teil) => Object.fromEntries([...teil.matchAll(/--mx-team-abt-([a-z]{2})-(bg|fg):(#[0-9A-Fa-f]{6})/g)].map((m) => [`${m[1]}-${m[2]}`, m[3].toUpperCase()]));
  return { hell: lies(tokCss.slice(0, i)), nacht: lies(tokCss.slice(i)) };
}
const HELL = { kr: ["#FAE7E0", "#B73C10"], qu: ["#EFE2F3", "#4D1E66"], ei: ["#E2ECF8", "#205B9F"], ma: ["#ECEAEB", "#765D56"], ve: ["#F1E6EC", "#811B42"] };

describe("Team · avatars d'Abteilung et colonne du bureau (A 10:25Z)", () => {
  it("① clair = les valeurs d'A ; sombre teinté ; chaque paire ≥ 4,5:1", () => {
    const { hell, nacht } = abtJetons(MA_APP_TOKENS_CSS);
    for (const [k, [bg, fg]] of Object.entries(HELL)) {
      expect([hell[`${k}-bg`], hell[`${k}-fg`]]).toEqual([bg, fg]);
      expect(kontrast(hell[`${k}-bg`], hell[`${k}-fg`])).toBeGreaterThanOrEqual(4.5);
      expect(nacht[`${k}-bg`]).toBeTruthy();
      expect(nacht[`${k}-bg`]).not.toBe(bg);
      expect(kontrast(nacht[`${k}-bg`], nacht[`${k}-fg`])).toBeGreaterThanOrEqual(4.5);
    }
    // mutant : la lettre du clair sur le fond de nuit
    expect(kontrast(nacht["kr-bg"], HELL.kr[1])).toBeLessThan(4.5);
  });
  // FIX-TEAM 09.11 · ORDRE DE LE PROPRIÉTAIRE (A 00:31Z, point 6, « liste plus large ») : 421 devient le PLANCHER de la colonne
  it("② bureau : colonne et en-tête Team au même jeton, 421 px au moins, plus large sur grand écran", () => {
    expect(css).toContain(".maapp .mx-tdk{grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr)}");
    expect(css).toContain('.maapp .mx-top[data-tab="chat"]{max-width:var(--mx-team-liste-b);');
    expect(MA_APP_TOKENS_CSS).toMatch(/--mx-team-liste-b:clamp\(421px,34vw,500px\);/);
    expect(css).not.toMatch(/421px/);   // C 11:06Z : plus de 421 brut dans la coque
    expect(css).not.toMatch(/mx-tdk\{grid-template-columns:450px/);
  });
  it("③ --mx-ic-m : 18 px, une seule définition (clair = sombre)", () => {
    expect(MA_APP_TOKENS_CSS.match(/--mx-ic-m:/g)).toHaveLength(1);
    expect(MA_APP_TOKENS_CSS).toMatch(/--mx-ic-m:18px;/);
  });
});
