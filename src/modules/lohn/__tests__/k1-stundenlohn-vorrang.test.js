// ============================================================
//  30.10.2026 · INHABER-AUFTRAG (K1-LOHN-STUNDENLOHN, Ziel r363.4)
//  « ce qui se fait sur stundenlohn doit überschreiben et ce tableau doit
//  pouvoir bien le lire »
//
//  ① die Lesefunktion `stundensatzAm` : „Stundenlöhne“ (gültig ab) überschreibt die alte Matrix ;
//  ② die Lohnrechnung (`rateFor` mit Tag, also Lohn, Nachweis, AZK) nimmt den Stundenlohn ;
//  ③ Rückfall auf die alte Matrix, wenn kein Stundenlohn eingetragen ist ; echte 0 bleibt sichtbar ;
//  ④ ein geschlossener Monat rechnet unverändert ;
//  ⑤ die Matrix zeigt den Satz nach dem Speichern in „Stundenlöhne“ ohne Neuladen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { rateFor, grundlohnAm, satzHerkunft } from "../../../lib/lohn.js";
import { konditionenAnwenden } from "../konditionen.js";
import { LOHN_KONDITIONEN_KEY, LOHN_KONDITIONEN_QK } from "../repository.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const lade = async () => import("../stundensatz.js");

const SA = "150 SA";
const HELFER = "200 HELFER";
const SD = () => ({
  mitarbeiter: [{ id: "ma-a", name: "TEST-A" }, { id: "ma-b", name: "TEST-B" }, { id: "ma-c", name: "TEST-C" }],
  // die ALTE Matrix : ma-a hat eine alte „0“ unter SA und 14 unter HELFER
  loehne: { "ma-a": { std: 15, [SA]: 0, [HELFER]: 14 }, "ma-b": { std: 16, [SA]: 18 }, "ma-c": { std: 15, [HELFER]: 0 } },
  funktionsZusaetze: { 150: 1 },
});
// „Stundenlöhne“ : Grundlohn 17 für ma-a ab 01.09.2026 (September ist geschlossen)
const K = [{ id: "k-a", mitarbeiterId: "ma-a", art: "grundlohn", wert: 17, gueltigAb: "2026-09-01" }];

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); konditionenAnwenden([]); });
afterEach(() => { konditionenAnwenden([]); });

describe("① stundensatzAm — Stundenlohn überschreibt die alte Matrix", () => {
  it("ein datierter Grundlohn schlägt die alte „0“ und den alten festen Satz", async () => {
    const { stundensatzAm } = await lade();
    const s = stundensatzAm(SD(), "ma-a", SA, "2026-10-15", K);
    expect(s.satz).toBe(18);                 // 17 + Zusatz 150 (1)
    expect(s.quelle).toBe("stundenlohn");
    expect(s.geerbt).toBe(true);
    expect(s.alt).toBe(0);
    expect(s.ueberschreibt).toBe(true);
    expect(stundensatzAm(SD(), "ma-a", HELFER, "2026-10-15", K).satz).toBe(17);
    expect(stundensatzAm(SD(), "ma-a", "std", "2026-10-15", K)).toMatchObject({ satz: 17, quelle: "stundenlohn", alt: 15 });
  });
  it("die Abweichungsliste nennt Mitarbeiter, Funktion, alt → Stundenlohn (nur lesend)", async () => {
    const { stundenlohnAbweichungen } = await lade();
    const sd = SD();
    const vorher = JSON.stringify(sd);
    const l = stundenlohnAbweichungen(sd, [SA, HELFER], "2026-10-15", K);
    expect(l).toEqual([
      { maId: "ma-a", name: "TEST-A", funktion: "Std.", alt: 15, neu: 17, gueltigAb: "2026-09-01" },
      { maId: "ma-a", name: "TEST-A", funktion: SA, alt: 0, neu: 18, gueltigAb: "2026-09-01" },
      { maId: "ma-a", name: "TEST-A", funktion: HELFER, alt: 14, neu: 17, gueltigAb: "2026-09-01" },
    ]);
    expect(JSON.stringify(sd)).toBe(vorher);
  });
});

describe("② die Lohnrechnung nimmt den Stundenlohn", () => {
  it("rateFor/satzHerkunft am Tag (Lohn-Monat, Nachweis, DATEV) : 18 statt der alten 0", () => {
    konditionenAnwenden(K);
    expect(rateFor(SD(), "ma-a", SA, "2026-10-15")).toBe(18);
    expect(rateFor(SD(), "ma-a", HELFER, "2026-10-15")).toBe(17);
    expect(satzHerkunft(SD(), "ma-a", SA, "2026-10-15")).toMatchObject({ satz: 18, art: "zusammengesetzt", grund: 17 });
    expect(grundlohnAm(SD(), "ma-a", "2026-10-15")).toBe(17);   // AZK/Nachweis-Grundlohn
  });
});

