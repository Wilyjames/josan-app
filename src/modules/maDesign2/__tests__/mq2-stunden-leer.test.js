// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:17Z, recette APRÈS-A) — Stunden, MA sans aucune heure : graphique à zéros et Verlauf
//  presque vide, page de ~1500 px pour « 0:00 h ». Désormais une carte vide compacte ; un MA à heures garde tout.
//   ① rendu SSR du vrai Stunden : monde vide → « Noch keine Stunden » (data-anker ma-stunden-leer), sans « Netto je
//      Woche » ni « Verlauf », « Urlaub & Stundenkonto » gardé ; monde palette (heures) → graphique et Verlauf, sans
//      carte vide ; CSS en jetons ;
//   ② sonde (scripts/css-mobil/ma-stunden-leer.mjs, MA-2 + sverre-morgental vides, MA-13 + enno-sandmark réels,
//      412/1440, clair/sombre) : 0 ; page vide à 412 : 1101 px (avant 1484) ;
//   ③ mutants : la condition retirée → rouge (source et relevé).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { stundenPalette } from "../seedPalette.stunden.js";
import { MQ2_CSS } from "../stil.js";

const SRC = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const BED = "const ganzLeer = !teil.geleistet.length && !teil.geplant.length;";
const TEL = "<>{held}{kpis}{ganzLeer ? leerKarte : <>{balken}{verlauf}</>}{urlaub}</>";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T10:00:00+01:00")); });
afterAll(() => { vi.useRealTimers(); });
const rendern = (data) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Stunden, { data, name: "MA-13", befund: null, onUrlaub: () => {} })));
const palette = () => { const w = stundenPalette(); return { weeks: w.weeks, stammdaten: { mitarbeiter: [w.mitarbeiter] } }; };

describe("MA-DESIGN-2c · Stunden vide : une carte compacte, pas de zéros", () => {
  it("① vide → carte ; palette → graphique et Verlauf ; CSS en jetons", () => {
    const v = rendern({ weeks: [], stammdaten: { mitarbeiter: [] } });
    expect(v).toContain('data-anker="ma-stunden-leer"'); expect(v).toContain("Noch keine Stunden");
    expect(v).not.toContain("Netto je Woche"); expect(v).not.toContain(">Verlauf<"); expect(v).toContain("Urlaub &amp; Stundenkonto");
    const r = rendern(palette());
    expect(r).not.toContain('data-anker="ma-stunden-leer"'); expect(r).toContain("Netto je Woche"); expect(r).toContain(">Verlauf<");
    const regeln = MQ2_CSS.split("\n").filter((z) => z.includes("mx-q-std-leer")).join("\n");
    expect(regeln.length).toBeGreaterThan(0); expect(regeln).not.toMatch(/\d+px|#[0-9a-f]{3,6}\b/i);
  });
  it("② sonde : 0", () => {
    const j = json("ma-stunden-leer.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(16);
    expect(j.faelle["ma-2-412-hell"].seite).toBeLessThanOrEqual(1200);
  });
  it("③ mutants → rouge", () => {
    expect(SRC).toContain(BED); expect(SRC).toContain(TEL);
    expect(SRC.replace(TEL, "<>{held}{kpis}{balken}{verlauf}{urlaub}</>")).not.toContain(TEL);
    const mu = json("ma-stunden-leer-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.faelle["ma-2-412-hell"].fehler).toEqual(expect.arrayContaining(["carte vide absente", "graphique à zéros affiché"]));
  });
});
