// ZWILLING-SMART-4 · 24.12 — le raccord sous « Ziel suchen » : clé éteinte, rien ; allumée, la carte ; « übernehmen » seulement avec le droit d'écrire le plan.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../lib/akteurKarte.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { ZielPlanHost } from "../ZielPlanHost.jsx";
import { DreiPlaene } from "../DreiPlaene1224.jsx";
import { DREI_PLAENE_SCHALTER } from "../dreiPlaene.js";
import { InverseEcht, mitInverseEcht } from "../../v2/ansicht/inverse/InverseEcht.jsx"; import { ZielOben } from "../../v2/ansicht/inverse/zielOben1225.js";

afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };

describe("« Ziel suchen » : la page tient la place des variantes", () => {
  const seite = (o) => r(h(InverseEcht, { stand: STAND, heute: W.von, rolle: "chefin", ...o }));
  it("clé éteinte : les variantes d'hier ; allumée : plus de variantes à lire ni de Störung sans effet, la nuit la plus tendue reste", () => {
    schalterLeserSetzen(() => ({ "concept:v2_inverse_reel_1219": "an" })); const alt = seite(); expect(alt).toContain("data-varianten"); expect(alt).toContain("Ziel suchen · echter Plan · nur lesen");
    schalterLeserSetzen(() => ({ "concept:v2_inverse_reel_1219": "an", [DREI_PLAENE_SCHALTER]: "an" })); const neu = seite(); expect(neu).not.toContain("data-varianten"); expect(neu).not.toContain("data-vorschlag"); expect(neu).toContain("Welche Nacht ist diese Woche am engsten?");
  });
  it("la liste de ce qui manque, seulement là où elle est demandée ; l'onglet calme ne montre pas la page deux fois", () => {
    schalterLeserSetzen(() => ({ "concept:v2_inverse_reel_1219": "an", [DREI_PLAENE_SCHALTER]: "an" })); expect(r(h(ZielPlanHost, { stand: STAND, heute: W.von }))).not.toContain("data-offene-ziele"); expect(r(h(ZielPlanHost, { stand: STAND, heute: W.von, offene: true }))).toContain("data-offene-ziele");
    const el = h("div", null, "x"); expect(r(mitInverseEcht(el))).toContain('data-anker="v2.ziel.drei_plaene"'); expect(r(h(ZielOben.Provider, { value: true }, mitInverseEcht(el)))).not.toContain('data-anker="v2.ziel.drei_plaene"');
  });
});
describe("le raccord", () => {
  it("clé éteinte : le raccord et la carte ne rendent rien ; l'hôte « Ziel suchen » éteint reste l'élément lui-même", () => {
    expect(r(h(ZielPlanHost, { stand: STAND, heute: W.von }))).toBe("");
    expect(r(h(DreiPlaene, { stand: STAND, heute: W.von }))).toBe("");
    const el = h("div", null, "x");
    expect(mitInverseEcht(el)).toBe(el);
  });
  it("clé du dossier : sur le serveur la carte s'affiche sans l'attendre ; sans `mitDossier`, il n'est pas demandé", () => {
    schalterLeserSetzen(() => ({ [DREI_PLAENE_SCHALTER]: "an", "zwilling:dossier_1225": "an" })); akteurLeserSetzen(() => ({ drole: "chefin", name: "Testleitung" }));
    for (const mitDossier of [true, false]) expect(r(h(ZielPlanHost, { stand: STAND, heute: W.von, mitDossier }))).toContain('data-anker="v2.ziel.drei_plaene"');
  });
  it("clé allumée : la carte s'affiche tout de suite, le calcul vient après (rien ne fige le premier rendu)", () => {
    schalterLeserSetzen(() => ({ [DREI_PLAENE_SCHALTER]: "an" })); akteurLeserSetzen(() => ({ drole: "chefin", name: "Testleitung" }));
    const html = r(h(ZielPlanHost, { stand: STAND, heute: W.von }));
    expect(html).toContain('data-anker="v2.ziel.drei_plaene"');
    expect(html).toContain("Der Zwilling rechnet drei Pläne …");
    expect(html).not.toMatch(/Testperson|€/);
  });
});
