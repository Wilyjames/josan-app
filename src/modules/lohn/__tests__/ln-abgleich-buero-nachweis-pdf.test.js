// globals node : déclarés par eslint.config.js (train 31)
// ============================================================
//  05.11.2026 · LN-ABGLEICH — DER NACHWEIS BÜRO ALS PDF (bueroNachweisPdf.js).
//
//  Inhaber : « tu dois créer selon le document un pdf Nachweis Büro ». Dieselbe Seite und dieselben Daten wie
//  die Excel-Mappe (bueroNachweisModell) ; die Bank liest das PDF mit pdfjs-dist zurück (A4 hoch, eine Seite je
//  Monat, Kopf, Raster mit 999, Krank / Urlaub / Feiertag / UP, AZK, Köpfe, Tageszeilen, Gesamt).
//
//  MONDE INVENTÉ : « LN-Bürokraft » (wie die Excel-Bank), Dezember 2026.
//  Vorschau : LN_BUERO_PDF=/pfad/datei.pdf schreibt das fiktive PDF.
// ============================================================
import { describe, it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import { normSd } from "../../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten } from "../nachweis.js";
import { bueroNachweisPdfZellen, bueroNachweisPdfHerunterladen } from "../bueroNachweisPdf.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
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
const BYTES = await bueroNachweisPdfHerunterladen([N], "Nachweis Büro", { bytes: true });
if (process.env.LN_BUERO_PDF) writeFileSync(process.env.LN_BUERO_PDF, BYTES);
const DOK = await pdfjs.getDocument({ data: new Uint8Array(BYTES), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
const SEITE = await DOK.getPage(1);
const ITEMS = (await SEITE.getTextContent()).items.map((it) => String(it.str || "").trim()).filter(Boolean);
const TEXT = ` ${ITEMS.join(" ").replace(/\s+/g, " ")} `;   // pdfjs kann Nachbarzellen zu einem Stück verbinden : als Wörter lesen
const WOERTER = TEXT.trim().split(" ");

describe("LN-ABGLEICH · Nachweis Büro (PDF) — die Zellen", () => {
  const z = bueroNachweisPdfZellen(N).zellen;
  it("dieselben Werte wie die Excel-Mappe, formatiert wie die Vorlage", () => {
    expect([z.B2, z.F2, z.M2, z.D3, z.M3]).toEqual(["Josan GmbH", "Stundenzettel - Zusammenstellung", "Dezember", MA.name, "2026"]);
    expect(z.I7).toBe("160,00"); expect([z.K5, z.K6]).toEqual(["16,00", "8,00"]);
    expect([z.B11, z.C11, z.D11, z.E11, z.F11, z.G11, z.H11, z.M11]).toEqual(["DI", "01", "999", "8:00", "16:30", "0:30", "8,00", "Büro"]);
    expect([z.D35, z.M35, z.H35]).toEqual(["F", "Feiertag", "8,00"]);
    expect(z.H15).toBeUndefined();   // Samstag : frei, keine 0,00
    expect([z.E72, z.H72, z.I72]).toEqual(["Gesamt", "184,00", "0,00"]);   // 20 Büro-Tage + 2 Urlaub + 1 Feiertag = 23 × 8 h
  });
});

describe("LN-ABGLEICH · Nachweis Büro (PDF) — das Dokument, zurückgelesen", () => {
  it("A4 hoch, eine Seite je Monat", () => {
    expect(String.fromCharCode(...Array.from(BYTES.slice(0, 5)))).toBe("%PDF-");
    expect(DOK.numPages).toBe(1);
    const [, , w, h] = SEITE.view; expect(Math.round(w)).toBe(595); expect(Math.round(h)).toBe(842);
  });
  it("Kopf, Raster der Codes mit 999, Abwesenheiten, AZK", () => {
    for (const t of ["Josan GmbH", "Stundenzettel - Zusammenstellung", "Monat:", "Dezember", "Mitarbeiter:", MA.name, "Jahr:", "2026",
      "100", "150", "175", "200", "225", "300", "325", "400", "425", "999", "Krank", "Urlaub", "Feiertag", "UP",
      "AZK Aufbau (-)", "AZK Abbau (+)", "AZK Vormonat", "AZK NEU"]) expect(TEXT, t).toContain(` ${t} `);
  });
  it("Köpfe, Tageszeilen (999 08:00–16:30, Pause 0:30, 8 h ; U ; F) und Gesamt", () => {
    for (const t of ["Tag", "Datum", "Funktion", "Arbeitstunden", "Baustelle", "VMA", "als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ",
      "DI", "01", "8:00", "16:30", "0:30", "8,00", "Büro", "U", "F", "Gesamt", "184,00", "160,00"]) expect(TEXT, t).toContain(` ${t} `);
    expect(WOERTER.filter((x) => x === "999").length).toBe(21);   // die Raster-Zelle + 20 Büro-Tage
  });
  it("zwei Monate → zwei Seiten", async () => {
    const b = await bueroNachweisPdfHerunterladen([N, N], "x", { bytes: true });
    expect((await pdfjs.getDocument({ data: new Uint8Array(b), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise).numPages).toBe(2);
  });
});
