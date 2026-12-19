// RECETTE VISUELLE V2 (19.12, PRIORITÉ 1) — V2Stil : données réelles AUS → V2E_CSS seul, à l'octet ; AN → + V2E_ECHT_CSS
// (pastilles et bandeau qui passent à la ligne : plus de débordement des cartes à 390, mesuré dans Chromium par
// scripts/visuel-v2-1219/visuel.mjs). V2E_CSS lui-même ne change pas (bancs à l'octet : warum-dossier-aus-1218, F51).
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { V2Stil } from "../Teile.jsx";
import { V2E_CSS, V2E_ECHT_CSS } from "../stil.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));
const ECHT = "concept:v2_echte_daten_1217";

describe("V2Stil · CSS des données réelles derrière concept:v2_echte_daten_1217", () => {
  it.each([["sans carte", null], ["clé absente", {}], ["clé aus", { [ECHT]: "aus" }], ["clé ja", { [ECHT]: "ja" }]])("%s : exactement <style>V2E_CSS</style>", (_n, k) => {
    if (k) schalterLeserSetzen(() => k);
    expect(r(h(V2Stil))).toBe(`<style>${V2E_CSS}</style>`);
  });
  it("AN : V2E_CSS puis V2E_ECHT_CSS, rien d'autre", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    expect(r(h(V2Stil))).toBe(`<style>${V2E_CSS}${V2E_ECHT_CSS}</style>`);
  });
  it("les règles : la pastille et le bandeau peuvent passer à la ligne, sans px ni !important", () => {
    expect(V2E_ECHT_CSS).toContain(".v2e-chip{white-space:normal;max-width:100%;min-width:0;overflow-wrap:anywhere}");
    expect(V2E_ECHT_CSS).toContain(".v2e-kopie>*{min-width:0;overflow-wrap:anywhere}"); expect(V2E_ECHT_CSS).toContain("span.v2e-id{display:none}"); expect(V2E_ECHT_CSS).toContain(".v2e style{display:none}");   // R2 R-3 + feuille jamais rendue en texte (19.12), echte AN seulement
    expect(V2E_ECHT_CSS).not.toMatch(/\d+px|!important/);
    expect(V2E_CSS).toContain("white-space:nowrap}");   // la règle d'hier reste dans V2E_CSS (AUS = octet)
  });
});
