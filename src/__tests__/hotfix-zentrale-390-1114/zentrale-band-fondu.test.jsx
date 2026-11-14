// ============================================================
//  HOTFIX 14.11 · BANDE DE ZENTRALE À 390 (remarque nav37b, OUI M4 …lm8b) — « Notation & Stellungna… » coupé
//  net au bord : au téléphone la bande défile d'un bloc sur .zentrale (refonte/szene.js) et n'avait plus de fondu.
//  La section porte ueberlauf ; la feuille de la bande met le fondu du côté qui continue.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import ZentraleBand from "../../modules/gemeinsam/ZentraleBand.jsx";

const SRC = readFileSync(new URL("../../modules/gemeinsam/ZentraleBand.jsx", import.meta.url), "utf8");
const CSS = readFileSync(new URL("../../modules/gemeinsam/zentraleBand.css", import.meta.url), "utf8");
const NAV = [["PLANUNG", [["plan", "Wochenplan", null], ["notation", "Notation & Stellungnahme", null], ["bilanz", "Wochenbilanz", null]]]];

describe("hotfix 14.11 — la bande de Zentrale dit qu'elle continue", () => {
  it("la section de la bande porte le ref ueberlauf (c'est elle qui défile au téléphone)", () => {
    expect(SRC).toContain('<section className="zentrale no-print" ref={ueberlauf} data-anker={`zentrale.${z.id}`}');
    const html = renderToStaticMarkup(h(ZentraleBand, { view: "notation", nav: NAV }));
    expect(html).toMatch(/<section class="zentrale no-print"/);
  });
  it("le fondu des trois côtés sur .zentrale, sans !important, dans la feuille déjà construite", () => {
    for (const z of ["start", "mitte", "ende"]) expect(CSS).toContain(`.shell .content .zentrale[data-ueberlauf=${z}]{-webkit-mask-image`);
    expect(CSS).not.toContain("!important");
  });
});
