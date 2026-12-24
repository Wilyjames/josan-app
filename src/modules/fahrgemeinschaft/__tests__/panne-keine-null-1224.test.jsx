// 24.12.2026 · S2 — nicht gelesene Fahrgemeinschaften sind nicht « 0 km · 0 L », nicht gelesene Probleme nicht « 0 offen ».
import { afterEach, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { FAHRGN_KEY, FAHRG_PROBLEM_KEY } from "../repository.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { heuteIso } from "../../../lib/dates.js";
import { FAHRG_QK } from "../repository.js";
import FahrgemeinschaftBereich from "../components/FahrgemeinschaftBereich.jsx";
import FgStatistik from "../components/FgStatistik.jsx";
import FgProbleme from "../components/FgProbleme.jsx";
const PANNE = Object.assign(new Error("503"), { status: 503 });
afterEach(() => _leseFehlerVergessen());
it("Statistik", () => {
  expect(renderToStaticMarkup(h(FgStatistik, {}))).toContain("0 km · 0 L");
  leseFehlerMelden(FAHRGN_KEY, PANNE);
  const t = renderToStaticMarkup(h(FgStatistik, {})); expect(t).not.toContain("0 km · 0 L"); expect(t).toContain("nicht gelesen");
});
it("Probleme : nur die eigene Liste zählt", () => {
  leseFehlerMelden(FAHRGN_KEY, PANNE); expect(renderToStaticMarkup(h(FgProbleme, {}))).toContain("(0 offen)");
  leseFehlerMelden(FAHRG_PROBLEM_KEY, PANNE); expect(renderToStaticMarkup(h(FgProbleme, {}))).toContain("(– offen)");
});
it("Fahrten : ohne gelesenen Plan ist niemand « nicht mehr eingeplant »", () => {
  const FAHRT = { id: "f1", datum: heuteIso(), baustelle: "Test-Baustelle", fahrerId: "m1", fahrerName: "Test Eins", abfahrtZeit: "06:00", mitfahrer: [] };
  const bild = () => { const qc = new QueryClient(); qc.setQueryData(FAHRG_QK, [FAHRT]); return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(FahrgemeinschaftBereich, { weeks: [], startSeg: "fahrten", drole: "chefin" }))); };
  expect(bild()).toContain("Passt nicht zum Plan");
  leseFehlerMelden("plan:index", PANNE);
  expect(bild()).toContain("Test-Baustelle"); expect(bild()).not.toContain("Passt nicht zum Plan");
});
