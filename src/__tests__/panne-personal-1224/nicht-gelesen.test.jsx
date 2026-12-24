// 24.12.2026 · S2 — Personal und Stammdaten : was nicht gelesen ist, wird nicht gezählt (« 3 von 0 Kollegen », « 6 von 6 ohne Adresse »,
// « Kein Urlaubsantrag wartet »). Erfundene Namen.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { LUECKE_TEXT } from "../../lib/planUngelesen.js";
import { wasFehlt } from "../../modules/standardwerte/wasFehltRein.js";
import { personalLageAn } from "../../modules/verwaltung/personalLage.js";
import PersonalLage, { AbwesenheitenLage } from "../../modules/verwaltung/components/PersonalLage.jsx";

const PANNE = Object.assign(new Error("503"), { status: 503 });
const MA = [{ id: "m1", name: "Test Eins" }, { id: "m2", name: "Test Zwei" }];
const bild = (el) => { const qc = new QueryClient(); qc.setQueryData(["antraege", "zwilling-verhalten"], []); return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, el)); };
beforeEach(() => schalterLeserSetzen(() => new Proxy({}, { get: () => "an" })));
afterEach(() => { _leseFehlerVergessen(); schalterLeserSetzen(null); });

describe("Personal", () => {
  const urlaub = () => bild(h(PersonalLage, { view: "urlaubverw", vw: { urlaubKonto: {} }, mitarbeiter: MA, weeks: [], drole: "chefin" }));
  const weg = (mitarbeiter) => bild(h(AbwesenheitenLage, { liste: [], heuteWeg: [{ mitarbeiterId: "m1" }], antraege: [], weeks: [], mitarbeiter, heute: "2026-12-24", drole: "chefin" }));
  it("Urlaub : ungelesene Anträge sind nicht « kein Antrag »", () => {
    expect(personalLageAn()).toBe(true);
    expect(urlaub()).toContain("Kein Urlaubsantrag wartet");
    leseFehlerMelden("state:antraege", PANNE);
    expect(urlaub()).not.toContain("Kein Urlaubsantrag wartet"); expect(urlaub()).toContain("Die Anträge konnten nicht geladen werden");
  });
  it("Abwesenheiten : ohne Personen kein « von 0 Kollegen »", () => {
    expect(weg(MA)).toContain("von 2 Kollegen");
    leseFehlerMelden("app:stammdaten", PANNE);
    expect(weg([])).not.toContain("von 0 Kollegen"); expect(weg([])).toContain(LUECKE_TEXT);
  });
});

describe("Einstellungen: was fehlt", () => {
  const zeile = (q, k) => wasFehlt(q).find((x) => x.key === k);
  it("Stammdaten nicht gelesen : fünf Zeilen sagen es, keine sagt « fehlt »", () => {
    for (const k of ["chefTel", "liter", "fuelBudget", "adressen", "startpunkt"]) expect([k, zeile({ sd: null, orte: ["Nord"] }, k).stand]).toEqual([k, "ungelesen"]);
    expect(wasFehlt({ sd: null, orte: ["Nord"] }).filter((x) => /von \d/.test(x.jetzt))).toEqual([]);
  });
  it("gelesen und leer bleibt « fehlt »", () => { expect(zeile({ sd: {}, orte: ["Nord"] }, "adressen").jetzt).toBe("1 von 1 ohne Adresse"); expect(zeile({ sd: {} }, "chefTel").stand).toBe("fehlt"); });
});

it("Stammdaten : ohne gelesene Verwaltung zählt niemand « Funktion fehlt »", () => {
  const t = fs.readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
  for (const n of ["FicheLueckenHinweis", "OnboardingCheckliste"]) expect(t).toMatch(new RegExp(`<${n} sd=\\{sd\\} maFunktionen=\\{[^}]+\\} laedt=\\{!!\\(vwFn\\.laedt\\|\\|vwFn\\.lesefehler\\|\\|vwFn\\.ohneWert\\)\\}`));
});
