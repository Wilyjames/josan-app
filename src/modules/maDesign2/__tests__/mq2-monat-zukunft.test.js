// ============================================================
//  08.11 · MA-DESIGN-2c — inventaire premium n°44 (Stunden, carte nuit) : sur le mois courant, la flèche « Nächster
//  Monat » est ESTOMPÉE (désactivée, avec son motif) — Stunden ne mène pas vers l'avenir (stunden.png). Les mois
//  qui n'ont que des Schichten PLANIFIÉES à venir relèvent du Plan, pas des heures.
//   ① rendu SSR du vrai Stunden (monde palette, horloge 09.11.2026) : « Nächster Monat » désactivée, title « Kein
//      späterer Monat » ; « Vormonat » active ;
//   ② la liste des mois s'arrête au mois courant ;
//   ③ mutant : la borne retirée (les mois planifiés à venir reviennent) → rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { stundenPalette } from "../seedPalette.stunden.js";

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const BORNE = "].filter((m) => m <= mkNow).sort(), [teil, mkNow]);";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T10:00:00+01:00")); });
afterAll(() => { vi.useRealTimers(); });

const knopf = (html, wort) => (html.match(new RegExp(`<button[^>]*aria-label="${wort}"[^>]*>`)) || [""])[0];
const rendern = () => { const w = stundenPalette();
  // la dernière semaine du monde (KW47, planifiée) recopiée en décembre (KW50) : l'avenir ne doit PAS ouvrir de mois
  const kw47 = w.weeks[w.weeks.length - 1];
  const dez = { ...JSON.parse(JSON.stringify(kw47)), tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z" };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
    createElement(Stunden, { data: { weeks: [...w.weeks, dez], stammdaten: { mitarbeiter: [w.mitarbeiter] } }, name: "MA-13", befund: null, onUrlaub: () => {} }))); };

describe("MA-DESIGN-2c · n°44, Stunden ne mène pas vers l'avenir", () => {
  it("① « Nächster Monat » désactivée avec son motif sur le mois courant ; « Vormonat » active", () => {
    const html = rendern();
    const n = knopf(html, "Nächster Monat"); const v = knopf(html, "Vormonat");
    expect(n).toContain('disabled=""'); expect(n).toContain('title="Kein späterer Monat"');
    expect(v).not.toContain('disabled=""');
  });
  it("② la liste des mois s'arrête au mois courant", () => {
    expect(STUNDEN).toContain(BORNE);
  });
  it("③ mutant : la borne retirée → rouge", () => {
    expect(STUNDEN.replace(BORNE, "].sort(), [teil, mkNow]);")).not.toContain(BORNE);
  });
});