describe("③ Rückfall auf die alte Matrix ohne Eintrag", () => {
  it("ohne Stundenlohn gilt die alte Matrix, auch ihre echte 0 — markiert, nicht versteckt", async () => {
    const { stundensatzAm, matrixZelle } = await lade();
    konditionenAnwenden(K);
    expect(rateFor(SD(), "ma-b", SA, "2026-10-15")).toBe(18);
    expect(stundensatzAm(SD(), "ma-b", SA, "2026-10-15", K)).toMatchObject({ satz: 18, quelle: "matrix", ueberschreibt: false });
    expect(rateFor(SD(), "ma-c", HELFER, "2026-10-15")).toBe(0);
    expect(matrixZelle(SD(), "ma-c", HELFER, "2026-10-15", K)).toMatchObject({ text: "0 €", klasse: "satz-null", quelle: "matrix" });
    expect(matrixZelle(SD(), "ma-c", SA, "2026-10-15", K)).toMatchObject({ text: "16 (Std.)", klasse: "satz-geerbt" });
    expect(matrixZelle({ mitarbeiter: [], loehne: {} }, "x", SA, "2026-10-15", K)).toMatchObject({ text: "·", klasse: "satz-leer" });
  });
});

describe("④ ein geschlossener Monat rechnet unverändert", () => {
  it("September (geschlossen, vor dem Stichtag) : die alte 0 bleibt ; Oktober (offen) : der Stundenlohn", async () => {
    const { stundenlohnVorrangMonate, STUNDENLOHN_VORRANG_AB } = await lade();
    konditionenAnwenden(K);
    expect(STUNDENLOHN_VORRANG_AB).toBe("2026-10-01");
    expect(rateFor(SD(), "ma-a", SA, "2026-09-15")).toBe(0);
    expect(rateFor(SD(), "ma-a", SA, "2026-10-15")).toBe(18);
    const m = stundenlohnVorrangMonate({ sd: SD(), funktionen: [SA, HELFER], monate: ["2026-09", "2026-10", "2026-11"],
      geschlossen: ["2026-09"], konditionen: K });
    expect(m).toEqual({ offen: ["2026-10", "2026-11"], geschlossenGeschuetzt: ["2026-09"], geschlossenGetroffen: [] });
  });
});

describe("⑤ die Matrix zeigt den Satz nach dem Speichern, ohne Neuladen", () => {
  it("derselbe Store wie der Editor : nach dem Speichern rechnet die Matrix neu", async () => {
    const { default: StundensatzMatrix } = await import("../components/StundensatzMatrix.jsx");
    const sd = SD();
    const zeig = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(StundensatzMatrix, { sd, datum: "2026-10-15" })));
    queryClient.setQueryData(LOHN_KONDITIONEN_QK, []);
    const vorher = zeig();
    expect(vorher).toMatch(/data-lbl="150 SA" title="[^"]*" data-quelle="matrix">18</);
    // „Stundenlöhne“ speichert (state:lohnkonditionen) und invalidiert LOHN_KONDITIONEN_QK
    await sSet(LOHN_KONDITIONEN_KEY, [{ id: "k-b", mitarbeiterId: "ma-b", art: "grundlohn", wert: 20, gueltigAb: "2026-10-01" }]);
    await queryClient.invalidateQueries({ queryKey: LOHN_KONDITIONEN_QK });
    await queryClient.refetchQueries({ queryKey: LOHN_KONDITIONEN_QK });
    const nachher = zeig();
    expect(nachher).toMatch(/data-lbl="150 SA" title="[^"]*" data-quelle="stundenlohn">21 \(Std\.\)</);
    expect(nachher).toMatch(/data-lbl="Std\." title="[^"]*" data-quelle="stundenlohn">20</);
  });
  it("Konditionen montiert die Matrix aus `matrixZelle`, nicht mehr `sd.loehne` roh", () => {
    const LB = lies("../components/LohnBereich.jsx");
    const tabelle = LB.slice(LB.indexOf("{/* Stundensätze je Funktion */}"), LB.indexOf("{/* Zuschlag-Sätze */}"));
    expect(tabelle).toContain("<StundensatzMatrix sd={sd}");
    expect(tabelle).toContain("<StundensatzAbweichungen sd={sd} />");
    expect(tabelle).not.toContain("satzText(L[f]");
  });
});
