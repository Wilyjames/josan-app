// ============================================================
//  AUDIT PLANSPIEL 18.12 · H7 (PLANSPIEL-2) — la couche « Baustellen A · B · C (erfunden) » se retire sous
//  planspiel:ohne_maquette_1218 (AN) ; clé AUS (ou toute autre valeur) : la couche d'hier, à l'octet.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STADT, V2_ECRAN_DOSSIER, V2_ECRAN_KRISE } from "../../schalter.js";
import { V2StadtSchicht, OHNE_MAQUETTE_SCHALTER } from "../V2StadtSchicht.jsx";

afterEach(() => schalterLeserSetzen(null));
const ALLE = { [V2_ECRAN_STADT]: "an", [V2_ECRAN_DOSSIER]: "an", [V2_ECRAN_KRISE]: "an" };

describe("H7 · ohne Maquette", () => {
  it("clé littérale", () => expect(OHNE_MAQUETTE_SCHALTER).toBe("planspiel:ohne_maquette_1218"));
  it("AN : la couche inventée se retire (rien)", () => {
    schalterLeserSetzen(() => ({ ...ALLE, [OHNE_MAQUETTE_SCHALTER]: "an" }));
    expect(r(h(V2StadtSchicht))).toBe("");
  });
  it.each([[undefined], ["aus"], ["AN"], [""]])("ohne_maquette %s : la couche d'hier, à l'octet", (v) => {
    schalterLeserSetzen(() => ALLE);
    const gestern = r(h(V2StadtSchicht));
    expect(gestern).toContain("(erfunden)");
    schalterLeserSetzen(() => (v === undefined ? ALLE : { ...ALLE, [OHNE_MAQUETTE_SCHALTER]: v }));
    expect(r(h(V2StadtSchicht))).toBe(gestern);
  });
});
