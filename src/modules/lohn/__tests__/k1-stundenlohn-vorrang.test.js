// ============================================================
//  30.10.2026 · INHABER-AUFTRAG (K1-LOHN-STUNDENLOHN, Ziel r363.4)
//  « ce qui se fait sur stundenlohn doit überschreiben et ce tableau doit
//  pouvoir bien le lire »
//
//  ① die Lesefunktion `stundensatzAm` : „Stundenlöhne“ (gültig ab) überschreibt die alte Matrix,
//     und sie sagt dasselbe wie die Lohnrechnung ;
//  ② die Lohnrechnung (`rateFor`/`satzHerkunft`/`grundlohnAm` am Tag : Lohn, Nachweis, AZK) nimmt den Stundenlohn ;
//  ③ Rückfall auf die alte Matrix, wenn kein Stundenlohn eingetragen ist ; echte 0 markiert ;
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
const SI = "100 SI";
// die ALTE Matrix (erfundene Testpersonen)
const SD = () => ({
  mitarbeiter: [{ id: "ma-a", name: "TEST-A" }, { id: "ma-b", name: "TEST-B" }, { id: "ma-c", name: "TEST-C" }],
  loehne: { "ma-a": { std: 15, [SI]: 19.5 }, "ma-b": { std: 16, [SA]: 18 }, "ma-c": { std: 15, [HELFER]: 0 } },
  funktionsZusaetze: { 150: 1 },
});
// „Stundenlöhne“ : ma-a Grundlohn 17 ab 01.10. und fester Satz SI 21 ab 01.10. ; September geschlossen
const K = [
  { id: "k-a", mitarbeiterId: "ma-a", art: "grundlohn", wert: 17, gueltigAb: "2026-10-01" },
  { id: "k-a-si", mitarbeiterId: "ma-a", art: "fest", schluessel: SI, wert: 21, gueltigAb: "2026-10-01" },
];

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); konditionenAnwenden([]); });
afterEach(() => { konditionenAnwenden([]); });

describe("① stundensatzAm — Stundenlohn überschreibt die alte Matrix, wie die Lohnrechnung", () => {
  it("Std., geerbte Funktion und fester Satz kommen aus „Stundenlöhne“", async () => {
    const { stundensatzAm } = await lade();
    expect(stundensatzAm(SD(), "ma-a", "std", "2026-10-15", K)).toMatchObject({ satz: 17, quelle: "stundenlohn", alt: 15, ueberschreibt: true });
    expect(stundensatzAm(SD(), "ma-a", SA, "2026-10-15", K)).toMatchObject({ satz: 18, quelle: "stundenlohn", geerbt: true, ueberschreibt: false });
    expect(stundensatzAm(SD(), "ma-a", SI, "2026-10-15", K)).toMatchObject({ satz: 21, quelle: "stundenlohn", alt: 19.5, ueberschreibt: true });
    konditionenAnwenden(K);
    for (const f of ["std", SA, SI, HELFER]) {
      const ref = f === "std" ? grundlohnAm(SD(), "ma-a", "2026-10-15") : rateFor(SD(), "ma-a", f, "2026-10-15");
      expect(stundensatzAm(SD(), "ma-a", f, "2026-10-15").satz, `${f} : Anzeige = Lohnrechnung`).toBe(ref);
    }
  });
  it("die Abweichungsliste nennt Mitarbeiter, Funktion, alt → Stundenlohn (nur lesend)", async () => {
    const { stundenlohnAbweichungen } = await lade();
    const sd = SD();
    const vorher = JSON.stringify(sd);
    expect(stundenlohnAbweichungen(sd, [SI, SA, HELFER], "2026-10-15", K)).toEqual([
      { art: "ueberschrieben", maId: "ma-a", name: "TEST-A", funktion: "Std.", alt: 15, neu: 17, gueltigAb: "2026-10-01" },
      { art: "ueberschrieben", maId: "ma-a", name: "TEST-A", funktion: SI, alt: 19.5, neu: 21, gueltigAb: "2026-10-01" },
    ]);
    // ein eigener fester Satz OHNE Stundenlohn für die Funktion bleibt — und wird genannt
    const K2 = [K[0]];
    expect(stundenlohnAbweichungen(sd, [SI], "2026-10-15", K2)).toEqual([
      { art: "ueberschrieben", maId: "ma-a", name: "TEST-A", funktion: "Std.", alt: 15, neu: 17, gueltigAb: "2026-10-01" },
      { art: "bleibt", maId: "ma-a", name: "TEST-A", funktion: SI, alt: 19.5, neu: 17, gueltigAb: "2026-10-01" },
    ]);
    expect(JSON.stringify(sd)).toBe(vorher);
  });
});

