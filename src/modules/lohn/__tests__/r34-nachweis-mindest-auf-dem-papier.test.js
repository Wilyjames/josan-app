import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  R34 · DIE 8-H-AUFSTOCKUNG STEHT AUF DEM NACHWEIS (Auftrag 27.10.2026).
//
//  MESSUNG vor dem Fix: zwei Nachtschichten zu 7,5 h netto ab dem Stichtag 22.10.2026,
//  Grundlohn 18 €/h, VMA im Regime „Hinweis“. `nachweisMonat` zählt seit dem
//  22.10 den Boden von 8 h je Tag in „Lohnkosten-Gesamt“ (2 × 0,5 h × 18 € =
//  18,00 €). Das PDF druckte „Lohnkosten-Std. + Zulagen 490,50“, „VMA
//  (Hinweis) 14,00“ und „Lohnkosten-Gesamt 508,50“ — die 18,00 € standen in
//  KEINER Zeile; der Leser konnte das Gesamt nicht nachrechnen.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { nachweisPdfErzeugen } from "../nachweisPdf.js";

const { jsPDF } = await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const NAME = "Zoë O’Neill";
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 18 } } });
const mk = (iso, von, bis, net) => {
  const dt = new Date(iso + "T00:00:00.000Z"); const dow = (dt.getUTCDay() + 6) % 7;
  return { name: NAME, monday: new Date(dt.getTime() - dow * 864e5).toISOString(), tag: dow, funktion: "300 SAS",
    von, bis, net, baustelle: "Mannheim", wirk: statusWirkung(""), date: dt };
};
const n = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, kategorien: [],
  einsaetze: [mk("2026-10-26", "22:00", "06:00", 450), mk("2026-10-27", "22:00", "06:00", 450), mk("2026-10-28", "06:00", "15:00", 510)] });

const zahl = (s) => +String(s).replace(/\./g, "").replace(",", ".");
let zeilen = [];
beforeAll(async () => {
  let bytes = null; const orig = jsPDF.API.save;
  jsPDF.API.save = function () { bytes = this.output("arraybuffer"); return this; };
  try { await nachweisPdfErzeugen(n); } finally { jsPDF.API.save = orig; }
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true }).promise;
  const items = (await (await doc.getPage(1)).getTextContent()).items.filter((i) => i.str.trim());
  // Zeilen des Panels: gleiche y-Höhe, rechts der Mitte
  const byY = {};
  for (const i of items) if (i.transform[4] > 350) (byY[Math.round(i.transform[5])] ||= []).push(i);
  zeilen = Object.values(byY).map((r) => r.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str));
});
const zeile = (re) => zeilen.find((r) => re.test(r[0]));

describe("R34 · Aufstockung 8 h im Lohnkosten-Panel", () => {
  it("die Rechnung hat eine Aufstockung", () => {
    expect(n.lohnkosten.mindest).toBe(18);
    expect(n.lohnkosten.mindestTage).toBe(2);
    expect(nachweisVorlageDaten(n).lohnkosten.mindest).toBe(18);
  });
  it("das PDF druckt die Zeile mit Tagen und Betrag", () => {
    const z = zeile(/^Mindestverg(ü|ue)tung 8 h/);   // 27.10.2026 R3.3 (Merge mit B) : un seul libellé écran = PDF, avec son ü (winAnsiSchuetzen)
    expect(z, JSON.stringify(zeilen)).toBeTruthy();
    expect(zeilen.flat().join(" ")).toContain("(Aufstockung) · 2 Tage");
    expect(zahl(z[z.length - 1])).toBe(18);
  });
  it("Gesamt = Std.+Zulagen + Aufstockung + ausgezahlte VMA, alles aus dem Papier gelesen", () => {
    const std = zahl(zeile(/^Lohnkosten-Std\./).at(-1));
    const mi = zahl(zeile(/^Mindestverg(ü|ue)tung/).at(-1));
    const ges = zahl(zeile(/^Lohnkosten-Gesamt/).at(-1));
    expect(n.lohnkosten.vmaHinweis).toBe(true); // VMA zählt nicht
    expect(Math.round((std + mi) * 100) / 100).toBe(ges);
  });
  it("ohne kurzen Tag keine Zeile (kein 0,00-Eintrag)", () => {
    const m = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, kategorien: [], einsaetze: [mk("2026-10-28", "06:00", "15:00", 510)] });
    expect(m.lohnkosten.mindest || 0).toBe(0);
    expect(nachweisVorlageDaten(m).lohnkosten.mindest || 0).toBe(0);   // 27.10.2026 R3.3 (Merge mit B) : ohne Aufstockung fehlt das Feld ganz (r33-e2) — kein 0,00 auf dem Papier
  });
});
