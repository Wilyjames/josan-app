// ============================================================
//  R33 · 27.10.2026 (Koordinator, Messung der Sitzung Tagesbericht) —
//  « ⇄ TRANSFERIEREN » OHNE SCHREIBRECHT IST AUSGEGRAUT.
//
//  Gemessen : der Teamleiter sah den Knopf in MaterialVerfolgung (Übersicht,
//  offene Positionen, und Baustellen-Bericht), der Klick wurde geschluckt und
//  danach kam die Ablehnung der Tür. Soll — dasselbe Muster wie die
//  Einsatztabelle : ohne schreiben.material sichtbar, aber `disabled`, mit
//  dem Grund im `title`. Mit dem Recht : aktiv, der alte Hinweis.
//  Gerendert, nicht aus der Quelle gelesen.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";

const BAUSTELLE = "R33-B01 Transfer";
const mat = () => ({
  inventar: [{ id: "a1", name: "Absperrbake", kategorie: "absperrung", einheit: "Stück", bestand: 20 }],
  bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: BAUSTELLE,
    empfaenger: "Marek Nowak", wer: "Lager", ts: "2026-10-27T08:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], audit: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
});
const html = (drole, startTab) => renderToStaticMarkup(createElement(MaterialVerfolgung, {
  mat: mat(), weeks: [], mitarbeiter: [], wer: "Prüfer", toast: () => {}, drole, startTab,
}));
const knoepfe = (h) => [...h.matchAll(/<button[^>]*>(?:(?!<\/button>).)*Transferieren<\/button>/g)]
  .map((m) => m[0]).filter((b) => /title="/.test(b));
const disabled = (b) => /\sdisabled=""/.test(b);
const titel = (b) => (b.match(/title="([^"]*)"/) || [])[1];

describe("R33 · ⇄ Transferieren folgt dem Schreibrecht Material", () => {
  for (const tab of ["uebersicht", "bericht"]) {
    it(`${tab} : teamleiter → ausgegraut, mit Hinweis`, () => {
      const k = knoepfe(html("teamleiter", tab));
      expect(k.length, "der Knopf bleibt sichtbar").toBeGreaterThan(0);
      for (const b of k) {
        expect(disabled(b), b).toBe(true);
        expect(titel(b)).toMatch(/Nur lesen — Transferieren braucht das Schreibrecht für Material/);
      }
    });

    for (const drole of ["material", "einsatzleiter"]) {
      it(`${tab} : ${drole} → aktiv`, () => {
        const k = knoepfe(html(drole, tab));
        expect(k.length).toBeGreaterThan(0);
        for (const b of k) {
          expect(disabled(b), b).toBe(false);
          expect(titel(b)).toBe("Auf eine andere Baustelle transferieren");
        }
      });
    }
  }
});
