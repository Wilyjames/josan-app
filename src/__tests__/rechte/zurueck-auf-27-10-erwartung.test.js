// ============================================================
//  K1-RECHTE-27c · 30.10.2026 — --erwartung : NOMS ET SURCHARGES
//  Auflagen 1 et 2 du GRÜN K1-PRÜFER-Q (#43 6532098963) sur 825a31b4f.
//  Sans base de données (erwartungLesen seul) :
//   ① un nom inconnu (C1.x, journal, schalter) → Exit 1 — attrape la mutation M5
//     (« nom inconnu passé sous silence ») ;
//   ② les noms hérités de Object.prototype (constructor, toString,
//     hasOwnProperty, …) → Exit 1, aussi côté Schalter ; ERWARTET reste intact ;
//   ③ chaque nombre posé est noté comme surcharge (nom, standard, valeur) — la
//     base est ERWARTET, ou NACHHER avec --nachher ; sans --erwartung : aucune.
//  Rouge sur 825a31b4f : ② (« in » accepte les noms hérités) et ③ (aucune
//  surcharge notée). La ligne imprimée et la Prüfsumme : banc voisin -main-pglite.
// ============================================================
import { describe, it, expect } from "vitest";
import { erwartungLesen, ERWARTET, NACHHER } from "../../../scripts/rechte/zurueck-auf-27-10.mjs";

const exitVon = (text, basis) => { try { erwartungLesen(text, basis); return 0; } catch (e) { return e.exit; } };
const GEERBT = ["constructor", "toString", "hasOwnProperty", "valueOf", "isPrototypeOf", "propertyIsEnumerable", "toLocaleString"];

describe("K1-RECHTE-27c · --erwartung : nur eigene Namen, jede Überschreibung vermerkt", () => {
  it("① ein unbekannter Name → Exit 1 (M5)", () => {
    for (const t of ["C1.x=1", "journal=29", "schalter=3", "Entscheide=3", "journalSchirm=13,C1.y=2"]) expect([t, exitVon(t)]).toEqual([t, 1]);
    expect(() => erwartungLesen("C1.x=1")).toThrow(/« C1\.x » gibt es nicht/);
    for (const t of ["journalSchirm=-1", "journalSchirm=1.5", "journalSchirm", "=3"]) expect([t, exitVon(t)]).toEqual([t, 1]);
  });

  it("② geerbte Namen (constructor, toString, hasOwnProperty …) → Exit 1, auch mit --nachher", () => {
    for (const n of GEERBT) {
      expect([n, exitVon(`${n}=5`)]).toEqual([n, 1]);
      expect([n, exitVon(`${n}=0`, NACHHER)]).toEqual([n, 1]);
    }
    expect(Object.keys(ERWARTET.schalter)).toEqual(["C1.c", "C1.b", "C1.d.2", "C1.d.5"]);
    expect(Object.getOwnPropertyNames(ERWARTET.schalter)).toEqual(["C1.c", "C1.b", "C1.d.2", "C1.d.5"]);
  });

  it("③ jede gesetzte Zahl ist als Überschreibung vermerkt (Name, Standard, Wert) ; die Grundlage bleibt", () => {
    const e = erwartungLesen("journalSchirm=13,entscheide=2,C1.c=18");
    // K4-RECHTE-ZURUECK-2 : journalCode ist auf dem Zugkopf b0df45d7a 25 (nicht 29) — K05.4b nimmt 37 Zeilen
    // als Retrait heraus, und lohn|verwaltung.daten_lesen gibt QCM R1 heute schon zurück (FEHLER 69).
    expect([e.journalSchirm, e.entscheide, e.schalter["C1.c"], e.journalCode, e.schalter["C1.b"]]).toEqual([13, 2, 18, 25, 13]);
    expect(e.ueberschrieben).toEqual([
      { name: "journalSchirm", standard: 14, wert: 13 },
      { name: "entscheide", standard: 3, wert: 2 },
      { name: "C1.c", standard: 19, wert: 18 }]);
    expect([ERWARTET.journalSchirm, ERWARTET.entscheide, ERWARTET.schalter["C1.c"]]).toEqual([14, 3, 19]);
    // die Grundlage von --nachher ist 0
    expect(erwartungLesen("journalCode=29", NACHHER).ueberschrieben).toEqual([{ name: "journalCode", standard: 0, wert: 29 }]);
    // ohne --erwartung : nichts überschrieben ; die Form der Erwartung bleibt (kein neuer Schlüssel, JSON wie vorher)
    for (const t of [null, "", " "]) expect(erwartungLesen(t).ueberschrieben).toEqual([]);
    expect(JSON.stringify(erwartungLesen(null))).toBe(JSON.stringify(ERWARTET));
    expect(Object.keys(e)).toEqual(Object.keys(ERWARTET));
  });
});
