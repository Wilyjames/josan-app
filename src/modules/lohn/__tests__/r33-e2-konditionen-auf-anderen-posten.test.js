// ============================================================
//  R3.3 · Etappe 2 · Befund 6 (27.10.2026) — Konditionen (datierte
//  Versionen) und die Case « Ausfall (bezahlt): Zuschläge » kamen beim Motor
//  nur beim Start (App.jsx, vorab.lohn) und auf dem schreibenden Posten an.
//  Ein zweiter offener Posten rechnete bis zum Neuladen mit dem alten
//  Barème — zwei Lohn-Monat, zwei Brutto für denselben Mann.
//
//  Jetzt: der Echtzeit-Refresh (App.jsx) reicht beide Schlüssel an
//  lohnMotorNachziehen; das setzt nur, was sich geändert hat, und sagt es —
//  dann (und nur dann) stößt das Schirm-Neurechnen an.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { grundlohnAm, AUSFALL_BEZAHLT_ZUSCHLAEGE, setAusfallBezahltZuschlaege } from "../../../lib/lohn.js";
import { konditionenAnwenden, lohnMotorNachziehen } from "../konditionen.js";

const MA = { id: "r33k-ma", name: "P-R33K", vertrag: "vollzeit_168" };
const SD = Object.freeze({ mitarbeiter: [MA], loehne: { "r33k-ma": { std: 15 } }, zuschlaege: { feiertage: [], regeln: [] }, vertragStunden: {} });
const v = (wert, gueltigAb) => ({ id: `grundlohn--${gueltigAb}`, mitarbeiterId: MA.id, art: "grundlohn", schluessel: "", wert, gueltigAb });

afterEach(() => { konditionenAnwenden(null); setAusfallBezahltZuschlaege(false); });

describe("R3.3 E2 · der Motor zieht fremde Konditionen nach", () => {
  it("eine neue Version vom anderen Posten: gesetzt, und es wird gesagt", () => {
    konditionenAnwenden([]);                                   // Start: keine Version
    expect(grundlohnAm(SD, MA.id, "2026-11-03")).toBe(15);
    expect(lohnMotorNachziehen({ konditionen: [v(16.5, "2026-11-01")] })).toBe(true);
    expect(grundlohnAm(SD, MA.id, "2026-11-03")).toBe(16.5);
  });
  it("dieselbe Liste nochmal (2-Minuten-Netz): nichts, kein Neurechnen", () => {
    konditionenAnwenden([v(16.5, "2026-11-01")]);
    expect(lohnMotorNachziehen({ konditionen: [v(16.5, "2026-11-01")] })).toBe(false);
  });
  it("eine zurückgenommene Version fällt heraus", () => {
    konditionenAnwenden([v(16.5, "2026-11-01")]);
    expect(lohnMotorNachziehen({ konditionen: [{ ...v(16.5, "2026-11-01"), zurueckgenommen: { am: "t", von: "x", grund: "Irrtum" } }] })).toBe(true);
    expect(grundlohnAm(SD, MA.id, "2026-11-03")).toBe(15);
  });
  it("unlesbar (null) ändert nichts", () => {
    konditionenAnwenden([v(16.5, "2026-11-01")]);
    expect(lohnMotorNachziehen({ konditionen: null, konfig: null })).toBe(false);
    expect(grundlohnAm(SD, MA.id, "2026-11-03")).toBe(16.5);
  });
  it("die Case Ausfall: umgeschaltet → true, gleich → false", () => {
    setAusfallBezahltZuschlaege(false);
    expect(lohnMotorNachziehen({ konfig: { ausfallBezahltZuschlaege: true } })).toBe(true);
    expect(AUSFALL_BEZAHLT_ZUSCHLAEGE).toBe(true);
    expect(lohnMotorNachziehen({ konfig: { ausfallBezahltZuschlaege: true } })).toBe(false);
  });
  it("App.jsx: der Echtzeit-Refresh liest beide Schlüssel und rechnet nur bei Änderung neu", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain('lade(LOHN_KONFIG_KEY,v=>{if(lohnMotorNachziehen({konfig:v}))setData(d=>d?{...d,stammdaten:{...d.stammdaten}}:d);},null)');
    expect(app).toContain('lade(LOHN_KONDITIONEN_KEY,v=>{if(lohnMotorNachziehen({konditionen:v}))setData(d=>d?{...d,stammdaten:{...d.stammdaten}}:d);},null)');
    // innerhalb von refresh (nach `const lade=`)
    expect(app.indexOf("lade(LOHN_KONDITIONEN_KEY")).toBeGreaterThan(app.indexOf("const lade=async(k,setter,fb"));
  });
});
