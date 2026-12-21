// ============================================================
//  17.11.2026 · HF22 — l'outil « Leistungsnachweis drehen » : ce que l'écran pose (rendu statique).
//  Clé éteinte / sans le droit : DateiVorschau, à l'identique. Les gestes : ln-drehen-buehne.test.js (Chromium).
//  Noms inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import DateiVorschau from "../../components/DateiVorschau.jsx";
import LnDateiVorschau, { LnDrehAnsicht, LnDrehKnopf } from "../../modules/ln/components/LnDrehAnsicht.jsx";
import { LN_DREHEN_SCHALTER } from "../../modules/ln/lnDrehen.js";
import { LN_DREH_STIL } from "../../modules/ln/lnDrehenStil.js";
import { dateiOeffnenGeste } from "../../components/dateiAnsicht.js";

const PDF = { name: "ln-scan.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK", fileId: "f-alt" };
const FOTO = { name: "foto.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/4AAQ", fileId: "f-foto" };
const als = (drole) => setVerlaufAkteur(drole ? { name: "Anna Beispiel", drole } : null);
const an = () => _readFromFuerBank({ [LN_DREHEN_SCHALTER]: "an" });
const html = (el) => renderToStaticMarkup(el);
const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

beforeEach(() => { _readFromFuerBank({}); als("lnb"); });
afterEach(() => { _readFromFuerBank({}); als(null); });

describe("HF22 · LnDateiVorschau (rendu)", () => {
  it("clé éteinte : le rendu de DateiVorschau, mot pour mot — PDF et photo ; aucun bouton « Drehen »", () => {
    for (const f of [PDF, FOTO]) {
      const soll = html(h(DateiVorschau, { file: f, name: f.name, onClose: () => {} }));
      expect(html(h(LnDateiVorschau, { file: f, name: f.name, onClose: () => {} }))).toBe(soll);
      expect(soll).not.toContain("ln-drehen");
      expect(html(h(LnDrehKnopf, { file: f }))).toBe("");
    }
  });
  it("clé allumée, profil sans le droit (statistiker, Mitarbeiter, sans profil) ou pièce sans id : DateiVorschau, sans outil", () => {
    an();
    const soll = html(h(DateiVorschau, { file: PDF, name: PDF.name, onClose: () => {} }));
    for (const drole of ["statistiker", "material", "mitarbeiter", null]) {
      als(drole);
      expect(html(h(LnDateiVorschau, { file: PDF, name: PDF.name, onClose: () => {} })), String(drole)).toBe(soll);
      expect(html(h(LnDrehKnopf, { file: PDF })), String(drole)).toBe("");
    }
    als("lnb");
    const ohneId = { ...PDF, fileId: undefined };
    expect(html(h(LnDateiVorschau, { file: ohneId, name: PDF.name, onClose: () => {} }))).toBe(html(h(DateiVorschau, { file: ohneId, name: PDF.name, onClose: () => {} })));
    expect(html(h(LnDrehKnopf, { file: ohneId }))).toBe("");
    expect(html(h(LnDrehKnopf, { file: PDF }))).toContain('data-anker="ln-drehen-oeffnen"');
  });
  it("l'outil : « ↺ 90° », « ↻ 90° », « 180° », « Drehung speichern » éteint tant que rien n'est tourné ; en allemand, sans px en ligne", () => {
    an();
    const foto = html(h(LnDrehAnsicht, { file: FOTO, fileId: "f-foto", onClose: () => {} }));
    for (const t of ["↺ 90°", "↻ 90°", "180°", "Drehung speichern", "Herunterladen", "Liegt der Leistungsnachweis schief? Drehen, dann speichern."]) expect(foto, t).toContain(t);
    expect(foto).toMatch(/data-anker="ln-drehen-speichern" disabled=""/);
    expect(foto).toMatch(/data-anker="ln-drehen-speichern" disabled="" title="Noch nichts gedreht"/);   // S38 : un bouton éteint dit pourquoi
    expect(foto).not.toContain("nicht gespeichert"); expect(foto).not.toContain("Zurücksetzen");
    expect(foto).toContain('role="dialog"'); expect(foto).toContain('aria-label="foto.jpg"');
    const pdf = html(h(LnDrehAnsicht, { file: PDF, fileId: "f-alt", onClose: () => {} }));
    expect(pdf).toContain("PDF wird geladen …");
    const quelle = lies("modules/ln/components/LnDrehAnsicht.jsx");
    expect(quelle).not.toMatch(/style=\{\{/); expect(quelle).not.toMatch(/<select|type="date"/);
    for (const k of ["ln-dreh-leiste", "ln-dreh-inhalt", "ln-dreh-seite", "ln-dreh-knoepfe", "ln-dreh-offen", "ln-dreh-fehler", "ln-dreh-hinweis"]) expect(LN_DREH_STIL, k).toContain("." + k);
  });
  it("la pièce ouverte dit son id (dateiOeffnenGeste), et les quatre aperçus de LN montent l'outil", async () => {
    const stueck = await dateiOeffnenGeste("f-alt", "LN", { lesen: async () => ({ name: "blob", type: "application/pdf", data: PDF.data }) });
    expect(stueck).toEqual({ name: "LN", type: "application/pdf", data: PDF.data, fileId: "f-alt" });
    expect(lies("modules/ln/components/LnManagementView.jsx")).toContain("<LnDateiVorschau file={ansicht.datei}");
    expect(lies("modules/ln/components/LnNachweisListe.jsx")).toContain('import DateiVorschau from "./LnDrehAnsicht.jsx"');
    expect(lies("modules/dateien/components/BaustellenPostfach.jsx")).toContain("<LnDateiVorschau file={vorschau}");
    expect(lies("modules/ln/components/LnPostfach.jsx")).toContain("<LnDrehKnopf file={vorschau}");
  });
});
