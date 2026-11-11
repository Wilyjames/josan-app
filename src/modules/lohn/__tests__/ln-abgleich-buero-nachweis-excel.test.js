// globals node : déclarés par eslint.config.js (train 31)
// ============================================================
//  04.11.2026 · LN-ABGLEICH (Entscheid 6) — DER NACHWEIS BÜRO, EXCEL, AUF DER VORLAGE DER FIRMA.
//
//  Inhaber : « Cree un nachweis egalement pour le buro… tu prends le template vide dafür ».
//  Die Bank liest die erzeugte Mappe zurück : Seite der Vorlage (Kopf, Raster 100…425/999, Krank /
//  Urlaub / Feiertag / UP, AZK, Köpfe der Zeilen 9–10, Formel =((F-E-G)*24), Summen Zeile 72) und die
//  Werte des Dokuments. Ohne Zuschläge, ohne VMA : die Abrechnung Büro.
//
//  MONDE INVENTÉ : « LN-Bürokraft ».
// ============================================================
import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import { writeFileSync } from "node:fs";
import { normSd } from "../../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten } from "../nachweis.js";
import { bueroNachweisMappe, bueroNachweisModell, bueroTagesZeile, RASTER_CODES } from "../bueroNachweisExcel.js";

const MA = { id: "ln-bk", name: "LN-Bürokraft", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 18 } } });
const MONAT = "2026-12";
const buero = [];
for (let d = 1; d <= 31; d++) {
  const iso = `${MONAT}-${String(d).padStart(2, "0")}`; const wd = new Date(2026, 11, d).getDay();
  if (wd === 0 || wd === 6 || d === 25 || d === 21 || d === 22) continue;
  buero.push({ id: "b" + d, maId: MA.id, datum: iso, von: "08:00", bis: "16:30", stunden: 8, geprueft: true });
}
const antraege = [{ id: "u1", name: MA.name, typ: "urlaub", von: "2026-12-21", bis: "2026-12-22", status: "genehmigt" }];
const KATS = kategorienAusDaten({ monat: MONAT, ma: MA, antraege, buero, feiertage: SD.zuschlaege.feiertage, einsaetze: [], sd: SD });
const N = nachweisMonat({ monat: MONAT, name: MA.name, sd: SD, einsaetze: [], kategorien: KATS, sollStunden: 168, ohneEigenenSoll: false });

describe("LN-ABGLEICH · Nachweis Büro — das Dokument", () => {
  it("Büro-Tage, Urlaub und der Feiertag (Vollzeit) — keine Zuschläge, kein VMA", () => {
    expect(N.zeilen.filter((z) => z.kategorie === "buero").length).toBe(20);
    expect(N.zeilen.filter((z) => z.kategorie === "feiertag").map((z) => z.datum)).toEqual(["2026-12-25"]);
    expect(N.lohnkosten.vma).toBe(0);
    expect(Object.values(N.lohnkosten.zuschlaege).every((z) => z.stunden === 0)).toBe(true);
  });
  it("die Tageszeile : 999 · 08:00 · 16:30 · 0:30 → 8 h ; Urlaub « U », Feiertag « F »", () => {
    expect(bueroTagesZeile({ kategorie: "buero", std: 8, von: "08:00", bis: "16:30" })).toMatchObject({ als: "999", von: 480, bis: 990, pause: 30, ort: "Büro" });
    expect(bueroTagesZeile({ kategorie: "urlaub", std: 8 })).toMatchObject({ als: "U", von: 480, bis: 990, pause: 30 });
    expect(bueroTagesZeile({ kategorie: "feiertag", std: 8 })).toMatchObject({ als: "F", ort: "Feiertag" });
  });
});

