// ============================================================
//  V2 · concept:v2_zugang_1219 (C2-ROUGES-BASE, 19.12) — les cibles au doigt de C2-ZUGANG / C2-LANGSAM, derrière leur clé.
//  ① clé AUS (absente, « aus », « AN », « ja ») : les feuilles sont CELLES DE LA BASE pose-1217-l (975579de5c), à l'octet ;
//    V2Stil rend exactement <style>{V2E_CSS de la base}</style>.
//  ② clé AN : les deux règles 2.75rem s'ajoutent à la feuille V2 et celles de la Lage à la feuille Lage.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Stil } from "../Teile.jsx";
import { V2E_CSS } from "../stil.js";
import { V2L_CSS } from "../lage/stil.js";
import { V2_ZUGANG_SCHALTER, v2ZugangAn, ZUGANG_CSS, ZUGANG_LAGE_CSS } from "../zugang.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const BASIS = "975579de5c";
const basis = (rel) => execFileSync("git", ["show", `${BASIS}:${rel}`], { cwd: WURZEL, maxBuffer: 16 * 1024 * 1024 }).toString("utf8");
const aus = (rel) => { const t = basis(rel); return t.slice(t.indexOf("`") + 1, t.lastIndexOf("`")); };
afterEach(() => schalterLeserSetzen(null));

describe("① concept:v2_zugang_1219 AUS = la feuille de la base, à l'octet", () => {
  it("stil.js et lage/stil.js sont ceux de pose-1217-l", () => {
    // C2-DEFAUTS-ESSAI-N (I72) : la pose m (76a0f941e5, compte 1, ⊂ pose n d740a110be) a complété UNE règle de stil.js
    // (« Ergebniskontrolle non disponible = <span aria-disabled> »). On retire EXACTEMENT ce complément ; le reste = la base, à l'octet.
    const P_POSE_M = [".v2e-knopf:disabled,.v2e-knopf[aria-disabled=\"true\"]{opacity:.55;cursor:not-allowed}", ".v2e-knopf:disabled{opacity:.55;cursor:not-allowed}"];
    expect(V2E_CSS.split(P_POSE_M[0]).length <= 2).toBe(true);
    expect(V2E_CSS.replace(P_POSE_M[0], P_POSE_M[1])).toBe(aus("src/modules/v2/ansicht/stil.js"));
    expect(V2L_CSS).toBe(aus("src/modules/v2/ansicht/lage/stil.js"));
    expect(V2E_CSS).not.toContain(ZUGANG_CSS.split("\n")[0]);
  });
  for (const v of [undefined, "aus", "AN", "ja", ""]) {
    it(`clé ${JSON.stringify(v)} : V2Stil = <style>{V2E_CSS}</style>`, () => {
      schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ZUGANG_SCHALTER]: v }));
      expect(v2ZugangAn()).toBe(false);
      expect(r(h(V2Stil))).toBe(r(h("style", null, V2E_CSS)));
    });
  }
});

describe("② clé AN : les cibles 2.75rem", () => {
  it("V2Stil ajoute les deux règles ; la Lage a ses règles", () => {
    schalterLeserSetzen(() => ({ [V2_ZUGANG_SCHALTER]: "an" }));
    expect(v2ZugangAn()).toBe(true);
    const s = r(h(V2Stil));
    expect(s).toBe(r(h("style", null, V2E_CSS + ZUGANG_CSS)));
    expect(s).toContain(".v2e :is(button,summary,[role=button]){min-height:2.75rem;min-width:2.75rem}");
    expect(ZUGANG_LAGE_CSS).toContain(".v2l-seg button,.v2l-umfang summary,.v2l-chip{min-height:2.75rem}");
    expect((ZUGANG_CSS + ZUGANG_LAGE_CSS).replace(/\b1px\b/g, "")).not.toMatch(/\d(\.\d+)?px\b/);
  });
});
