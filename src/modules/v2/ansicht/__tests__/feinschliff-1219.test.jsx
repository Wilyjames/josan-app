// ============================================================
//  css:v2_feinschliff_1219 (19.12.2026, ordre n°36, K-CSS) — banc AUS = octet, sans empreinte ni sha figés.
//  « Avant » calculé AU RUNTIME : Teile.jsx rechargé avec feinschliff1219.js remplacé par une identité (feinDazu → ""),
//  c.-à-d. V2Stil tel qu'il était sans ce lot, sur la même carte (echte_daten et cibles AN/AUS croisés).
//  ① AUS (absente, « aus », « AN », true, "", carte illisible) : V2Stil rendu == avant, à l'octet.
//  ② AN : avant + FEIN_CSS à la fin, une fois ; 0 px hors 1px, 0 lookbehind, tailles par var(--fs-*) seulement.
//  ③ contre-épreuve : AN ≠ avant ; un feinDazu qui rend un seul espace AUS est vu.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Stil } from "../Teile.jsx";
import { V2_FEINSCHLIFF, FEIN_CSS, feinDazu, feinschliffAn } from "../feinschliff1219.js";

const ECHT = "concept:v2_echte_daten_1217";
const CIBLES = "fix:v2_r2_cibles_1219";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("../feinschliff1219.js"); vi.resetModules(); });

/** V2Stil SANS le lot : Teile.jsx relu avec un feinDazu identité (rend ""), même carte. */
async function vorherStil(ersatz = () => "") {
  vi.resetModules();
  vi.doMock("../feinschliff1219.js", () => ({ feinDazu: ersatz }));
  const { V2Stil: alt } = await import("../Teile.jsx");
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js");
  return { alt, setzen };
}

const KOMBIS = [[false, false], [true, false], [false, true], [true, true]];

describe("① AUS : à l'octet (avant calculé au runtime)", () => {
  for (const [n, wert] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["true", true], ["vide", ""]]) {
    for (const [echt, cibles] of KOMBIS) {
      it(`${n} · echte_daten ${echt ? "AN" : "AUS"} · cibles ${cibles ? "AN" : "AUS"}`, async () => {
        const k = { ...(echt ? { [ECHT]: "an" } : {}), ...(cibles ? { [CIBLES]: "an" } : {}), ...(wert === undefined ? {} : { [V2_FEINSCHLIFF]: wert }) };
        karte(k);
        expect(feinschliffAn()).toBe(false);
        expect(feinDazu()).toBe("");
        const jetzt = r(h(V2Stil));
        const { alt, setzen } = await vorherStil();
        setzen(() => k);
        expect(jetzt).toBe(r(h(alt)));
      });
    }
  }
  it("carte illisible → AUS", () => { schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(feinDazu()).toBe(""); });
});

describe("② AN", () => {
  for (const [echt, cibles] of KOMBIS) {
    it(`avant + FEIN_CSS à la fin, une fois · echte ${echt} · cibles ${cibles}`, async () => {
      const k = { [V2_FEINSCHLIFF]: "an", ...(echt ? { [ECHT]: "an" } : {}), ...(cibles ? { [CIBLES]: "an" } : {}) };
      karte(k);
      const jetzt = r(h(V2Stil));
      const { alt, setzen } = await vorherStil();
      setzen(() => k);
      const vorher = r(h(alt));
      expect(jetzt).not.toBe(vorher);
      expect(jetzt.replace(FEIN_CSS.replace(/"/g, "&quot;"), "").replace(FEIN_CSS, "")).toBe(vorher);
      expect(jetzt.split("Mein digitaler Zwilling").length).toBe(2); expect(FEIN_CSS).toContain('content:"Digitaler Zwilling"');
    });
  }
  it("règles du lot : 0 px hors 1px, 0 lookbehind, 0 <select>, tailles par var(--fs-*)", () => {
    expect(FEIN_CSS.match(/(?:^|[^\d.])(?:[02-9]|1\d|\d{2,})px/g)).toBeNull();
    expect(FEIN_CSS).not.toMatch(/\(\?<[=!]/);
    expect(FEIN_CSS).not.toMatch(/select/i);
    for (const m of FEIN_CSS.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
  });
});

describe("③ contre-épreuve", () => {
  it("un feinDazu qui rend un espace avec la clé AUS est détecté", async () => {
    karte({});
    const jetzt = r(h(V2Stil));
    const { alt, setzen } = await vorherStil(() => " ");
    setzen(() => ({}));
    expect(r(h(alt))).not.toBe(jetzt);
  });
  it("la clé AN change le rendu", () => {
    karte({});
    const aus = r(h(V2Stil));
    karte({ [V2_FEINSCHLIFF]: "an" });
    expect(r(h(V2Stil))).not.toBe(aus);
  });
});
