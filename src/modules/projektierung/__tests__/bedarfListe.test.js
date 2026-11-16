// 16.11.2026 · PROJEKTIERUNG · MATERIAL- UND PERSONALBEDARF (ordre du propriétaire). Plan inventé, aucun nom de personne.
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, planVon } from "../dossier.js";
import { bedarfVon as materialVon } from "../bedarf.js";
import { bedarfVon as personalVon } from "../besetzung.js";
import { bedarfListen, personalCsv } from "../dossierPdfTeile.js";
import { TEIL, bedarfPdf, dossierPdfBericht, teileVon } from "../dossierPdf.js";
import { schulfall } from "./siplaFixture.js";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const { BedarfKurz } = await import("../components/ProjektierungBereich.jsx");

const { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream } = pdfLib;
const dossier = dossierAnlegen({ id: "d-b", modell: siplaModell(schulfall()), datei: null, akteur: { id: "p", name: "Planer" }, zeit: "2026-11-16T10:00:00Z" }).dossier;
const plan = planVon(dossier, { haus: {} });

async function texte(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().flatMap((page) => {
    const c = page.node.Contents();
    const stroeme = c instanceof PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c];
    const roh = stroeme.map((s) => Buffer.from(s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getUnencodedContents()).toString("latin1")).join("\n");
    return [...roh.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map((m) => Buffer.from(m[1], "hex").toString("latin1"));
  }).join(" ");
}

describe("Material- und Personalbedarf", () => {
  const material = materialVon(plan, { optionen: {}, modell: dossier.modell });
  const personal = personalVon(plan);
  const l = bedarfListen(personal, material);

  it("die Listen: Personal nach Rolle, Material mit Menge, Einheit, Herkunft", () => {
    expect(l.personal.length).toBeGreaterThan(0);
    for (const r of l.personal) { expect(r.wort).not.toMatch(/_/); expect(r.quelle.length).toBeGreaterThan(5); }
    expect(l.material.length).toBe(material.positionen.length);
    const wg = l.material.find((x) => /Warngeber/.test(x.bezeichnung));
    if (wg) expect(wg.gesamt).toBe(plan.blaetter.reduce((s, b) => s + (b.warngeber && b.stueckliste ? b.stueckliste.warngeber.gesamt : 0), 0) || wg.gesamt);
    expect(personalCsv(personal)).toMatch(/^Personalbedarf je Schicht/);
  });

  it("im Dossier-PDF: eigener Teil, vorhanden und standardmäßig dabei; Text lesbar", async () => {
    expect(teileVon({ dossier, plan }).find((t) => t.teil === TEIL.BEDARF).vorhanden).toBe(true);
    const r = await dossierPdfBericht(pdfLib, { dossier, plan }, { datum: "16.11.2026" });
    expect(r.inhalt.map((x) => x.teil)).toContain(TEIL.BEDARF);
    const t = await texte(r.bytes);
    expect(t).toContain("Personalbedarf je Schicht");
    expect(t).toContain("Materialbedarf");
    expect(t).toContain(l.personal[0].wort);
  });

  it("die Liste allein als PDF", async () => {
    const r = await bedarfPdf(pdfLib, { dossier, plan, bedarf: { material, personal } }, { datum: "16.11.2026" });
    expect(r.dateiname).toMatch(/^Material_und_Personal_/);
    const t = await texte(r.bytes);
    expect(t).toContain("Personalbedarf je Schicht");
    expect(t).not.toContain("Tabelle 3.1");
  });

  it("Übersicht: der Block zeigt Personal und Material", () => {
    const html = renderToStaticMarkup(createElement(BedarfKurz, { bedarf: { material, personal }, onBedarf: () => {} }));
    expect(html).toContain("projektierung-bedarf-uebersicht");
    expect(html).toContain(l.personal[0].wort);
    expect(html).not.toMatch(/undefined|NaN/);
  });
});
