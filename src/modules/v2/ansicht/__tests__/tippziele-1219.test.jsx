// ============================================================
//  fix:v2_r2_cibles_1219 (19.12.2026) — cibles ≥ 2.75rem sur les écrans V2 R2.
//  ① AUS (absente, « aus », « AN », true, carte illisible) : V2Stil rend EXACTEMENT le texte d'avant (formule de la prod
//    96a863913d recopiée ici), echte_daten AN et AUS ; ciblesDazu() = "".
//  ② AN : le CSS des cibles est ajouté à la fin, une seule fois ; il ne contient ni px (sauf aucun), ni !important.
//  ③ les sélecteurs sont plus spécifiques que ceux qu'ils corrigent (lage/stil.js, stil.js), posés APRÈS V2Stil.
//  La preuve dans Chromium est le banc recette/__tests__/css-verdict-r2-1219-chromium (cibles 0 avec la clé AN,
//  rouges avec VERDICT_CIBLES=aus). UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Stil } from "../Teile.jsx";
import { V2E_CSS, V2E_ECHT_CSS } from "../stil.js";
import { V2_CIBLES, CIBLES_CSS, ciblesDazu, ciblesAn } from "../tippziele1219.js";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const vorher = (echt) => r(h("style", null, echt ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS));   // la formule de la prod, telle quelle

describe("① AUS : à l'octet", () => {
  for (const [n, wert] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["true", true], ["vide", ""]]) {
    for (const echt of [false, true]) {
      it(`${n} · echte_daten ${echt ? "AN" : "AUS"}`, () => {
        karte({ ...(echt ? { [ECHT]: "an" } : {}), ...(wert === undefined ? {} : { [V2_CIBLES]: wert }) });
        expect(ciblesAn()).toBe(false);
        expect(ciblesDazu()).toBe("");
        expect(r(h(V2Stil))).toBe(vorher(echt));
      });
    }
  }
  it("carte illisible", () => { schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(ciblesDazu()).toBe(""); });
});

describe("② AN", () => {
  it("le CSS des cibles est ajouté à la fin, une fois", () => {
    for (const echt of [false, true]) {
      karte({ [V2_CIBLES]: "an", ...(echt ? { [ECHT]: "an" } : {}) });
      const o = r(h(V2Stil));
      expect(o).toBe(r(h("style", null, (echt ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS) + CIBLES_CSS)));
      const n = (t) => t.split("min-height:2.75rem").length - 1;
      expect(n(o) - n(vorher(echt))).toBe(4);
    }
  });
  it("règles de l'interface : rem, aucun px, aucun !important", () => {
    expect(CIBLES_CSS).not.toMatch(/\dpx|!important/);
    expect(CIBLES_CSS.match(/min-height:2\.75rem/g)).toHaveLength(4);
  });
});

describe("③ spécificité contre ce qui est corrigé", () => {
  const spez = (sel) => { const id = (sel.match(/#/g) || []).length; const kl = (sel.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length; const el = (sel.replace(/\[[^\]]+\]|\.[\w-]+|:[\w-]+/g, " ").match(/[a-z][\w-]*/gi) || []).length; return id * 1e4 + kl * 100 + el; };
  for (const [neu, alt] of [[".v2l-seg button[data-geste]", ".v2l-seg button"], ["details.v2l-umfang>summary", ".v2l-umfang summary"], ["button.v2e-vd[data-zustand]", ".v2e-vd"], [".v2e-knopf[data-klein][type]", ".v2e-knopf[data-klein]"]]) {
    it(`${neu} > ${alt}`, () => { expect(CIBLES_CSS).toContain(neu + "{"); expect(spez(neu)).toBeGreaterThan(spez(alt)); });
  }
});
