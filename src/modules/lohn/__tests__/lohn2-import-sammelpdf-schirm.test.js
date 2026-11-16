// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2)
//   I-1  RechnungsausgangImport.jsx : `rd.onload` async sans try — si
//        `registerEinlesen` (ou l'import d'excel.js) lève, « Wird gelesen … »
//        reste affiché pour toujours, le champ reste fermé, et rien n'est dit.
//   S-1  NachweisSammelPdf.jsx : Freigaben pas encore lues ou lecture tombée
//        → `anzahl` 0 et le bouton disait « In diesem Monat ist noch kein Lohn
//        freigegeben » : faux, on ne le sait pas.
//  Aucun calcul de paie touché. Données fictives.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NachweisSammelPdf from "../components/NachweisSammelPdf.jsx";
import { LOHN_FREIGABE_QK } from "../repository.js";

const rendre = (qc) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
  createElement(NachweisSammelPdf, { monat: "2026-11", sd: { mitarbeiter: [{ id: "L2-M01", name: "LOHN2-MA-A" }] }, einsaetze: [] })));
const frisch = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });

describe("lohn2 · I-1 — un import qui tombe se dit et rouvre le champ", () => {
  it("onload : try / catch / finally", () => {
    const q = readFileSync("src/modules/lohn/components/RechnungsausgangImport.jsx", "utf8");
    const o = q.slice(q.indexOf("rd.onload = async"), q.indexOf("rd.onerror"));
    expect(o).toContain("try {");
    expect(o).toMatch(/catch \(err\) \{[^}]*toast\(tt\("Register-Fehler: Datei nicht lesbar"\), "err"\)/);
    expect(o).toContain("finally { setLaeuft(false); }");
  });
});

describe("lohn2 · S-1 — « noch kein Lohn freigegeben » seulement quand les Freigaben sont LUES", () => {
  it("lecture en cours : le bouton le dit", () => {
    expect(rendre(frisch())).toContain('title="Freigaben werden gelesen …"');
  });
  it("lecture tombée : le bouton le dit", () => {
    const qc = frisch();
    qc.getQueryCache().build(qc, { queryKey: LOHN_FREIGABE_QK }).setState({ status: "error", error: new Error("offline"), fetchStatus: "idle" });
    expect(rendre(qc)).toContain('title="Freigaben nicht lesbar — erneut versuchen"');
  });
  it("témoin : lues, aucune → « noch kein Lohn freigegeben »", () => {
    const qc = frisch(); qc.setQueryData(LOHN_FREIGABE_QK, {});
    expect(rendre(qc)).toContain('title="In diesem Monat ist noch kein Lohn freigegeben"');
  });
});