describe("② die Lohnrechnung nimmt den Stundenlohn (Lohn-Monat, Nachweis, DATEV, AZK-Grundlohn)", () => {
  it("am Tag der Zeile : Grundlohn 17, SA 17+1, SI 21", () => {
    konditionenAnwenden(K);
    expect(grundlohnAm(SD(), "ma-a", "2026-10-15")).toBe(17);
    expect(rateFor(SD(), "ma-a", SA, "2026-10-15")).toBe(18);
    expect(rateFor(SD(), "ma-a", SI, "2026-10-15")).toBe(21);
    expect(satzHerkunft(SD(), "ma-a", SA, "2026-10-15")).toMatchObject({ satz: 18, art: "zusammengesetzt", grund: 17 });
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
  it("September (vor dem Gültig-ab) : die alte Matrix, in Rechnung UND Anzeige", async () => {
    const { stundensatzAm } = await lade();
    konditionenAnwenden(K);
    expect(rateFor(SD(), "ma-a", SI, "2026-09-15")).toBe(19.5);
    expect(grundlohnAm(SD(), "ma-a", "2026-09-15")).toBe(15);
    expect(stundensatzAm(SD(), "ma-a", SI, "2026-09-15", K)).toMatchObject({ satz: 19.5, quelle: "matrix" });
    expect(stundensatzAm(SD(), "ma-a", "std", "2026-09-15", K)).toMatchObject({ satz: 15, quelle: "matrix" });
  });
  it("die Lohnrechnung ist nicht angefasst : lib/lohn.js und konditionen.js tragen den Auftrag nicht", () => {
    expect(lies("../../../lib/lohn.js")).not.toContain("K1-LOHN-STUNDENLOHN");
    expect(lies("../konditionen.js")).not.toContain("K1-LOHN-STUNDENLOHN");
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
    await sSet(LOHN_KONDITIONEN_KEY, [{ id: "k-b", mitarbeiterId: "ma-b", art: "fest", schluessel: SA, wert: 20, gueltigAb: "2026-10-01" },
      { id: "k-b2", mitarbeiterId: "ma-b", art: "grundlohn", wert: 19, gueltigAb: "2026-10-01" }]);
    await queryClient.invalidateQueries({ queryKey: LOHN_KONDITIONEN_QK });
    await queryClient.refetchQueries({ queryKey: LOHN_KONDITIONEN_QK });
    const nachher = zeig();
    expect(nachher).toMatch(/data-lbl="150 SA" title="[^"]*" data-quelle="stundenlohn">20</);
    expect(nachher).toMatch(/data-lbl="Std\." title="[^"]*" data-quelle="stundenlohn">19</);
    expect(nachher).toMatch(/data-lbl="200 HELFER" title="[^"]*" data-quelle="stundenlohn">19 \(Std\.\)</);
  });
  it("Konditionen montiert die Matrix aus `matrixZelle`, nicht mehr `sd.loehne` roh", () => {
    const LB = lies("../components/LohnBereich.jsx");
    const tabelle = LB.slice(LB.indexOf("{/* Stundensätze je Funktion */}"), LB.indexOf("{/* Zuschlag-Sätze */}"));
    expect(tabelle).toContain("<StundensatzMatrix sd={sd}");
    expect(tabelle).toContain("<StundensatzAbweichungen sd={sd} />");
    expect(tabelle).not.toContain("satzText(L[f]");
  });
  it("Lohn-Monat : die Herkunft unter dem Betrag liest den Satz DES TAGES, nicht die alte Matrix", () => {
    const LB = lies("../components/LohnBereich.jsx");
    expect(LB).toContain("const h = satzHerkunft(sd || {}, A.maId, r.funktion, r.date);");
    expect(LB).not.toContain("const h = satzHerkunft(sd || {}, A.maId, r.funktion);");
  });
});
