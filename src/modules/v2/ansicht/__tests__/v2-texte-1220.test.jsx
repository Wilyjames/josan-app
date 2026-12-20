// K-CONCEPT-LOTS (compte 3, 20.12.2026) · fix:v2_texte_1220 — deux textes vus sur les captures du train 7 :
// (a) zeitluecken1220/WissenAm.jsx : titre français « Passé: … » → « Damals gewusst, heute bekannt » ;
// (b) zeit/V2ZeitBand.jsx (liste à la Bezugszeit) : « 1 Zeilen » → « 1 Zeile », « 1 spätere Korrekturen » → « 1 spätere Korrektur ».
// AUS (absente, « aus », illisible) : rendu d'hier à l'octet (toEqual sur le HTML). AN : les deux textes.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_TEXTE_SCHALTER as K, v2TexteAn, wissenAmTitel, zeilenText, WISSEN_AM_TITEL_DE } from "../texte1220.js";
import { WissenAm } from "../zeitluecken1220/WissenAm.jsx";
import { V2_ECRAN_WOCHENPLAN } from "../schalter.js";
import { V2_ECRAN_ZEIT, V2_ZEIT_SCHNITT, ZeitAnsicht } from "../zeit/V2ZeitBand.jsx";
import { ZEIT_KOPIE_JETZT as J } from "../zeit/kopie.js";

afterEach(() => schalterLeserSetzen(null));
const ZEIT = { [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECRAN_ZEIT]: "an", "concept:v2_zeit_genau_1219": "an", [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? ZEIT : { ...ZEIT, [K]: wert }));
const WISSEN = { recht: false, gelesen: false, text: "Keine Berechtigung." };
const zeit = (sicht) => r(h(ZeitAnsicht, { jetzt: J, startSicht: sicht, schnitt: true }));

describe("fix:v2_texte_1220 · la clé", () => {
  it("AUS par défaut ; seule « an » allume ; lecteur en panne = AUS", () => {
    expect(v2TexteAn()).toBe(false);
    for (const v of ["aus", "ja", "AN", true]) { schalterLeserSetzen(() => ({ [K]: v })); expect(v2TexteAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [K]: "an" })); expect(v2TexteAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(v2TexteAn()).toBe(false);
  });
});

describe("fonctions pures", () => {
  it("AUS : la valeur reçue, telle quelle", () => {
    expect(wissenAmTitel("Passé: x", false)).toBe("Passé: x");
    const o = { a: 1 };
    expect(zeilenText(o, true)).toBe(o);
    expect(zeilenText("1 Zeilen zur Bezugszeit", false)).toBe("1 Zeilen zur Bezugszeit");
  });
  it("AN : singulier pour 1 seulement (ni 0, ni 2, ni 11, ni 2,1)", () => {
    expect(wissenAmTitel("Passé: x", true)).toBe(WISSEN_AM_TITEL_DE);
    expect([
      "1 Zeilen zur Bezugszeit · 1 spätere Korrekturen getrennt", "0 Zeilen zur Bezugszeit", "2 Zeilen zur Bezugszeit · 2 spätere Korrekturen getrennt",
      "11 Zeilen zur Bezugszeit · 11 spätere Korrekturen getrennt", "1 Zeilen zur Bezugszeit",
    ].map((t) => zeilenText(t, true))).toEqual([
      "1 Zeile zur Bezugszeit · 1 spätere Korrektur getrennt", "0 Zeilen zur Bezugszeit", "2 Zeilen zur Bezugszeit · 2 spätere Korrekturen getrennt",
      "11 Zeilen zur Bezugszeit · 11 spätere Korrekturen getrennt", "1 Zeile zur Bezugszeit",
    ]);
  });
});

describe("rendu", () => {
  it("AUS (absente ou « aus ») : WissenAm et Zeit rendus à l'octet comme hier", () => {
    karte(undefined); const hier = [r(h(WissenAm, { r: WISSEN, jetzt: 0, tage: 7 })), zeit("rueck7"), zeit("90t")];
    karte("aus"); const aus = [r(h(WissenAm, { r: WISSEN, jetzt: 0, tage: 7 })), zeit("rueck7"), zeit("90t")];
    expect(aus).toEqual(hier);
    expect(hier[0]).toContain("Passé: damals gewusst, heute bekannt");
    expect(hier[1]).toContain("1 Zeilen zur Bezugszeit · 1 spätere Korrekturen getrennt");
  });
  it("AN : titre allemand ; « 1 Zeile … · 1 spätere Korrektur getrennt » ; « 0 Zeilen » inchangé ; rien d'autre ne bouge", () => {
    karte(undefined); const hier = [r(h(WissenAm, { r: WISSEN, jetzt: 0, tage: 7 })), zeit("rueck7"), zeit("90t")];
    karte("an"); const an = [r(h(WissenAm, { r: WISSEN, jetzt: 0, tage: 7 })), zeit("rueck7"), zeit("90t")];
    expect(an[0]).not.toContain("Passé");
    expect(an[0]).toEqual(hier[0].split("Passé: damals gewusst, heute bekannt").join(WISSEN_AM_TITEL_DE));
    expect(an[1]).toEqual(hier[1].replace("1 Zeilen zur Bezugszeit · 1 spätere Korrekturen getrennt", "1 Zeile zur Bezugszeit · 1 spätere Korrektur getrennt"));
    expect(an[2]).toEqual(hier[2]);
    expect(an[2]).toContain("0 Zeilen zur Bezugszeit");
  });
});
