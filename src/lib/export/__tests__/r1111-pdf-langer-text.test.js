// Revue 11.11 (A.l-pdf) · FAUTE : un `absatz` / `text` plus haut qu'une page
// était posé d'un bloc : il descendait sur le pied de page puis SOUS le bord de
// la feuille. Des lignes perdues, sans erreur.
import { describe, it, expect } from "vitest";
import { neuesDokument, absatzBlock, textBlock } from "../dokument.js";
import { seiten } from "./_pdfLesen.js";

const WORTE = Array.from({ length: 3000 }, (_, i) => `Wort${i}`);

describe("PDF · un texte plus haut qu'une page est réparti sur les pages", () => {
  for (const [nom, block] of [["absatz", absatzBlock(WORTE.join(" "))], ["text", textBlock(WORTE.join(" "))], ["hinweis", textBlock(WORTE.join(" "), "hinweis")]])
    it(`${nom} : chaque mot sort, aucun sous le pied de page`, async () => {
      const s = await seiten(neuesDokument({ titel: "T", bloecke: [block, absatzBlock("ENDE-MARKE")] }));
      expect(s.length).toBeGreaterThanOrEqual(2);
      const gesehen = new Set();
      for (const p of s) for (const i of p.items) {
        const inhalt = /Wort\d|ENDE-MARKE/.test(i.s);
        if (inhalt) expect(i.y, `« ${i.s.slice(0, 20)} » dans le pied`).toBeGreaterThan(46);
        if (inhalt) expect(i.y).toBeLessThan(p.H - 58);
        for (const w of i.s.split(/\s+/)) gesehen.add(w);
      }
      for (const w of WORTE) expect(gesehen.has(w), w).toBe(true);
      expect(gesehen.has("ENDE-MARKE")).toBe(true);
    });

  it("un bloc qui tient sur une page passe ENTIER à la suivante (règle d'avant, gardée)", async () => {
    const s = await seiten(neuesDokument({ titel: "T", bloecke: [
      absatzBlock(WORTE.slice(0, 800).join(" ")), absatzBlock(Array.from({ length: 400 }, (_, i) => `Zwei${i}`).join(" ")) ] }));
    expect(s.length).toBe(2);
    expect(s[0].items.some((i) => /Zwei\d/.test(i.s))).toBe(false);
  });
});