describe("LN-ABGLEICH · Nachweis Büro — die Mappe auf der Vorlage", () => {
  const wb = bueroNachweisMappe(ExcelJS, [N]);
  const ws = wb.getWorksheet("12");
  const v = (a) => ws.getCell(a).value;
  it("ein Blatt je Monat (« 12 »), Kopf der Vorlage", () => {
    expect(wb.worksheets.map((w) => w.name)).toEqual(["12"]);
    expect([v("B2"), v("F2"), v("L2"), v("M2"), v("B3"), v("D3"), v("L3"), v("M3")])
      .toEqual(["Josan GmbH", "Stundenzettel - Zusammenstellung", "Monat:", "Dezember", "Mitarbeiter: ", MA.name, "Jahr:", 2026]);
    expect(ws.getCell("F2").font).toMatchObject({ name: "Arial Narrow", size: 8, bold: true });
  });
  it("Raster der Codes (B4..H7) mit 999, Abwesenheiten J4..K7, AZK L4..N7", () => {
    expect([v("B4"), v("B5"), v("B6"), v("B7"), v("D4"), v("D7"), v("F4"), v("F7"), v("H4"), v("H7")]).toEqual([100, 150, 175, 200, 225, 300, 325, 400, 425, 999]);
    expect(v("I7")).toBe(160);   // 20 Büro-Tage × 8 h
    expect([v("J4"), v("J5"), v("J6"), v("J7")]).toEqual(["Krank", "Urlaub", "Feiertag", "UP"]);
    expect([v("K5"), v("K6")]).toEqual([16, 8]);
    expect([v("L4"), v("L5"), v("L6"), v("L7")]).toEqual(["AZK Aufbau (-)", "AZK Abbau (+)", "AZK Vormonat", "AZK NEU"]);
    expect(ws.getCell("J6").fill.fgColor.argb).toBe("FFFF0000");
    expect(ws.getCell("L4").fill.fgColor.argb).toBe("FF00B050");
    expect(RASTER_CODES).toContain(999);
  });
  it("Köpfe 9–10 und ein Tag je Zeile ab 11, Formel =((F-E-G)*24)", () => {
    expect([v("B9"), v("C9"), v("D9"), v("H9"), v("M9"), v("O9")]).toEqual(["Tag", "Datum", "Funktion", "Arbeitstunden", "Baustelle", "VMA"]);
    expect([v("D10"), v("E10"), v("F10"), v("G10"), v("H10"), v("I10"), v("J10"), v("K10"), v("L10")]).toEqual(["als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ"]);
    expect([v("B11"), v("C11"), v("D11"), v("M11")]).toEqual(["DI", 1, "999", "Büro"]);
    expect(v("H11")).toEqual({ formula: "((F11-E11-G11)*24)" });
    expect(v("E11")).toBeCloseTo(8 / 24, 10); expect(v("F11")).toBeCloseTo(16.5 / 24, 10); expect(v("G11")).toBeCloseTo(0.5 / 24, 10);
    expect([v("B35"), v("D35"), v("M35")]).toEqual(["FR", "F", "Feiertag"]);   // 25.12.
    expect([v("D31"), v("M31")]).toEqual(["U", "Urlaub"]);                     // 21.12.
    expect(v("B12")).toBe("MI"); expect(v("D15")).toBeNull();                   // 05.12. Samstag : frei
    expect(ws.getCell("E11").numFmt).toBe("h:mm;@");
  });
  it("Zeile 72 « Gesamt » mit den Summen, Verbindungen der Vorlage", () => {
    expect(v("E72")).toBe("Gesamt");
    expect(v("H72")).toEqual({ formula: "SUM(H11:H71)" });
    expect(v("L72")).toEqual({ formula: "SUM(L11:L71)" });
    const m = ws.model.merges;
    for (const x of ["B2:E2", "F2:J2", "D3:J3", "L4:M4", "D9:G9", "H9:L9", "M9:N10", "M11:N11", "E72:G72"]) expect(m).toContain(x);
  });
  it("das Modell schreibt keine Stunde außerhalb der Tage des Monats", () => {
    const mdl = bueroNachweisModell(N);
    expect(mdl.zeilenBelegt).toBe(31);
    expect(mdl.zellen.B42).toBeUndefined();
  });
  it("(Hilfe) die Mappe lässt sich schreiben", async () => {
    const buf = await wb.xlsx.writeBuffer();
    expect(buf.byteLength).toBeGreaterThan(5000);
    if (process.env.LN_BUERO_XLSX) writeFileSync(process.env.LN_BUERO_XLSX, Buffer.from(buf));   // Vorschau (fiktive Daten)
  });
});
