// ============================================================
//  11.11.2026 · REVUE lohn (M1.c-lohn2) — les parts ÉCRAN de trois portes de
//  M1.c-lohn1 (bus 20261111T092101Z…01tr et …9lo3) :
//   L-1  NachweisTab : `nachweisQuellenLesen()` rend `unlesbar` (clefs tombées,
//        [] = tout lu). Une source tombée → l'état « fehler » de N-1 : le
//        Stundenzettel ne s'imprime pas en silence, et l'écran NOMME les sources.
//   L-2  SammelFreigabeKnopf : `istFreigegeben` reçoit la ligne de l'homme — une
//        Freigabe PÉRIMÉE (autre Brutto, L-M8) n'est plus comptée « freigegeben ».
//   L-3  BueroKalender : `kalenderVorschlag` reçoit `sd` (fériés calculés).
//  Lignes : aucune décalée dans NachweisTab.jsx (N-0). Données fictives.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import NachweisTab from "../components/NachweisTab.jsx";
import { nachweisQuellenStand, nachweisUnlesbarNamen, NACHWEIS_QUELLEN_TEXT } from "../components/nachweis/schirmRegeln.js";

const lies = (f) => readFileSync(`src/modules/lohn/components/${f}`, "utf8");
const LEER = { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {}, azkKorrekturen: [], azkEinstellungen: [] };
const SD = { mitarbeiter: [{ id: "L2-M01", name: "LOHN2-MA-A", aktiv: true }], zuschlaege: {} };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => { setDemo(false); });

describe("lohn2 · L-1 — une source tombée ne se rend pas « lue et vide »", () => {
  it("la règle", () => {
    expect(nachweisQuellenStand({ data: { ...LEER, unlesbar: [] } })).toBe("gelesen");
    expect(nachweisQuellenStand({ data: LEER })).toBe("gelesen");   // porte d'avant (sans `unlesbar`) : rien ne change
    expect(nachweisQuellenStand({ data: { ...LEER, unlesbar: ["state:antraege"] } })).toBe("fehler");
    expect(nachweisUnlesbarNamen({ unlesbar: ["state:antraege", "state:buero", "x:neu"] })).toBe("Anträge, Büro-Tage, x:neu");
    expect(nachweisUnlesbarNamen({ unlesbar: [] })).toBe("");
    expect(nachweisUnlesbarNamen(undefined)).toBe("");
  });
  it("l'écran : bandeau rouge qui nomme la source, pas de PDF groupé", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["nachweis", "quellen"], { ...LEER, unlesbar: ["state:azkkorrektur"] });
    const m = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(NachweisTab, { einsaetze: [], sd: SD, ist: {}, toast: null, suche: "" })));
    expect(m).toContain('data-testid="nachweis-quellen-fehler"');
    expect(m).toContain(NACHWEIS_QUELLEN_TEXT.fehler);
    expect(m).toContain("AZK-Korrekturen");
    expect(m).not.toContain('data-testid="nachweis-sammel-pdf"');
  });
});

describe("lohn2 · L-2 / L-3 — les écrans passent ce que les portes lisent", () => {
  it("SammelFreigabeKnopf : la ligne de l'homme va à istFreigegeben", () => {
    const q = lies("SammelFreigabeKnopf.jsx");
    expect(q).toContain(".filter((k) => !istFreigegeben(freigaben, monat, k.mitarbeiterId, lohnZeilenVon(lohnRes, k.mitarbeiterId, k.name)[0] || null));");
  });
  it("BueroKalender : kalenderVorschlag reçoit sd", () => {
    expect(lies("BueroKalender.jsx")).toMatch(/kalenderVorschlag\(\{[^}]*feiertage, antraege, vorhandene: eintraege, sd \}\)/);
  });
});
