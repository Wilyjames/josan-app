// 13.11.2026 · MAJ-OUVERTURE — die Hand allein ist keine Arbeit ; die Rückkehr von der Kamera schon.
import { describe, it, expect } from "vitest";
import { aktivitaetBewachen, aktivitaetVergessen, saisieLaeuftIrgendwo, saisieOhneHandLaeuft } from "../modules/pwa/neue-version.js";

function ziel() {
  const h = {};
  const document = { visibilityState: "visible", activeElement: null, addEventListener: (t, f) => { h["doc:" + t] = f; } };
  return { h, document, addEventListener: (t, f) => { (h[t] ||= []).push(f); } };
}

describe("13.11 · saisieOhneHandLaeuft", () => {
  const w = ziel();
  aktivitaetBewachen(w);
  it("ein Fingertipp hält das normale Update, nicht das beim Öffnen", () => {
    aktivitaetVergessen();
    for (const f of w.h.pointerdown) f({});
    expect(saisieLaeuftIrgendwo(w.document)).toBe(true);
    expect(saisieOhneHandLaeuft(w.document)).toBe(false);
  });
  it("Rückkehr von der Kamera (Dateifeld) hält auch beim Öffnen", () => {
    aktivitaetVergessen();
    const datei = { target: { tagName: "INPUT", type: "file" } };
    for (const f of w.h.click) f(datei);
    expect(saisieOhneHandLaeuft(w.document)).toBe(true);   // Wahl offen
    w.h["doc:visibilitychange"]();                           // zurück aus der Kamera
    expect(saisieOhneHandLaeuft(w.document)).toBe(true);   // noch geschützt (RUHE_MS)
  });
});
