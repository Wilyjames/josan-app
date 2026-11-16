// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2) — Z-4, par analogie avec
//  P068-F2 : une frappe illisible ne s'enregistre nulle part.
//  ZahlFeld n'émet que la dernière valeur LISIBLE et crie « Keine gültige
//  Zahl » ; trois écrans à bouton enregistraient ce préfixe :
//    · AzkEinstellungen.jsx   « Ab Monat speichern » (Soll, Grenzen, Startsaldo)
//    · AzkMonatsentscheid.jsx « OK » d'un Entscheid « Teilweise (Stunden) »
//    · BueroPersonal.jsx      « Speichern » (Urlaubsanspruch Tage/Jahr)
//  → bouton grisé avec motif, et la fonction refuse elle-même.
//  Aucun calcul de paie changé : seules des écritures fausses sont empêchées.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { ZAHL_UNLESBAR, zahlUnlesbar } from "../components/zahlLesbar.js";

const lies = (f) => readFileSync(`src/modules/lohn/components/${f}`, "utf8");

describe("lohn2 · Z-4 — une frappe illisible ne s'enregistre pas", () => {
  it("la règle", () => {
    expect(zahlUnlesbar({})).toBe(false);
    expect(zahlUnlesbar({ a: true, b: true })).toBe(false);
    expect(zahlUnlesbar({ a: true, b: false })).toBe(true);
    expect(ZAHL_UNLESBAR).toMatch(/nicht lesbar/);
  });
  for (const [datei, knopf, fn] of [
    ["AzkEinstellungen.jsx", 'data-testid="azk-einstellung-speichern"', "const speichern = async () => {"],
    ["AzkMonatsentscheid.jsx", "data-testid={`${testid}-ok`}", null],
    ["BueroPersonal.jsx", 'className="btn-prim" disabled={laeuft', "const speichern = async () => {"],
  ]) {
    it(`${datei} : chaque ZahlFeld dit s'il est lisible, le bouton se grise`, () => {
      const q = lies(datei);
      const felder = q.match(/<ZahlFeld[\s\S]*?\/>/g) || [];
      expect(felder.length, datei).toBeGreaterThan(0);
      for (const f of felder) expect(f, datei).toContain("onGueltig=");
      const i = q.indexOf(knopf); expect(i, datei).toBeGreaterThan(0);
      const tag = q.slice(i, q.indexOf(">", q.indexOf("{...(unlesbar", i)) + 1);
      expect(tag, datei).toContain("{...(unlesbar ? { disabled: true, title: tt(ZAHL_UNLESBAR) } : {})}");
      if (fn) expect(q.slice(q.indexOf(fn), q.indexOf(fn) + 80), datei).toContain("if (unlesbar) return;");
    });
  }
});
