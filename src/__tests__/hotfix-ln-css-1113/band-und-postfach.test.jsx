// ============================================================
//  HOTFIX 13.11 · LN-CSS — deux défauts du contrôle visuel :
//  ④ (nav37) la bande compacte du Ressort LN lisait « Leistungsnachweise | Leistungsnachweise » ;
//  ⑤ (nav37b, clé postfach:domaenen) à 390 les onglets du Postfach coupés au bord, sans indice.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import ZentraleBand from "../../modules/gemeinsam/ZentraleBand.jsx";

const NAV = [["PLANUNG", [["plan", "Wochenplan", null], ["ln", "Leistungsnachweise", null]]], ["MATERIAL", [["material", "Material", null], ["matverfolgung", "Material-QR", null]]]];
const CSS_BAND = readFileSync(new URL("../../modules/gemeinsam/zentraleBand.css", import.meta.url), "utf8");
const SRC_PF = readFileSync(new URL("../../modules/postfachDomaenen/DomaenenPostfach.jsx", import.meta.url), "utf8");
const CSS_PF = (() => { try { return readFileSync(new URL("../../modules/postfachDomaenen/postfachDomaenen.css", import.meta.url), "utf8"); } catch { return ""; } })();

describe("④ la bande du Ressort d'un seul module du même nom", () => {
  it("LN : la bande porte data-einzeln, et la feuille retire la pastille qui répète le Ressort", () => {
    const html = renderToStaticMarkup(h(ZentraleBand, { view: "ln", nav: NAV }));
    expect(html).toContain('data-anker="zentrale.leistungsnachweise"');
    expect(html).toMatch(/<section[^>]*data-einzeln=""/);
    expect(CSS_BAND).toContain(".shell .zentrale[data-kompakt][data-einzeln] .zentrale-glieder{display:none}");
  });
  it("un Ressort à plusieurs modules garde ses pastilles", () => {
    const html = renderToStaticMarkup(h(ZentraleBand, { view: "material", nav: NAV }));
    expect(html).not.toContain("data-einzeln");
  });
});

describe("⑤ les onglets du Postfach disent qu'ils continuent", () => {
  it("les trois rangées portent le ref ueberlauf, la feuille met le fondu des trois côtés", () => {
    expect(SRC_PF.match(/className="dc-blicke no-print" ref=\{ueberlauf\}/g) || []).toHaveLength(3);
    expect(SRC_PF).toContain('import { ueberlauf } from "../gemeinsam/ueberlauf.js"');
    for (const z of ["start", "mitte", "ende"]) expect(CSS_PF).toContain(`.dc-blicke[data-ueberlauf=${z}]{-webkit-mask-image`);
    expect(CSS_PF).not.toContain("!important");
  });
});
