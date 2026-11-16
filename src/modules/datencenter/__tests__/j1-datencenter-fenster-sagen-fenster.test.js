// ============================================================
//  14.11.2026 · TRAIN 41 · J1 (A11Y-TUTO) — LES DEUX FENÊTRES DU DATENCENTER
//  SE DISENT FENÊTRES, ET LEURS « × » ONT UN NOM.
//
//  Les cinq lignes de `DatencenterView.jsx` appartiennent à l'item J1, porté
//  par A11Y-TUTO ; le fichier est du couloir DATENCENTER, c'est donc nous qui
//  les écrivons (E54, tranché par M4). Ce banc les ÉPINGLE : un profil qui
//  navigue au clavier ou au lecteur d'écran doit trouver un rôle et un nom sur
//  la fenêtre du document et sur celle de sa modification, et un « × » qui dit
//  « Schließen » au lieu d'un signe muet.
//
//  L'INTERRUPTEUR est celui de J1, `ui:barrierefrei` : `dialogA11y` rend `{}`
//  quand il est éteint (voir src/lib/dialogFokus.js), donc ces lignes ne
//  changent rien tant qu'il l'est. Ce banc vérifie le CÂBLAGE, pas l'allumage.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dialogA11y } from "../../../lib/dialogFokus.js";

const vue = readFileSync(new URL("../components/DatencenterView.jsx", import.meta.url), "utf8");

describe("J1 · Datencenter : les fenêtres et leurs « × »", () => {
  it("la fenêtre du document porte rôle et nom", () => {
    expect(vue).toContain('<div className="modal gross" {...dialogA11y(ansicht.dok.name)}>');
  });

  it("la fenêtre « Dokument bearbeiten » porte rôle et nom", () => {
    expect(vue).toContain('<div className="modal" {...dialogA11y(tt("Dokument bearbeiten"))}>');
  });

  it("les deux « × » se nomment « Schließen »", () => {
    const x = vue.match(/<button className="m-x" aria-label=\{tt\("Schließen"\)\}/g) || [];
    expect(x).toHaveLength(2);
  });

  it("le nom vient de dialogFokus.js, pas d'attributs écrits à la main", () => {
    expect(vue).toContain('import { dialogA11y } from "../../../lib/dialogFokus.js"');
    expect(vue).not.toMatch(/className="modal[^"]*" role="dialog"/);
  });

  it("interrupteur ui:barrierefrei éteint : aucun attribut ajouté", () => {
    expect(dialogA11y("Irgendein Dokument")).toEqual({});
  });
});
