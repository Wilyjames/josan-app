// A6 · 23.12.2026 — les exports ouverts pour de vrai : noms étrangers dans les deux PDF du Fuhrpark, montant jamais coupé
// avant « € », fichier de paie vide annoncé. Données inventées. Rouge avant : « Aukasz », « -12.345,67 » / « € », message vert.
import { describe, it, expect } from "vitest";
import { seiten } from "./_pdfLesen.js";
import { betragGanz } from "../pdf.js";
import { neuesDokument, tabelleBlock } from "../dokument.js";
import { josanPdfBauen } from "../../../modules/fuhrpark/josanPdf.js";
import { protokollPdfLaden } from "../../../modules/fuhrpark/protokollPdf.js";
import { exportText } from "../../../modules/lohn/exportGesagt.js";

const { jsPDF } = await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const NAME = "Łukasz Żółć-Şahin", LESBAR = "Lukasz Zólc-Sahin";
const P = { id: "p1", art: "uebergabe", kennzeichen: "XX-YY 1", maName: NAME, wer: NAME, ts: "2026-12-01T08:00:00.000Z", km: 1200, tank: "voll", ort: "Betrieb" };
const lies = async (bytes) => {
  const d = await pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true, verbosity: 0 }).promise; let t = "";
  for (let i = 1; i <= d.numPages; i++) t += (await (await d.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n";
  return t;
};

describe("Fuhrpark-Protokolle: der Name steht richtig auf dem Papier", () => {
  it("Josan-Formular", async () => {
    const t = await lies((await josanPdfBauen(P, { name: NAME })).output("arraybuffer"));
    expect(t).toContain(LESBAR); expect(t).not.toContain("Aukasz");
  });
  it("Kurzprotokoll", async () => {
    let bytes = null; const orig = jsPDF.API.save;
    jsPDF.API.save = function () { bytes = this.output("arraybuffer"); return this; };
    try { await protokollPdfLaden(P, { name: NAME }); } finally { jsPDF.API.save = orig; }
    const t = await lies(bytes);
    expect(t).toContain(LESBAR); expect(t).not.toContain("Aukasz");
  });
});

describe("Premium-Tabelle: der Betrag bleibt auf einer Zeile", () => {
  it("nur zwischen Ziffer und Einheit wird der Abstand fest", () => {
    expect(betragGanz("-12.345,67 €")).toBe("-12.345,67\u00A0€"); expect(betragGanz("19,5 %")).toBe("19,5\u00A0%");
    expect(betragGanz("Los 14 Ost")).toBe("Los 14 Ost"); expect(betragGanz(7)).toBe(7); expect(betragGanz(null)).toBe(null);
  });
  it("schmale Spalte neben langen Texten: « € » steht neben der Zahl", async () => {
    const lang = "Neubaustrecke Musterhausen-Beispielhausen Los 14 ".repeat(5);
    const s = await seiten(neuesDokument({ titel: "Liste", bloecke: [tabelleBlock({ kopf: ["A", "B", "C", "D", "Brutto"], ausrichtung: ["l", "l", "l", "l", "r"],
      zeilen: [[lang, lang, lang, lang, "-12.345,67 €"]], summe: ["Summe", "", "", "", "-99.912.345,67 €"] })] }));
    const t = s[0].items.map((i) => i.s.replace(/\u00A0/g, " "));
    expect(t).toContain("-12.345,67 €"); expect(t).toContain("-99.912.345,67 €"); expect(t).not.toContain("€");
  });
});

describe("Lange Liste und Antrag", () => {
  it("die Summe steht einmal, am Ende, nicht auf jeder Seite", async () => {
    const s = await seiten(neuesDokument({ titel: "Liste", bloecke: [tabelleBlock({ kopf: ["A", "B"], zeilen: Array.from({ length: 120 }, (_, i) => ["Z" + i, "1"]), summe: ["Gesamtsumme", "120"] })] }));
    expect(s.length).toBeGreaterThan(2); expect(s.map((x) => x.items.filter((i) => i.s === "Gesamtsumme").length)).toEqual([...Array(s.length - 1).fill(0), 1]);
  });
  it("Nachtrags-Antrag: die beantragte Position bleibt markiert, das Unterschriftsfeld ist hoch genug", async () => {
    const { ntAntragDokument } = await import("../../../modules/projekte/export.js");
    const d = ntAntragDokument({ projekt: {}, antrag: { zeilen: [{ nr: "01.01", beantragt: true }, { nr: "01.02" }], summen: {} } });
    const t = (await seiten(d)).flatMap((x) => x.items.map((i) => i.s)); expect(t).toContain("» 01.01"); expect(t).toContain("01.02"); expect(t).toContain("» = mit diesem Antrag beantragt");
    expect(d.bloecke.at(-1).zeilenHoehe).toBeGreaterThanOrEqual(40);
  });
});

describe("Leere Liste", () => {
  it("sagt es in Worten", async () => {
    const s = await seiten(neuesDokument({ titel: "Liste", bloecke: [tabelleBlock({ kopf: ["A", "B", "C"], zeilen: [] })] }));
    const t = s[0].items.map((i) => i.s); expect(t).toContain("Keine Einträge"); expect(t).not.toContain("—");
  });
  it("Verbandbuch: das Datum ist deutsch", async () => {
    const { verbandbuchPdf } = await import("../../../modules/arbeitsunfall/verbandbuchPdf.js");
    const d = await verbandbuchPdf([], { jetzt: new Date("2026-12-23T10:00:00Z"), erzeuge: async () => {} });
    expect(d.meta[0]).toEqual(["Stand", "23.12.2026"]);
  });
});

describe("Lohn: die Meldung sagt, was in der Datei steht", () => {
  const w = (n, d) => ({ gefiltert: true, rows: Array(n).fill({}), ohneFreigabe: Array(d).fill("X") });
  it("leer, teilweise, ganz", () => {
    expect(exportText("PDF exportiert", w(0, 17))).toEqual({ text: "Die Datei ist leer: 0 von 17 freigegeben.", art: "warn" });
    expect(exportText("PDF exportiert", w(3, 4))).toEqual({ text: "PDF exportiert · teilweise — 3 von 7 freigegeben", art: undefined });
    expect(exportText("PDF exportiert", w(7, 0))).toEqual({ text: "PDF exportiert", art: undefined });
  });
});
