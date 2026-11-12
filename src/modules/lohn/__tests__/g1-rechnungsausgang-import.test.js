// ============================================================
//  G1 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026) : « Lohn/Büro importe le
//  Rechnungsausgang chaque mois ».
//  ① le geste du module Lohn : même lecteur, même question de remplacement
//    (EXT-05) que FinanzenView ; un « non » n'écrit rien ; un classeur vide
//    est une erreur nommée ;
//  ② le bloc est monté dans l'onglet Büro et App.jsx lui passe le registre ;
//  ③ visible pour Lohn, pas pour le MA ;
//  ④ nourri, le bloc PEINT (état du registre, bouton) ; sans setRechnreg ou pour le MA, il se tait.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { registerEinlesen, darfImportieren } from "../rechnungsausgangImport.js";
import RechnungsausgangImport from "../components/RechnungsausgangImport.jsx";

const rows = (n) => Array.from({ length: n }, (_, i) => ({ nr: "AUDIT-" + (i + 1), anr: "A-" + i, eingNetto: 100 }));
const excel = (r) => ({ leseWorkbook: () => ({}), parseRegister: () => r, geldMeldung: () => null, zeitraumMeldung: () => null });
const jetzt = () => new Date("2026-11-09T08:00:00.000Z");
const data = { weeks: [] };

describe("G1 · le Rechnungsausgang importé par Lohn", () => {
  it("① premier import : écrit, sans question", async () => {
    let gefragt = 0;
    const r = await registerEinlesen({ buffer: null, altReg: { stand: "", rows: [] }, data, frageFn: async () => { gefragt += 1; return true; }, excel: excel(rows(2)), jetzt });
    expect(r.status).toBe("ok");
    expect(r.reg).toEqual({ stand: "2026-11-09T08:00:00.000Z", rows: rows(2) });
    expect(r.meldungen[0][0]).toMatch(/^Register geladen: 2 Rechnungen \(vorher 0\)/);
    expect(gefragt).toBe(0);
  });
  it("① remplacement : la question EXT-05 est posée ; « non » n'écrit rien", async () => {
    let frageObj = null;
    const alt = { stand: "2026-10-01T00:00:00.000Z", rows: rows(3) };
    const r = await registerEinlesen({ buffer: null, altReg: alt, data, frageFn: async (f) => { frageObj = f; return false; }, excel: excel(rows(1)), jetzt });
    expect(frageObj).not.toBeNull();
    expect(r.status).toBe("nein");
    expect(r.reg).toBeUndefined();
  });
  it("① un classeur sans ligne : erreur nommée", async () => {
    const r = await registerEinlesen({ buffer: null, altReg: null, data, frageFn: async () => true, excel: excel([]), jetzt });
    expect(r).toMatchObject({ status: "fehler" });
    expect(r.meldungen[0][0]).toMatch(/Keine Rechnungszeilen erkannt/);
  });
  it("② monté dans l'onglet Büro ; App.jsx passe rechnreg et setRechnreg", () => {
    const lb = fs.readFileSync(path.resolve(process.cwd(), "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
    expect(lb).toMatch(/seg === "buero" && <RechnungsausgangImport [^>]*rechnreg=\{rechnreg\} setRechnreg=\{setRechnreg\}/);
    const app = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).toMatch(/<LohnBereich [^>]*rechnreg=\{props\.rechnreg\} setRechnreg=\{props\.setRechnreg\}/);
  });
  it("③ Lohn voit le bloc, le MA non", () => {
    expect(darfImportieren("lohn")).toBe(true);
    expect(darfImportieren("mitarbeiter")).toBe(false);
  });
  it("④ nourri, le bloc peint ; sans setRechnreg ou pour le MA, il se tait", () => {
    const reg = { stand: "2026-11-09T08:00:00.000Z", rows: rows(4) };
    const html = renderToStaticMarkup(createElement(RechnungsausgangImport, { drole: "lohn", rechnreg: reg, setRechnreg: () => {}, data, toast: () => {} }));
    expect(html).toMatch(/Rechnungsausgang/);
    expect(html).toMatch(/4 Rechnungen/);
    expect(html).toMatch(/type="file"/);
    expect(renderToStaticMarkup(createElement(RechnungsausgangImport, { drole: "lohn", rechnreg: reg, setRechnreg: null, data }))).toBe("");
    expect(renderToStaticMarkup(createElement(RechnungsausgangImport, { drole: "mitarbeiter", rechnreg: reg, setRechnreg: () => {}, data }))).toBe("");
  });
});
