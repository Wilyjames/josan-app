// C3 · mission n°100 · fix:knopf_grund_rest_1220 — les 6 boutons qui refusaient sans motif (banc audit-knopf-ohne-grund, rouge
// sur ef68217194). AUS : title non rendu (octet identique) ; AN : le motif, seulement quand le bouton est refusé.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { FIX_KNOPF_GRUND_REST_1220 as K, knopfGrundRestAn, knopfGrundRest } from "../fixKnopfGrundRest1220.js";

afterEach(() => schalterLeserSetzen(null));
const WURZEL = path.resolve(__dirname, "../../..");

// [fichier, condition de disabled, motif] — registre EXACT des 6 boutons (cause : audit sur ef68217194, mission n°100)
export const KNOEPFE = [
  ["src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx", "!zurueck", "Schon auf der obersten Ebene"],
  ["src/modules/v2/ansicht/inverse/InverseEcht.jsx", "!r.ab", "Schon der früheste Termin"],
  ["src/modules/v2/ansicht/inverse/InverseEcht.jsx", "r.anzahl <= 1", "Mindestens eine"],
  ["src/modules/v2/ansicht/inverse/StrategieGF.jsx", "!r.ab", "Schon der früheste Termin"],
  ["src/modules/v2/ansicht/inverse/StrategieGF.jsx", "r.anzahl <= 1", "Mindestens eine"],
  ["src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", 'typeof zuTab !== "function"', "Reiter hier nicht verfügbar"],
];

describe("fix:knopf_grund_rest_1220", () => {
  it("la clé : AUS par défaut, seule « an » allume, lecteur en panne = AUS", () => {
    expect(knopfGrundRestAn()).toBe(false);
    for (const v of ["aus", "ja", "AN", true]) { schalterLeserSetzen(() => ({ [K]: v })); expect(knopfGrundRestAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [K]: "an" })); expect(knopfGrundRestAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(knopfGrundRestAn()).toBe(false);
  });
  it("AUS : undefined → le bouton rendu à l'octet comme hier ; AN : le motif seulement si refusé", () => {
    const knopf = (title) => r(h("button", { type: "button", disabled: true, title }, "x"));
    expect(knopfGrundRest(true, "Mindestens eine")).toBe(undefined);
    expect(knopf(knopfGrundRest(true, "Mindestens eine"))).toBe(r(h("button", { type: "button", disabled: true }, "x")));
    schalterLeserSetzen(() => ({ [K]: "an" }));
    expect(knopfGrundRest(true, "Mindestens eine")).toBe("Mindestens eine");
    expect(knopfGrundRest(false, "Mindestens eine")).toBe(undefined);
    expect(knopf(knopfGrundRest(true, "Mindestens eine"))).toBe('<button type="button" disabled="" title="Mindestens eine">x</button>');
  });
  it("chacun des 6 boutons : title={knopfGrundRest(<même condition que disabled>, motif)}, l'import est actif (pas en commentaire)", () => {
    const treffer = KNOEPFE.map(([f, cond, text]) => {
      const code = fs.readFileSync(path.join(WURZEL, f), "utf8");
      const imp = code.split("\n").find((l) => l.includes("import { knopfGrundRest }"));
      const vor = imp ? imp.slice(0, imp.indexOf("import { knopfGrundRest }")) : "//";
      return [f, code.includes(`disabled={${cond}} title={knopfGrundRest(${cond}, "${text}")}`), !vor.includes("//")];
    });
    expect(treffer).toEqual(KNOEPFE.map(([f]) => [f, true, true]));
  });
});
