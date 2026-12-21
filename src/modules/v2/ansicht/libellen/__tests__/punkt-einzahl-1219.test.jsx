// ============================================================
//  V2 libellule MZ (19.12, signalé par MZ) — « 1 Punkte in der gemeinsamen Liste » → « 1 Punkt » ; le pluriel ailleurs.
//   ① singulier / pluriel / 0 / non lu   ② la ligne n'est rendue que clé concept:v2_libellen_1218 AN : AUS → l'élément tel quel
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { mzLibell } from "../modell.js";
import { libellDazu } from "../LibellZeile.jsx";

afterEach(() => schalterLeserSetzen(null));

describe("① Punkt / Punkte", () => {
  it.each([
    [1, "1 Punkt in der gemeinsamen Liste"],
    [2, "2 Punkte in der gemeinsamen Liste"],
    [0, "0 Punkte in der gemeinsamen Liste"],
    [356, "356 Punkte in der gemeinsamen Liste"],
  ])("gemeinsam = %s → « %s »", (n, text) => {
    for (const eigene of [0, 1, 3]) expect(mzLibell({ eigene, gemeinsam: n }).zahl).toBe(text);
    expect(mzLibell({ eigene: null, gemeinsam: n, vollstaendig: false }).zahl).toBe(text);
  });
  it("non lu : « gemeinsame Liste nicht gelesen » (jamais « 0 »)", () => {
    expect(mzLibell({ eigene: 0, gemeinsam: null }).zahl).toBe("gemeinsame Liste nicht gelesen");
  });
  it("jamais « 1 Punkte »", () => {
    expect(JSON.stringify(mzLibell({ eigene: 1, gemeinsam: 1 }))).not.toMatch(/1 Punkte/);
  });
});

describe("② clé AUS : rien ne change", () => {
  it("libellDazu rend l'élément lui-même (aucune ligne)", () => {
    schalterLeserSetzen(() => ({}));
    const el = h("p", null, "Hôte");
    expect(libellDazu(el, mzLibell({ eigene: 0, gemeinsam: 1 }))).toBe(el);
  });
  it("clé AN : la ligne porte « 1 Punkt »", () => {
    schalterLeserSetzen(() => ({ "concept:v2_libellen_1218": "an" }));
    expect(r(libellDazu(h("p", null, "Hôte"), mzLibell({ eigene: 0, gemeinsam: 1 }), { ort: "mein-zwilling" }))).toMatch(/1 Punkt in der gemeinsamen Liste/);
  });
});
