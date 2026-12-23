// S1 · 23.12.2026 — Fahrzeugprotokoll: Namen aus anderen Sprachen und lange Mängel kommen ganz aufs Papier.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { protokollPdfLaden } from "../protokollPdf.js";

let datei = null;
afterEach(() => { if (datei && fs.existsSync(datei)) fs.unlinkSync(datei); });
const lesen = async (p) => {
  datei = await protokollPdfLaden(p);   // unter node legt jsPDF die Datei ins Arbeitsverzeichnis
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(datei)) }).promise, aus = [];
  for (let i = 1; i <= pdf.numPages; i++) aus.push(...(await (await pdf.getPage(i)).getTextContent()).items);
  return aus;
};
describe("Fahrzeugprotokoll als PDF", () => {
  it("Łukasz bleibt lesbar, das Ende eines langen Textes fehlt nicht", async () => {
    const l = await lesen({ id: "p1", art: "uebergabe", kennzeichen: "XX-UE 199", maName: "Łukasz Şahin-Übung", wer: "Muster Fuhrpark", ts: "2026-12-23T10:00:00Z", km: 5, maengel: `${"Kratzer an der Tür. ".repeat(500)}ENDEMARKE`, ort: "Musterstadt" });
    const t = l.map((x) => x.str).join(" ");
    expect(t).toContain("Lukasz Sahin-Übung"); expect(t).toContain("ENDEMARKE"); expect(t).toContain("Musterstadt");
    for (const x of l) if (x.str.trim()) expect(x.transform[5]).toBeGreaterThan(5);   // nichts unter dem Blattrand
  });
});
