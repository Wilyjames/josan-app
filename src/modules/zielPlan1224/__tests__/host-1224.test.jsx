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
import { mitInverseEcht } from "../../v2/ansicht/inverse/InverseEcht.jsx";

afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };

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
