// ============================================================
//  r3638 · K1-BAU-MATUX · Punkt 1 — « Artikel draußen » und « Menge draußen ».
//  Der Inhaber versteht den Unterschied nicht (Foto : 1 und 4).
//  ① BEFUND in logic.js : ein Artikel, vier Stück draußen → artikelDraussen 1
//    (Artikelarten), mengeDraussen 4 (Stück gesamt) ; zwei Artikel → 2 / 7.
//  ② Die Kacheln sagen, was sie zählen, mit Untertitel (verfolgungKpis.js),
//    und der Schirm malt genau diese Kacheln.
//  Rot vor dem Bau : verfolgungKpis.js fehlt, der Schirm schreibt die alten Wörter.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { verfolgungKennzahlen } from "../logic.js";
import * as KPI from "../verfolgungKpis.js";

const ici = dirname(fileURLToPath(import.meta.url));
const JSX = readFileSync(join(ici, "..", "components", "MaterialVerfolgung.jsx"), "utf8");
const JETZT = new Date("2026-11-01T08:00:00Z");
const INV = [{ id: "a1", name: "Leitkegel", bestand: 20 }, { id: "a2", name: "Absperrgitter", bestand: 10 }];
const aus = (id, artikelId, menge, baustelle) => ({ id, artikelId, typ: "ausgabe", menge, baustelle, empfaenger: "Test Person", wer: "Lager", ts: "2026-10-31T07:00:00Z" });

describe("① Befund : was die zwei Kacheln zählen (logic.js)", () => {
  it("ein Artikel, vier Stück → Artikelarten 1, Stück 4 (das Foto)", () => {
    const kz = verfolgungKennzahlen(INV, [aus("b1", "a1", 4, "Mannheim Strecke")], [], JETZT, []);
    expect(kz.artikelDraussen).toBe(1);
    expect(kz.mengeDraussen).toBe(4);
  });
  it("zwei Artikel, sieben Stück auf zwei Baustellen → 2 Artikelarten, 7 Stück, 2 Baustellen", () => {
    const kz = verfolgungKennzahlen(INV, [aus("b1", "a1", 4, "Mannheim Strecke"), aus("b2", "a2", 2, "Karlsruhe Gbf"), aus("b3", "a1", 1, "Karlsruhe Gbf")], [], JETZT, []);
    expect(kz.artikelDraussen).toBe(2);
    expect(kz.mengeDraussen).toBe(7);
    expect(kz.baustellenMitMaterial).toBe(2);
  });
});

describe("② die Kacheln sagen, was sie zählen", () => {
  it("klare Wörter und ein Untertitel je Kachel", () => {
    expect(typeof KPI.verfolgungKpiKacheln).toBe("function");
    const k = KPI.verfolgungKpiKacheln({ artikelDraussen: 1, mengeDraussen: 4, baustellenMitMaterial: 1, ueberfaellig: 0 }, {});
    const nach = Object.fromEntries(k.map((x) => [x.id, x]));
    expect(nach.artikel.l).toBe("Artikelarten draußen");
    expect(nach.artikel.v).toBe(1);
    expect(nach.menge.l).toBe("Stück draußen gesamt");
    expect(nach.menge.v).toBe(4);
    for (const x of k) expect(String(x.sub || "").length, x.id).toBeGreaterThan(10);
  });
  it("der Schirm malt diese Kacheln (keine zweite Liste von Wörtern)", () => {
    expect(JSX).toMatch(/verfolgungKpiKacheln\(kz, C\)/);
    expect(JSX).not.toMatch(/<Kpi l="Artikel draußen"/);
    expect(JSX).not.toMatch(/<Kpi l="Menge draußen"/);
    expect(JSX).toMatch(/sub=\{k\.sub\}/);
  });
});
