// A6-LEITUNG · 23.12.2026 · Los 1 : gleiche Wörter, gleiche Zahlen in den Leitungs-Schirmen. Erfundene Daten.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { letzteBegonneneWochen } from "../../modules/statistik/trendWochen.js";
import { gfAbteilungsKontrolle } from "../../modules/koordination/gfKontrolle.js";
import { gfAbteilungWerkzeuge } from "../../modules/koordination/gfAbteilungSteuerung.js";
import { GfAbteilungLeisteSicht } from "../../modules/koordination/components/GfAbteilungLeiste.jsx";
const APP = readFileSync("src/legacy/App.jsx", "utf8");
const wochen = Array.from({ length: 20 }, (_, i) => ({ monday: new Date(Date.UTC(2026, 8, 7 + 7 * i)).toISOString() }));   // 07.09.2026 … 18.01.2027
const montagVon = (w) => new Date(w.monday);

describe("Trend : letzte 12 Wochen", () => {
  it("endet mit der laufenden Woche, nie in der Zukunft", () => {
    const r = letzteBegonneneWochen(wochen, { jetzt: new Date("2026-12-23T08:00:00Z"), montagVon });
    expect(r).toHaveLength(12);
    expect(r[11].monday.slice(0, 10)).toBe("2026-12-21");
    expect(r[0].monday.slice(0, 10)).toBe("2026-10-05");
  });
  it("Reihenfolge der Anlage egal, Woche ohne Montag fällt weg, leer bleibt leer", () => {
    const r = letzteBegonneneWochen([...wochen].reverse().concat({ monday: null }), { jetzt: new Date("2026-12-23T08:00:00Z"), n: 2, montagVon: (w) => (w.monday ? new Date(w.monday) : null) });
    expect(r.map((w) => w.monday.slice(0, 10))).toEqual(["2026-12-14", "2026-12-21"]);
    expect(letzteBegonneneWochen(null, { montagVon })).toEqual([]);
  });
  it("die Tagesübersicht nimmt diese Wochen für Stunden UND Gewinn", () => {
    expect(APP).not.toContain("data.weeks.slice(-12)");
    expect(APP).toContain("trendPerioden=useMemo(()=>trendWochen.map(");
    expect(APP).toContain("const wks=trendWochen;");
  });
});

describe("Steuerung Koordination : alle Abteilungen und eigene Aufgaben getrennt benannt", () => {
  it("2 überfällig in allen Abteilungen, 0 in dieser : kein doppeltes Wort mehr", () => {
    const { kacheln } = gfAbteilungsKontrolle({ koordination: { aufgabenUeberfaellig: 2, aufgabenBlockiert: 0 } }, null, null);
    const w = gfAbteilungWerkzeuge({ rolle: "teamleiter", kachel: kacheln.find((k) => k.rolle === "teamleiter"), todos: [{ besitzerRolle: "lnb", status: "offen" }], ziele: [], berichte: [] });
    const text = renderToStaticMarkup(createElement(GfAbteilungLeisteSicht, { w })).replace(/<[^>]+>/g, "");
    expect(text).toContain("2 zu klären");
    expect(text).toContain("Überfällig in allen Abteilungen: 2");
    expect(text).toContain("Aufgaben dieser Abteilung: offen 0 · überfällig 0 · blockiert 0");
  });
});

describe("Kosten & Erlöse, Monat", () => {
  it("die Zahl der Baustellen zählt jede Baustelle einmal, nicht je Woche", () => {
    expect(APP).toContain('l="Baustellen in der Periode" v={new Set(rowsB.map(r=>clean(r.title).toLowerCase())).size}');
  });
  it("Ist h sagt, wie viele Einsätze eine erfasste Ist-Zeit haben", () => {
    expect(APP).toContain('{istH.perMA[n].mitIst} {tt("von")} {v.count} {tt("erfasst")}');
  });
});
