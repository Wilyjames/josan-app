//  C2 I150p (compte 2, 19.12.2026) — prod 21309d3a82 : les 4 clés planspiel allumées (fix:planspiel_null_1218,
//  fix:planspiel_laufend_null_1219, fix:planspiel_probe_fest_1219, fix:planspiel_keine_fakezahlen_1219) ne changent que des
//  intérieurs du Planspiel. Ce banc vérifie la porte : un Mitarbeiter ne reçoit JAMAIS le Planspiel (ni onglet, ni scène),
//  clés AN ou AUS ; un profil du bureau le reçoit (contre-épreuve : le banc voit bien l'onglet quand il existe).
//  Aucun parcours de src/, aucun fichier de paie lu par le banc (à lancer sous paie-garde.wache.mjs).
import "./_ohnePaie.js";   // EN PREMIER : la paie du graphe d'import est remplacée par des attrappes (jamais ouverte), comme I150k
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { mitPlanspiel } from "../../modules/planspiel1215/host/PlanspielTor.jsx";
import { PLANSPIEL_PROFILE } from "../../modules/planspiel1215/host/schalter.js";

const VIER = ["fix:planspiel_null_1218", "fix:planspiel_laufend_null_1219", "fix:planspiel_probe_fest_1219", "fix:planspiel_keine_fakezahlen_1219"];
const Inner = () => h("div", { "data-inner": "mein-zwilling" }, "Mein Zwilling (Inhalt)");
const bild = (drole, an) => {
  schalterLeserSetzen(() => Object.fromEntries(VIER.map((k) => [k, an ? "an" : "aus"])));
  const C = mitPlanspiel(Inner, { an: () => true, akteur: () => (drole ? { drole } : null), pultAn: () => false });
  return r(h(C, {}));
};
afterEach(() => schalterLeserSetzen(null));

describe("prod 21309d3a82 — 4 clés planspiel : pas de Planspiel pour le Mitarbeiter", () => {
  it("la liste des profils Planspiel ne contient pas « mitarbeiter »", () => { expect(PLANSPIEL_PROFILE).not.toContain("mitarbeiter"); });
  for (const an of [true, false]) {
    it(`Mitarbeiter, 4 clés ${an ? "AN" : "AUS"} : seulement Mein Zwilling, aucun onglet ni scène Planspiel`, () => {
      const html = bild("mitarbeiter", an);
      expect(html).toContain('data-inner="mein-zwilling"');
      expect(html).not.toMatch(/planspiel-reiter|data-ps-tor|ps1215/);
      expect(html).not.toContain("Planspiel");
    });
    it(`compte sans profil lu, 4 clés ${an ? "AN" : "AUS"} : pas de Planspiel non plus`, () => {
      expect(bild(null, an)).not.toMatch(/planspiel-reiter|data-ps-tor/);
    });
    it(`contre-épreuve — chefin, 4 clés ${an ? "AN" : "AUS"} : l'onglet Planspiel est là (le banc le verrait)`, () => {
      const html = bild("chefin", an);
      expect(html).toMatch(/data-geste="planspiel-reiter-planspiel"/);
      expect(html).toContain('data-inner="mein-zwilling"');
    });
  }
});
