// A3-PERSONAL (23.12.2026) — le motif d'une demande, à l'écran et dans la cloche : seulement chez qui a le droit de le lire. Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import * as antraege from "../../antraege/logic.js";
import UrlaubAenderungen from "../components/UrlaubAenderungen.jsx";

const NAME = "Alba Beispiel";
const A = { id: "u1", typ: "urlaub", art: "Urlaub", name: NAME, maId: "m1", von: "2027-03-01", bis: "2027-03-05", status: "genehmigt" };
describe("Das Motiv bleibt bei dem, der es lesen darf", () => {
  const L = [{ ...A, aenderung: { art: "kuerzen", von: "2027-03-01", bis: "2027-03-02", grund: "GEHEIM", status: "offen" } }];
  const html = (drole) => renderToStaticMarkup(h(UrlaubAenderungen, { antraege: L, schalter: true, drole }));
  it("Änderung : Einsatzleitung und QM sehen wer und wann, nicht warum, und keine Knöpfe ; Verwaltung wie bisher", () => {
    for (const d of ["einsatzleiter", "qm", "lnb"]) {
      expect(html(d)).toContain(NAME); expect(html(d)).not.toContain("GEHEIM"); expect(html(d)).not.toContain("abw-urlaub-aenderung-annehmen");
    }
    expect(html("verwaltung")).toContain("GEHEIM"); expect(html("verwaltung")).toContain("abw-urlaub-aenderung-annehmen");
  });
  it("Glocke « Neu: … » : das Motiv nur bei wem es gehört", () => {
    const m = (d, t) => antraege.antragGlockenMotiv("dispo:" + d, t, "GEHEIM");
    expect(["verwaltung", "einsatzleiter", "lohn"].map((d) => m(d, "sonstige"))).toEqual(["", "", ""]);
    expect(m("lohn", "krank")).toBe(""); expect(m("einsatzleiter", "urlaub")).toBe("");
    expect(m("teamleiter", "sonstige")).toBe(" — GEHEIM"); expect(m("verwaltung", "urlaub")).toBe(" — GEHEIM"); expect(m("lohn", "vorschuss")).toBe(" — GEHEIM");
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain("+antragGlockenMotiv(an,typ,payload.grund)");
  });
});
