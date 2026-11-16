// ============================================================
//  R34 · DER LEISTUNGSNACHWEIS ÜBER ZWEI SEITEN (Auftrag 27.10.2026,
//  „Nachweise PDF … sehr wichtig").
//
//  MESSUNG vor dem Fix — ein voller Oktober, zwei Schichten je Tag,
//  langer Baustellenname, 62 Zeilen, PDF über pdfjs-dist zurückgelesen:
//    · der Fuß „Gesamt" mit den MONATSSUMMEN stand schon unten auf Seite 1,
//      unter der Hälfte der Tage;
//    · Seite 2 sagte weder WER noch WELCHER Monat;
//    · das Lohnkosten-Panel landete auf Seite 2 statt neben der Tabelle;
//    · „Istzeit fehlt" nannte jedes Datum doppelt.
//  Der Test prüft den INHALT der Seiten, nicht nur „wirft nicht".
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisPdfErzeugen } from "../nachweisPdf.js";

const { jsPDF } = await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const NAME = "Hans-Jürgen D’Alessandro-Müller´s Größenwahn-Ötztaler";
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 18 } } });
const einsaetze = [];
for (let t = 1; t <= 31; t++) {
  const dt = new Date(Date.UTC(2026, 9, t));
  const dow = (dt.getUTCDay() + 6) % 7;
  const monday = new Date(dt.getTime() - dow * 864e5).toISOString();
  for (const [von, bis] of [["06:00", "14:00"], ["14:30", "22:30"]])
    einsaetze.push({ name: NAME, monday, tag: dow, funktion: "300 SAS", von, bis, net: 450,
      baustelle: "Ludwigshafen Hbf – Gleis 4 bis 7 Oberleitungserneuerung Süd",
      wirk: statusWirkung(""), date: dt });
}

let seiten = [];
beforeAll(async () => {
  let bytes = null;
  const orig = jsPDF.API.save;
  jsPDF.API.save = function () { bytes = this.output("arraybuffer"); return this; };
  try {
    const n = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze, kategorien: [] });
    expect(n.zeilen).toHaveLength(62);
    await nachweisPdfErzeugen(n, { bereich: "baustelle" });
  } finally { jsPDF.API.save = orig; }
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true }).promise;
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    seiten.push(tc.items.filter((i) => i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width })));
  }
});

const hat = (seite, re) => seite.some((i) => re.test(i.s));

describe("R34 · Nachweis-PDF bei Seitenumbruch", () => {
  it("der Monat läuft über zwei Seiten", () => {
    expect(seiten.length).toBe(2);
  });
  it("das Lohnkosten-Panel steht auf Seite 1, neben der Tabelle", () => {
    expect(hat(seiten[0], /^Lohnkosten-Gesamt$/)).toBe(true);
    expect(hat(seiten[1], /^Lohnkosten-Gesamt$/)).toBe(false);
  });
  it("der Fuß „Gesamt“ steht nur einmal, am Ende", () => {
    expect(hat(seiten[0], /^Gesamt$/)).toBe(false);
    expect(hat(seiten[1], /^Gesamt$/)).toBe(true);
  });
  it("Seite 2 nennt Mitarbeiter und Monat (Umlaute und Apostrophe unverändert)", () => {
    const kopf = seiten[1].find((i) => /Fortsetzung/.test(i.s));
    expect(kopf, "Fortsetzungskopf fehlt").toBeTruthy();
    expect(kopf.s).toContain(`Mitarbeiter: ${NAME}`);
    expect(kopf.s).toContain("Oktober 2026");
  });
  it("der lange Name überschreibt das Feld „Jahr:“ nicht", () => {
    const ma = seiten[0].find((i) => i.s.startsWith("Mitarbeiter:"));
    const jahr = seiten[0].find((i) => i.s.startsWith("Jahr:"));
    expect(ma.s).toBe(`Mitarbeiter: ${NAME}`);
    expect(Math.abs(ma.y - jahr.y)).toBeLessThan(1);
    expect(ma.x + ma.w, "der Name endet vor dem Jahr-Feld").toBeLessThan(jahr.x);
  });
  it("„Istzeit fehlt“ nennt jedes Datum nur einmal", () => {
    const t = seiten.flat().filter((i) => /\d\d\.10\.2026/.test(i.s)).map((i) => i.s).join(" ");
    const daten = t.match(/\d\d\.10\.2026/g) || [];
    expect(daten.length).toBeGreaterThan(0);
    expect(new Set(daten).size).toBe(daten.length);
  });
});
