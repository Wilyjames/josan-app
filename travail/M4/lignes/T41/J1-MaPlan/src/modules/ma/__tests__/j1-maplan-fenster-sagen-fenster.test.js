// ============================================================
//  14.11.2026 · TRAIN 41 · J1 (A11Y-TUTO) — LES DEUX FENÊTRES DE MaPlan SE
//  DISENT FENÊTRES, ET LEURS « × » ONT UN NOM.
//
//  Les cinq lignes de `MaPlan.jsx` appartiennent à l'item J1, porté par
//  A11Y-TUTO ; le fichier est la zone C-MA-b, donc M1.a2-ma les pose. Ce banc
//  les ÉPINGLE : un salarié qui navigue au clavier ou au lecteur d'écran doit
//  trouver un rôle et un nom sur la fenêtre « Leistungsnachweis hochladen » et
//  sur celle de « Problem melden », et un « × » qui dit « Schließen » au lieu
//  d'un signe muet.
//
//  POURQUOI UN BANC À PART, et pas une ligne de plus dans t31-app-dialoge :
//  ce banc-là ne lit QUE App.jsx, et il écarte MaPlan en toutes lettres
//  (« hors lot, le wagon MaPlan du 37 réécrit ce bloc ; à refaire après sa
//  pose »). C'est cette pose. Le banc du Datencenter (J1 aussi) a la même
//  forme : un fichier, ses fenêtres, ses « × ».
//
//  L'INTERRUPTEUR est celui de J1, `ui:barrierefrei` : `dialogA11y` rend `{}`
//  quand il est éteint (src/lib/dialogFokus.js), donc ces lignes ne changent
//  RIEN tant qu'il l'est. Ce banc vérifie le CÂBLAGE, pas l'allumage.
//
//  Source : m3/t31-39-1113 @07c4e581ac — 5 lignes remplacées, 789 = 789.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dialogA11y } from "../../../lib/dialogFokus.js";

const vue = readFileSync(new URL("../MaPlan.jsx", import.meta.url), "utf8");

describe("J1 · MaPlan : les fenêtres et leurs « × »", () => {
  it("la fenêtre « Leistungsnachweis hochladen » porte rôle et nom", () => {
    expect(vue).toContain('<div className="modal" {...dialogA11y(tt("Leistungsnachweis hochladen"))}>');
  });

  it("la fenêtre « Problem melden » porte rôle et nom", () => {
    expect(vue).toContain('<div className="modal" {...dialogA11y(tt("Problem melden"))}>');
  });

  it("les deux « × » se nomment « Schließen », et il n'en reste aucun de muet", () => {
    const mit = vue.match(/<button className="m-x" aria-label=\{tt\("Schließen"\)\}/g) || [];
    expect(mit).toHaveLength(2);
    const ohne = vue.match(/<button className="m-x"(?! aria-label)/g) || [];
    expect(ohne, "un « × » sans nom").toHaveLength(0);
  });

  it("le nom vient de dialogFokus.js, pas d'attributs écrits à la main", () => {
    expect(vue).toContain('import { dialogA11y } from "../../lib/dialogFokus.js"');
    expect(vue).not.toMatch(/className="modal[^"]*" role="dialog"/);
  });

  it("interrupteur ui:barrierefrei éteint : aucun attribut ajouté", () => {
    expect(dialogA11y("Leistungsnachweis hochladen")).toEqual({});
  });

  it("le fichier garde son nombre de lignes (remplacement seul)", () => {
    expect(vue.split("\n").length).toBe(790);
  });
});
