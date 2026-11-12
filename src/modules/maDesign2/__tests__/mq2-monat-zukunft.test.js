// ============================================================
//  09.11 · MA-DESIGN-2c — DÉCISION CHANGÉE par le propriétaire (prod, via A 08.11 23:58Z) : « Stunden : impossible de passer
//  d'un mois à l'autre … doit marcher mois précédent ET suivant, monde réel et vide ». Remplace le n°44 du 08.11 (flèche
//  « Nächster Monat » éteinte sur le mois courant) : avec la liste des seuls mois à heures, le monde réel et le monde vide
//  n'avaient que le mois courant — les deux flèches éteintes.
//   ① rendu SSR du vrai Stunden, monde palette ET monde vide (horloge 09.11.2026) : « Vormonat » et « Nächster Monat »
//      actives, avec leur nom ;
//   ② monatsBereich : suite continue, 11 mois en arrière, le mois suivant, s'étend aux mois à données, bornée à 36 ;
//   ③ sonde navigateur (scripts/css-mobil/ma-stunden-monate.mjs, MA-13 à données + MA-2 sans aucun Einsatz, 390/1440,
//      clair/sombre) : Nov → Okt →
//      Nov → Dez, 0 ;
//   ④ mutants : l'ancienne borne (rien après le mois courant) → « Nächster Monat » éteinte, rouge ; liste des seuls
//      mois à données → monde vide éteint, rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { stundenPalette } from "../seedPalette.stunden.js";
import { monatsBereich } from "../stunden/monate.js";

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const LISTE = "const monate = useMemo(() => monatsBereich(mkNow, [...teil.geleistet, ...teil.geplant].map((e) => monthKey(e.date))), [teil, mkNow]);";
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T10:00:00+01:00")); });
afterAll(() => { vi.useRealTimers(); });

const knopf = (html, wort) => (html.match(new RegExp(`<button[^>]*aria-label="${wort}"[^>]*>`)) || [""])[0];
const rendern = (data) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Stunden, { data, name: "MA-13", befund: null, onUrlaub: () => {} })));
const palette = () => { const w = stundenPalette(); return { weeks: w.weeks, stammdaten: { mitarbeiter: [w.mitarbeiter] } }; };
const leer = () => ({ weeks: [], stammdaten: { mitarbeiter: [] } });

describe("MA-DESIGN-2c · Stunden : mois précédent ET suivant (le propriétaire 09.11)", () => {
  it("① palette et vide : les deux flèches actives sur le mois courant", () => {
    for (const html of [rendern(palette()), rendern(leer())]) {
      const n = knopf(html, "Nächster Monat"); const v = knopf(html, "Vormonat");
      expect(n).not.toBe(""); expect(v).not.toBe("");
      expect(n).not.toContain('disabled=""'); expect(v).not.toContain('disabled=""');
      expect(html).toContain("November 2026");
    }
  });
  it("② monatsBereich : continue, 11 en arrière, le suivant, étendue aux données, bornée", () => {
    const m = monatsBereich("2026-11", []);
    expect(m.length).toBe(13); expect(m[0]).toBe("2025-12"); expect(m.at(-1)).toBe("2026-12");
    expect(monatsBereich("2026-11", ["2025-06", "2027-02"])).toEqual(expect.arrayContaining(["2025-06", "2027-02", "2026-01"]));
    expect(monatsBereich("2026-11", ["2020-01"]).length).toBeLessThanOrEqual(36);
    const z = monatsBereich("2026-11", ["2025-06"]); for (let i = 1; i < z.length; i++) expect(z[i] > z[i - 1]).toBe(true);
    expect(monatsBereich("", [])).toEqual([]);
  });
  it("③ sonde navigateur : Nov → Okt → Nov → Dez, palette et vide, 0", () => {
    const j = json("ma-stunden-monate.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    expect(Object.keys(j.faelle).length).toBe(8);
    for (const f of Object.values(j.faelle)) expect(f.folge).toEqual(["November 2026", "Oktober 2026", "November 2026", "Dezember 2026"]);
  });
  it("④ mutants → rouge", () => {
    expect(STUNDEN).toContain(LISTE);
    const mu = json("ma-stunden-monate-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    // l'ancienne borne : rien après le mois courant
    const alt = monatsBereich("2026-11", []).filter((k) => k <= "2026-11");
    expect(alt.at(-1)).toBe("2026-11");   // le mois courant serait le dernier : « Nächster Monat » éteinte
    expect(alt.at(-1)).not.toBe(monatsBereich("2026-11", []).at(-1));
  });
});
