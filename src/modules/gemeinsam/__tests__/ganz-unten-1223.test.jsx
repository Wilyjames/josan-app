// CSS-BUERO · 23.12.2026 — ordre du Chef, 23:05 : les cartes des clés tout en bas, fermées sur une ligne ; un clic les ouvre.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GanzUnten from "../GanzUnten.jsx";
import LageZuerst from "../LageZuerst.jsx";

const lies = (p) => fs.readFileSync(p, "utf8");
describe("GanzUnten", () => {
  it("fermée : une ligne, le titre et la phrase ; le contenu attend dedans", () => {
    const t = renderToStaticMarkup(h(GanzUnten, { anker: "x", satz: "3 von 8 fehlen." }, h("i", null, "INNEN")));
    expect(t).toBe('<details class="gu" data-anker="x"><summary class="gu-kopf"><b>Was jetzt zählt</b><span>3 von 8 fehlen.</span></summary><div class="gu-innen"><i>INNEN</i></div></details>');
  });
  it("demandée ailleurs (`auf`), elle s'ouvre d'elle-même", () => { expect(renderToStaticMarkup(h(GanzUnten, { anker: "x", auf: true }))).toMatch(/^<details class="gu" data-anker="x" open="">/); });
  it("la carte de Personal y vit, sans second titre", () => {
    const fall = { id: "a", gruppe: "heute", was: "W", wen: "N", seit: "S", folge: "F", warum: "R", woher: "H", tun: { dran: "D" }, liste: [], anzahl: 1 };
    const t = renderToStaticMarkup(h(LageZuerst, { lage: { satz: "Ein Satz.", faelle: [fall] }, knopf: () => null, anker: "personal.lage" }));
    expect(t).toMatch(/^<details class="gu" data-anker="personal\.lage">/); expect(t).not.toContain("WAS JETZT ZÄHLT"); expect(t).toContain('data-fall="a"');
  });
  it("la place : dernière par son `order` ; aucune surveillance du DOM (deux qui se veulent derniers se poussent sans fin)", () => {
    expect(lies("src/modules/gemeinsam/ganzUnten.css")).toMatch(/\.gu-platz\{order:9;/); expect(lies("src/modules/gemeinsam/GanzUnten.jsx")).not.toMatch(/new MutationObserver/);
  });
});
