// S1 · 23.12.2026 — lange Listen auf A4 : nichts geht verloren, die Summe steht einmal, keine Zeile wird zerschnitten.
import { describe, it, expect } from "vitest";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { neuesDokument, tabelleBlock, textBlock } from "../dokument.js";
import { pdfBytes } from "../pdf.js";

const seiten = async (dok) => {
  const b = await pdfBytes(dok), pdf = await pdfjs.getDocument({ data: new Uint8Array(b.bytes || b) }).promise, aus = [];
  for (let i = 1; i <= pdf.numPages; i++) aus.push((await (await pdf.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
  return aus;
};
const dok = (querformat, n, lang = "") => neuesDokument({ titel: "Übungsliste", querformat, dateiname: "x", bloecke: [
  tabelleBlock({ titel: "Liste", kopf: ["Nr", "Name", "Bemerkung"], ausrichtung: ["l", "l", "l"], summe: ["GESAMTSUMME", "", ""], zeilen: Array.from({ length: n }, (_, i) => [`Z${i + 1}A`, `Bartholomäus Testmann Übungsberg Platzhalterinski Nummer Z${i + 1}M`, i === 20 && lang ? lang : `Ort Z${i + 1}E`]) })] });

describe("PDF · lange Listen", () => {
  it.each([[false], [true]])("300 Zeilen, querformat %s", async (quer) => {
    const s = await seiten(dok(quer, 300)), alles = s.join(" ");
    expect(s.length).toBeGreaterThan(5);
    expect(s.filter((t) => t.includes("GESAMTSUMME"))).toEqual([s.at(-1)]);
    for (let i = 1; i <= 300; i++) { expect(alles).toContain(`Z${i}A `); const p = s.findIndex((t) => t.includes(`Z${i}A `)); expect(s[p]).toContain(`Z${i}E`); }
    for (const t of s) expect(t).toContain("Bemerkung");
  }, 30000);
  it("eine Zeile höher als eine Seite läuft weiter, ihr Ende fehlt nicht", async () => {
    expect((await seiten(dok(false, 30, "Übungsbemerkung ohne Ende. ".repeat(300) + "ENDEMARKE"))).join(" ")).toContain("ENDEMARKE");
  }, 30000);
  it("kein Tabellenkopf ohne Zeile am Seitenende", async () => {
    for (let n = 48; n < 60; n++) {
      const s = await seiten(neuesDokument({ titel: "Ü", dateiname: "x", bloecke: [textBlock("Zeile\n".repeat(n)), tabelleBlock({ kopf: ["KOPFWORT"], zeilen: [["ERSTEZEILE"]] })] }));
      for (const t of s) if (t.includes("KOPFWORT")) expect([n, t.includes("ERSTEZEILE")]).toEqual([n, true]);
    }
  }, 60000);
  it("die Fortsetzung sagt, wovon die Tabelle handelt; die erste Seite sagt es einmal", async () => {
    const s = await seiten(dok(false, 120)); expect(s.length).toBeGreaterThan(2);
    expect(s[0]).not.toContain("(Fortsetzung)"); for (const t of s.slice(1)) expect(t).toContain("Liste (Fortsetzung)");
    expect((await seiten(neuesDokument({ titel: "Ü", dateiname: "x", bloecke: [tabelleBlock({ kopf: ["K"], zeilen: Array.from({ length: 90 }, () => ["z"]) })] }))).join(" ")).not.toContain("Fortsetzung");
  }, 30000);
});
