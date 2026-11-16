// ============================================================
//  REV-KOORDINATION 1111 · R6 (11.11.2026) — die Glocke des NACHGEREICHTEN
//  Anhangs, Profil für Profil.
//
//  R6 : logic.js nannte an dieser Stelle eine Rolle fest (rot in
//  rechte/rollen-inventar-wache). Die Stelle fragt jetzt nur noch das RECHT
//  `berichte_lesen` (roles.js `schreibRollen`, über `berichtLeser`).
//  Regel der Kampagne : das wirksame Recht darf sich für KEIN Profil weiten
//  oder verengen. Der Zug in Prod (coord/train-ecrans-5) schickt die Glocke an
//  `berichtLeser(schreibRechte)` — also an jedes Profil, das Berichte liest.
//    Schalter AUS (Standard) : genau diese Liste, Profil für Profil.
//    Schalter EIN (`koordination:anhang_glocke_wie_bericht`) : genau die
//      Empfänger der Glocke des Berichts selbst (Entscheid 07.10.).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { berichtAnlageNachgereichtNotifs, berichtGemeldetNotifs, berichtLeser } from "../../modules/koordination/logic.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const PROFILE = Object.keys(DROLE_LABEL);
const B = { id: "B1", abteilung: "kraftstoff", titel: "x", periode: "woche", datum: "2026-09-28" };
const A = { dateiId: "f1", dateiName: "a.pdf" };
const an = (l) => l.map((n) => n.an);
// Die Welten : Standard, und Stammdaten, die `berichte_lesen` je EINEM Profil mehr geben.
const WELTEN = [["Standard", null], ...PROFILE.map((p) => ["berichte_lesen + " + p, { berichte_lesen: ["chefin", p] }])];

describe("R6 · Anhang-Glocke : das wirksame Recht bleibt für jedes Profil gleich", () => {
  it("es gibt Profile zu prüfen, darunter das Qualitätsmanagement", () => {
    expect(PROFILE.length).toBeGreaterThan(5);
    expect(PROFILE).toContain("qm");
  });
  for (const [name, sr] of WELTEN) {
    it(`Schalter AUS · ${name} : jedes Profil bekommt die Glocke genau dann, wenn es Berichte liest (wie in Prod)`, () => {
      const empf = an(berichtAnlageNachgereichtNotifs(B, A, sr));
      const leser = berichtLeser(sr);
      for (const p of PROFILE) expect([p, empf.includes("dispo:" + p)]).toEqual([p, leser.includes(p)]);
      expect(empf.length).toBe(leser.length);
    });
    it(`Schalter EIN · ${name} : jedes Profil bekommt sie genau dann, wenn es die Glocke des Berichts bekommt`, () => {
      const empf = an(berichtAnlageNachgereichtNotifs(B, A, sr, { wieBericht: true }));
      const bericht = an(berichtGemeldetNotifs(B, sr));
      for (const p of PROFILE) expect([p, empf.includes("dispo:" + p)]).toEqual([p, bericht.includes("dispo:" + p)]);
      expect(empf.length).toBe(bericht.length);
    });
  }
  it("die Kennung der Glocke trägt Bericht, Stück und Profil — unverändert", () => {
    expect(berichtAnlageNachgereichtNotifs(B, A, null).map((n) => n.id).sort())
      .toEqual(berichtLeser(null).map((r) => `bericht:B1:anlage:f1:${r}`).sort());
  });
});
