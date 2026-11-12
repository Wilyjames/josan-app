// ============================================================
//  Clause 311 (mesure de le propriétaire sur son téléphone, production, 01.10.2026) —
//  « Team des Tages » débordait à gauche, mots coupés, colonne Buchstabe hors
//  champ : la règle générale `.tbl-wrap table{min-width:max-content}` sous
//  760 px, dans une modale de 375 px. Sous 760 px, les trois tableaux du
//  Nachweis deviennent des cartes ; chaque cellule porte son intitulé.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const panel = fs.readFileSync(new URL("../components/NachweisPanel.jsx", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");

/** Le corps d'un tableau, de son ancre à sa fermeture. */
const tableau = (anker) => {
  const i = panel.indexOf(`data-anker="${anker}"`);
  return panel.slice(i, panel.indexOf("</table>", i));
};
/** Les <td> du corps : la première est la tête de carte, les autres disent leur intitulé. */
const tds = (bloc) => (bloc.split("<tbody>")[1] || "").match(/<td\b[^>]*>/g) || [];

describe("clause 311 — le Nachweis au téléphone : des cartes, pas de défilement horizontal", () => {
  for (const anker of ["nw-team-tbl", "nw-material-tbl", "nw-vorschau-tbl"]) {
    it(`${anker} : son enveloppe est marquée nw-karten, chaque cellule après la tête porte data-label`, () => {
      const i = panel.indexOf(`data-anker="${anker}"`);
      const avant = panel.slice(panel.lastIndexOf("<div", i), i);
      expect(avant).toMatch(/className="tbl-wrap[^"]*\bnw-karten\b/);
      const zellen = tds(tableau(anker));
      expect(zellen.length).toBeGreaterThan(1);
      const ohne = zellen.slice(1).filter((t) => !/data-label=/.test(t) && !/nw-weg-zelle/.test(t));
      expect(ohne, "cellule sans intitulé").toEqual([]);
    });
  }

  it("le bloc CSS sous 760 px annule la largeur imposée, la hauteur bornée et les rayures", () => {
    const i = css.indexOf("REDESIGN-311 · NACHWEIS, TROIS TABLEAUX EN CARTES");
    expect(i).toBeGreaterThan(-1);
    const bloc = css.slice(i, css.indexOf("fin REDESIGN-311 · NACHWEIS CARTES", i));
    expect(bloc).toContain("@media(max-width:760px)");
    expect(bloc).toMatch(/\.nw-karten table\.tbl\{min-width:0/);
    expect(bloc).toMatch(/\.tbl-wrap\.nw-karten\{overflow:visible;max-height:none\}/);
    expect(bloc).toMatch(/content:attr\(data-label\)/);
    expect(bloc).toMatch(/tr:nth-child\(n\) td\{background:transparent\}/);
  });
});
