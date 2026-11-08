// FIX-TANK · point 4 (R3, « Nachrichten zum Tank » à 320).
// ① Titres de section sous 360 px : au mot, jamais au milieu (« Übergabe am Einsatzort bes|tätigen » à 320, bestätig|en à 340,
//   par overflow-wrap:anywhere sur .mx-sec-h.mx-wrap h3 — la règle que b3-5 bannit ailleurs).
// ② Pied de tkDet : « Nachrichten zum Tankbeleg » (204 px de texte dans 173 à 390, débordait de 320 à 480) : sous 1024 px les deux
//   boutons s'empilent, pleine largeur ; « Chat Kraftstoff » (Konto, R5) garde sa ligne et ses deux colonnes.
// Mesures navigateur du 08.11 (palette, hôtes coupés) : coupure « Übergabe am Einsatzort | bestätigen (1) » ; pied sans débordement
// à 320, 390, 480 ; pieds atteignables à 320×568, 568×320, 667×375, 844×390.
// Mutants : anywhere remis → ROUGE ; pied de tkDet sans empilement → ROUGE ; empilement étendu au pied de Konto → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const CSS = readFileSync(fileURLToPath(new URL("../ma-b3.css", import.meta.url)), "utf8");
const regel = (q, sel) => { const i = q.indexOf(sel + "{"); return i < 0 ? "" : q.slice(i, q.indexOf("}", i) + 1); };
const titelAmWort = (q) => { const r = regel(q, ".maapp .mx-sec-h.mx-wrap h3"); return /overflow-wrap:break-word/.test(r) && /hyphens:manual/.test(r) && !/anywhere/.test(r); };
const fussGestapelt = (q) => /@media \(max-width:1023px\)\{\.maapp \.mx-sh-f:has\(>\.mx-btn\[data-a="tkBeleg"\]\)\{display:flex;flex-direction:column-reverse\}\.maapp \.mx-sh-f:has\(>\.mx-btn\[data-a="tkBeleg"\]\)>\.mx-btn\{width:100%;flex:none\}\}/.test(q)
  && /\.maapp \.mx-sh-f:has\(>\.mx-btn\[data-a="chatOpen"\]\)\{display:grid;grid-template-columns:1fr 1fr\}/.test(q)
  && !/:has\(>\.mx-btn\[data-a="chatOpen"\]\)\{display:flex;flex-direction:column/.test(q);

describe("FIX-TANK · R3 et pied de tkDet", () => {
  it("① titre de section : au mot (break-word, hyphens:manual), jamais anywhere", () => { expect(titelAmWort(CSS)).toBe(true); });
  it("② pied de tkDet empilé sous 1024 px ; Konto (Chat Kraftstoff) garde ses deux colonnes", () => { expect(fussGestapelt(CSS)).toBe(true); });
  it("Mutant : overflow-wrap:anywhere remis → ROUGE", () => {
    const mut = CSS.replace("min-width:0;overflow-wrap:break-word;hyphens:manual}", "min-width:0;overflow-wrap:anywhere}");
    expect(mut).not.toBe(CSS); expect(titelAmWort(mut)).toBe(false);
  });
  it("Mutant : pied de tkDet sans empilement → ROUGE", () => {
    const mut = CSS.replace('.maapp .mx-sh-f:has(>.mx-btn[data-a="tkBeleg"]){display:flex;flex-direction:column-reverse}', "");
    expect(mut).not.toBe(CSS); expect(fussGestapelt(mut)).toBe(false);
  });
  it("Mutant : l'empilement étendu au pied de Konto (« Chat Kraftstoff ») → ROUGE", () => {
    const mut = CSS.replace('[data-a="tkBeleg"]){display:flex;flex-direction:column-reverse}', '[data-a="tkBeleg"]){display:flex;flex-direction:column-reverse}.maapp .mx-sh-f:has(>.mx-btn[data-a="chatOpen"]){display:flex;flex-direction:column-reverse}');
    expect(mut).not.toBe(CSS); expect(fussGestapelt(mut)).toBe(false);
  });
});
