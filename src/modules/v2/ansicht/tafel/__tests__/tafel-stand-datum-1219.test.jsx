// C2-RECETTE-N-TETE (I119) — la Tafel « Kennzahlen · Zähler und Nenner » affichait « Stand: 2026-12-19 » (AAAA-MM-JJ) dans
// l'interface allemande (maquette : TT.MM.JJJJ). Seule une date AAAA-MM-JJ est convertie à l'écran ; le modèle (tafelBild,
// planVersion de umfangVergleich) garde la valeur lue. Toute autre valeur passe à l'identique.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { tafelBild } from "../tafelWelt.js";
import { TafelAnsicht } from "../V2Tafel.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

const zeile = (stand) => {
  const html = r(h(TafelAnsicht, { bild: tafelBild({ verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, stand, quellen: {} }) }));
  const m = html.match(/<p class="v2e-leise" data-v2t-stand="">(.*?)<\/p>/);
  return m ? m[1].replace(/<!-- -->/g, "") : null;
};

describe("Tafel · Stand im deutschen Format", () => {
  it("AAAA-MM-JJ → TT.MM.JJJJ à l'écran", () => {
    expect(zeile("2026-12-19")).toMatch(/^Stand: 19\.12\.2026 · /);
  });
  it("toute autre valeur passe à l'identique", () => {
    expect(zeile(KOPIE_STAND)).toMatch(new RegExp(`^Stand: ${KOPIE_STAND.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} · `));
    expect(zeile(null)).toMatch(/^Stand: nicht gelesen · /);
  });
  it("le modèle garde la valeur lue (planVersion inchangée)", () => {
    expect(tafelBild({ verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, stand: "2026-12-19", quellen: {} }).stand).toBe("2026-12-19");
  });
});
