// 25.12.2026 — Ordre du Chef « tout remettre comme avant » : au téléphone, l'alerte « Tankbelege FEHLEN » et « Neu von Mitarbeitern »
// restent en haut de chaque onglet de Kraftstoff. Aucune règle de la feuille ne les envoie plus sous le contenu.
import { describe, it, expect } from "vitest";
import { LANGE_TEXTE_1223_CSS } from "../../styles/langeTexte1223.js";
describe("Kraftstoff, téléphone : l'alerte reste en haut", () => {
  it("aucune règle ne change l'ordre de .warn-gross ou de .kme", () => {
    const ohne = LANGE_TEXTE_1223_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    const regeln = [...ohne.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, wer, was]) => /\.(warn-gross|kme)\b/.test(wer) && /(^|;)\s*order\s*:/.test(was));
    expect(regeln.map((r) => r[1].trim())).toEqual([]);
  });
  it("les cadres des réglages restent", () => { expect(LANGE_TEXTE_1223_CSS).toContain(".shell .content .kf-einst{"); });
});
