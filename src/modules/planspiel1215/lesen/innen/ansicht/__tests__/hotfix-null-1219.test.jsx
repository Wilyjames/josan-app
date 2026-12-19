// ============================================================
//  PLANSPIEL-3 · HOTFIX 1219 (COORD 09:19) — deux rouges visibles une fois les intérieurs allumés :
//   ① tuile de Quartier : source non lue (« Daten fehlen ») → « nicht gelesen », jamais « 0 Objekte » (clé fix:planspiel_null_1218 ;
//      AUS = « 0 Objekte » comme avant, à l'octet) ;
//   ② liste des gestes : deux gestes du code au même titre et au même écran ne font qu'une ligne (doublon Fahrgemeinschaft).
//  DONNÉES INVENTÉES, aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import QuartiereAnsicht from "../QuartiereAnsicht.jsx";
import { lesenQuartiere } from "../../../quartiere.js";
import { gestenBauen } from "../../_innen.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { MITARBEITER, BAUSTELLEN } from "./_quartiere-demo.js";

afterEach(() => schalterLeserSetzen(null));
const ohneLauf = () => lesenQuartiere({ mitarbeiter: MITARBEITER, baustellen: BAUSTELLEN }, { profil: "chefin", heute: "2026-12-14", rechte: ["plan", "fzliste", "unterkunft", "material", "dokumente"] });
const html = (q) => renderToStaticMarkup(h(QuartiereAnsicht, { quartiere: q, onAuswahl: () => {} }));

describe("① Quartiere : « nicht gelesen » au lieu de « 0 Objekte »", () => {
  it("AUS : la tuile écrit ce qu'elle écrivait (0 Objekte)", () => {
    const s = html(ohneLauf());
    expect(s).toContain("Daten fehlen");
    expect(s).toContain("0 Objekte");
  });
  it("AN : plus aucun « 0 Objekte » à côté de « Daten fehlen »", () => {
    const aus = html(ohneLauf());
    schalterLeserSetzen(() => ({ "fix:planspiel_null_1218": "an" }));
    const an = html(ohneLauf());
    expect(an).not.toContain("0 Objekte");
    expect(an).toContain('<span class="pi-k">nicht gelesen</span>');
    expect(an.replaceAll('<span class="pi-k">nicht gelesen</span>', "").length).toBeLessThan(aus.length);
  });
});

describe("② gestes : un titre et un écran = une ligne", () => {
  it("Fahrgemeinschafts-Vorschlag ablehnen : deux gesteId, une ligne (l'autre dans « auch »)", () => {
    const ab = [{ id: "a1", schritte: [{ gesteId: "befehle.fahrgemeinschaftAblehnen", titel: "Fahrgemeinschafts-Vorschlag ablehnen", schirm: "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:191" }] },
      { id: "a2", schritte: [{ gesteId: "fahrgemeinschaft.ablehnen", titel: "Fahrgemeinschafts-Vorschlag ablehnen", schirm: "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:191" }, { gesteId: "fahrgemeinschaft.annehmen", titel: "Vorschlag annehmen", schirm: null }] }];
    const g = gestenBauen(ab, [], () => []);
    expect(g.filter((x) => x.titel === "Fahrgemeinschafts-Vorschlag ablehnen")).toHaveLength(1);
    expect(g.find((x) => x.titel === "Fahrgemeinschafts-Vorschlag ablehnen").auch).toEqual(["fahrgemeinschaft.ablehnen"]);
    expect(g).toHaveLength(2);
    expect(g.find((x) => x.titel === "Vorschlag annehmen").auch).toBeUndefined();
  });
});
