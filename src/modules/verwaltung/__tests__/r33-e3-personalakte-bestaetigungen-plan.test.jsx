// ============================================================
//  R33 · Etappe 3 — PERSONALAKTE · BESTÄTIGUNGEN: DER PLAN KAM NIE AN.
//
//  `BestaetigungenTab` beurteilt die Version einer Antwort nur mit dem Plan
//  (`weeks`). VerwaltungBereich bekommt `weeks` von App.jsx, gab ihn dem
//  Reiter aber nicht weiter: jede Zeile stand auf „Version nicht geprüft“, und
//  eine bestätigte, DANACH verschobene Schicht las sich in der Akte weiter als
//  „bestätigt“ statt „geändert“ — für jede Rolle, die die Akte öffnet
//  (Verwaltung, QM, GF).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const gesehen = {};
vi.mock("../components/BestaetigungenTab.jsx", () => ({
  default: (p) => { Object.assign(gesehen, p); return null; },
}));
vi.mock("../hooks.js", () => ({ useVerwaltung: () => ({ laedt: false }) }));

const { default: VerwaltungBereich } = await import("../components/VerwaltungBereich.jsx");

const WEEKS = [{ tag: "26.10-01.11.26", monday: "2026-10-26T00:00:00.000Z", blocks: [] }];

describe("R33 E3 · Personalakte · Bestätigungen bekommt den Plan", () => {
  it("VerwaltungBereich reicht `weeks` an den Bestätigungen-Reiter weiter", () => {
    renderToStaticMarkup(createElement(VerwaltungBereich, {
      view: "bestaetigungen", drole: "qm", mitarbeiter: [{ id: "ma-1", name: "Anna Muster" }],
      toast: null, akteur: "QM", weeks: WEEKS }));
    expect(gesehen.weeks).toBe(WEEKS);
  });
});
