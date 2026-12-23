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
  it("le fondu est un voile collant vers le bleu de la bande (pas un masque : le fond clair faisait un halo, nav37b …75aw)", () => {
    expect(CSS).toContain(".shell .content .zentrale:is([data-ueberlauf=start],[data-ueberlauf=mitte])::after{right:calc(-1*var(--sz-x));margin-left:-24px;background:linear-gradient(90deg,transparent,var(--rf-nacht))}");
    expect(CSS).toContain(".shell .content .zentrale:is([data-ueberlauf=mitte],[data-ueberlauf=ende])::before{left:calc(-1*var(--sz-x));margin-right:-24px;background:linear-gradient(270deg,transparent,var(--rf-nacht))}");
    expect(CSS).toMatch(/::before\{content:"";display:block;position:sticky;inset:auto;z-index:2;[^}]*pointer-events:none\}/);
    expect(CSS).not.toMatch(/\.zentrale\[data-ueberlauf=[a-z]+\]\{-webkit-mask-image/);
    expect(CSS).not.toContain("!important");
  });
  it("le voile remet à zéro les bagues de la scène dont il est le pseudo-élément (nav37b …1cke : bande démesurée, arcs)", () => {
    const regel = CSS.match(/::before\{content:"";display:block;position:sticky;[^}]*\}/);
    expect(regel, "règle commune du voile").not.toBeNull();
    for (const decl of ["inset:auto", "height:auto", "min-height:0", "max-height:none", "border:0", "border-radius:0", "box-shadow:none", "opacity:1", "transform:none", "align-self:stretch", "margin-block:-8px"])
      expect(regel[0], decl).toContain(decl + ";");
  });
});
