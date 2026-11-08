// ============================================================
//  R34 (27.10.2026) · NAMEN MIT ı, ş, ł, ż AUF DEN jsPDF-DOKUMENTEN.
//
//  MESSUNG vor dem Fix (pdfjs-dist liest zurück): Helvetica/WinAnsi kennt
//  diese Zeichen nicht, jsPDF wirft nicht, sondern druckt Müll —
//  „Kılıç Şahin“ → „K1l1ç ^ahin“, „Łukasz Żółć“ → „Aukasz {óB“, „→“ fehlt.
//  Betroffen: Premium-PDF (lib/export/pdf.js), Vorlagen-PDF
//  (lib/dokument/pdf.js), Stundenzettel (lohn/nachweisPdf.js).
//  Regel wie bei den Originalen (werkzeug.js#sicherText): Grundbuchstabe.
// ============================================================
import { describe, it, expect } from "vitest";
import { winAnsiText } from "../winansi.js";
import { pdfBytes } from "../pdf.js";
import { neuesDokument as premium, tabelleBlock } from "../dokument.js";
import { neuesDokument } from "../../dokument/objekt.js";
import { dokumentPdfBytes } from "../../dokument/pdf.js";
import { normSd, statusWirkung } from "../../lohn.js";
import { nachweisMonat } from "../../../modules/lohn/nachweis.js";
import { nachweisPdfErzeugen } from "../../../modules/lohn/nachweisPdf.js";

const { jsPDF } = await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const NAME = "Kılıç Şahin-Łukasz Żółć";
const LESBAR = "Kiliç Sahin-Lukasz Zólc";
const text = async (bytes) => {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true }).promise;
  let t = "";
  for (let p = 1; p <= doc.numPages; p++)
    t += (await (await doc.getPage(p)).getTextContent()).items.map((i) => i.str).join(" ") + "\n";
  return t;
};

describe("R34 · winAnsiText", () => {
  it("Grundbuchstabe statt Müll, Deutsch bleibt unverändert", () => {
    expect(winAnsiText(NAME)).toBe(LESBAR);
    expect(winAnsiText("Ağır → Ende")).toBe("Agir -> Ende");
    const de = "Jürgen Größe € „Zitat“ – D’Alessandro´s";
    expect(winAnsiText(de)).toBe(de);
  });
});

describe("R34 · die drei jsPDF-Renderer drucken den Namen lesbar", () => {
  it("Premium-PDF", async () => {
    const t = await text(await pdfBytes(premium({ titel: "Lohn-Monat", meta: [["Mitarbeiter", NAME]],
      bloecke: [tabelleBlock({ kopf: ["Name"], zeilen: [[NAME]] })], dateiname: "x.pdf" })));
    expect(t).toContain(LESBAR);
    expect(t).not.toMatch(/K1l1|\^ahin|Aukasz|\{ó/);
  });
  it("Vorlagen-PDF (lib/dokument/pdf.js)", async () => {
    const G = { id: "P-R34", version: "V1", titel: "P-Bogen", kopf: [{ feld: "baustelle", label: "BAUSTELLE" }],
      abschnitte: [{ art: "felder", titel: "A", felder: [{ feld: "sa", label: "SA" }] }], unterschriften: [] };
    const D = neuesDokument({ id: "P-r34", vorlage: G.id, vorlageVersion: G.version, akte: "A-1", baustelle: "x",
      felder: { baustelle: { wert: "Gleis 3 → Süd", schicht: "plan", herkunft: "Plan" }, sa: { wert: NAME, schicht: "plan", herkunft: "Plan" } },
      jetzt: "2026-10-27T08:00:00.000Z", erstelltVon: "Anna" });
    const t = await text(await dokumentPdfBytes(G, D, { erstelltAm: "27.10.2026, 09:00" }));
    expect(t).toContain(LESBAR);
    expect(t).toContain("Gleis 3 -> Süd");
  });
  it("Stundenzettel (Nachweis-PDF)", async () => {
    const sd = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 18 } } });
    const dt = new Date("2026-10-05T00:00:00.000Z");
    const n = nachweisMonat({ monat: "2026-10", name: NAME, sd, kategorien: [], einsaetze: [{ name: NAME,
      monday: dt.toISOString(), tag: 0, funktion: "300 SAS", von: "06:00", bis: "14:30", net: 480,
      baustelle: "Kraków Główny", wirk: statusWirkung(""), date: dt }] });
    let bytes = null; const orig = jsPDF.API.save;
    jsPDF.API.save = function () { bytes = this.output("arraybuffer"); return this; };
    try { await nachweisPdfErzeugen(n); } finally { jsPDF.API.save = orig; }
    const t = await text(bytes);
    expect(t).toContain(`Mitarbeiter: ${LESBAR}`);
    expect(t).toContain("Kraków Glówny");
  });
});
