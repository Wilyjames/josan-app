// ============================================================
//  11.08 · DÉFAUT n°67 — LA MITARBEITER-ANSICHT N'EN MONTRAIT QUE DIX-NEUF.
//
//  le propriétaire : « à mitarbeiteransicht on ne voit pas tout les mitarbeiter ».
//
//  La liste les contenait TOUS — `MaViewSwitch` reçoit
//  `data.stammdaten.mitarbeiter` sans le moindre filtre. Le défaut vivait
//  dans le CSS :
//
//      .side-grp-items          { max-height: 0;     overflow: hidden }
//      .side-grp.gopen …        { max-height: 720px }
//
//  720 px à ~38 px la ligne = 19 personnes. Et `overflow: hidden` ne les
//  cachait pas seulement : il les rendait INATTEIGNABLES, sans même un
//  défilement possible. Sur 71 Mitarbeiter, 52 n'existaient pas pour
//  l'Administrator.
//
//  La règle générale que ce banc tient : *un groupe de navigation dont la
//  longueur dépend des DONNÉES ne peut pas avoir une hauteur figée sans
//  défilement.* Les groupes de menu ordinaires ont un nombre d'entrées écrit
//  dans le code — eux peuvent. Celui-ci, non.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../styles.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** La règle qui gouverne le groupe ouvert « Mitarbeiter-Ansicht ». */
const mvsRegel = () => {
  const m = CSS.match(/\.side-grp\.gopen\.mvs-grp \.side-grp-items\{([^}]*)\}/);
  return m ? m[1] : null;
};

describe("n°67 · l'Administrator atteint CHAQUE Mitarbeiter", () => {
  it("① la liste n'est pas filtrée : elle reçoit tous les Stammdaten", () => {
    expect(APP).toMatch(/<MaViewSwitch list=\{data\.stammdaten\.mitarbeiter\}/);
  });

  it("② le groupe ouvert a sa propre règle — il ne subit plus les 720 px", () => {
    expect(mvsRegel(), "aucune règle propre au groupe Mitarbeiter").toBeTruthy();
  });

  it("③ …et cette règle DÉFILE au lieu de couper", () => {
    const r = mvsRegel() || "";
    expect(r, "sans défilement, ce qui dépasse est perdu").toMatch(/overflow-y:\s*auto/);
  });

  it("④ le défaut, reproduit : 720 px ne suffisent pas à 71 personnes", () => {
    // Une entrée de ce groupe : 8 px de padding en haut, 8 en bas, ~22 px
    // d'avatar — la CSS le pose elle-même juste au-dessus.
    expect(CSS).toMatch(/\.mvs-grp \.side-grp-items button\{padding-top:8px;padding-bottom:8px\}/);
    const proZeile = 38;
    expect(Math.floor(720 / proZeile), "19 visibles sur 71").toBeLessThan(71);
  });

  it("⑤ les groupes de nav ordinaires gardent leur comportement", () => {
    // Leur nombre d'entrées est écrit dans le code, pas dans les données :
    // eux peuvent vivre sans défilement, et l'exemption existait déjà.
    expect(CSS).toMatch(/\.side-grp:not\(\.mvs-grp\) \.side-grp-items\{max-height:none;overflow:visible\}/);
  });

  it("⑥ fermé, le groupe reste fermé — l'animation n'est pas cassée", () => {
    expect(CSS).toMatch(/\.side-grp-items\{max-height:0;overflow:hidden/);
  });
});
