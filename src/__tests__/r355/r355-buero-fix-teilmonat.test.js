// ============================================================
//  R355 · 28.10.2026 — F2–F4 : FIXGEHALT IM TEILMONAT, BÜRO-STUNDENKONTO
//  (FRAGE #25 6473960876 ; Inhaber-Entscheid, Koordinator #25 6477849943).
//
//  F2 : Fixgehalt nach Kalendertagen — Tage im Arbeitsverhältnis / Tage des
//       Monats × Fixgehalt ; vor dem Eintritt / nach dem Austritt 0 €
//       (die Lücke buero.js:945-949 : Fixgehalt ohne Blick auf Ein-/Austritt).
//  F3 : fix = Fixgehalt (anteilig) ; das Büro-Stundenkonto (Soll =
//       Arbeitstage × Soll/Tag, Ist = validierte Stunden + Urlaub/Krank/
//       Feiertag mit Soll/Tag, Saldo vorgetragen) wird NUR angezeigt.
//       stunden = wie F0, das Konto zeigt Soll/Ist/Saldo.
//  F4 : Quelle `bueroSoll`. Geschlossene Monate bytegleich (Photo, DATEV).
//  Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import * as B from "../../modules/lohn/buero.js";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const FIX = { o1: { modus: "fix", fixgehalt: 3100 } };
const SD = (patch = {}) => ({ mitarbeiter: [{ id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", ...patch }], loehne: { o1: { std: 20 } }, zuschlaege: { feiertage: [] } });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("F2 · Fixgehalt im Teilmonat nach Kalendertagen", () => {
  it("Eintritt am 16.10. → 16/31 × 3100 = 1600 € ; DATEV 1011 mit demselben Betrag", () => {
    const sd = SD({ eintritt: "2026-10-16" });
    const r = B.bueroLohnMonat([], sd, "2026-10", FIX);
    expect(r.o1).toMatchObject({ fix: true, betrag: 1600 });
    expect(B.bueroDatevZeilen(r, sd, "2026-10")).toEqual([expect.objectContaining({ lohnart: 1011, betrag: 1600 })]);
  });
  it("Austritt am 15.11. → 15/30 × 3000 = 1500 €", () => {
    const r = B.bueroLohnMonat([], SD({ eintritt: "2026-01-01", austritt: "2026-11-15" }), "2026-11", { o1: { modus: "fix", fixgehalt: 3000 } });
    expect(r.o1.betrag).toBe(1500);
  });
  it("vor dem Eintritt und nach dem Austritt : 0 € — keine Zeile, keine DATEV-Zeile", () => {
    const sd = SD({ eintritt: "2026-10-16", austritt: "2026-11-15" });
    expect(B.bueroLohnMonat([], sd, "2026-09", FIX)).toEqual({});
    expect(B.bueroLohnMonat([], sd, "2026-12", FIX)).toEqual({});
    expect(B.bueroDatevZeilen(B.bueroLohnMonat([], sd, "2026-12", FIX), sd, "2026-12")).toEqual([]);
  });
  it("Fixgehalt ohne Eintritt/Austritt (oder ganzer Monat im Arbeitsverhältnis) : unverändert", () => {
    expect(B.bueroLohnMonat([], SD(), "2026-10", FIX).o1.betrag).toBe(3100);
    expect(B.bueroLohnMonat([], SD({ eintritt: "2026-10-01", austritt: "2026-10-31" }), "2026-10", FIX).o1.betrag).toBe(3100);
    expect(B.bueroFixAnteil({ eintritt: "2026-10-16" }, "2026-10")).toBeCloseTo(16 / 31, 10);
  });
  it("Rundung auf den Cent : Eintritt 16.10., 3000 € → 1548,39 €", () => {
    expect(B.bueroLohnMonat([], SD({ eintritt: "2026-10-16" }), "2026-10", { o1: { modus: "fix", fixgehalt: 3000 } }).o1.betrag).toBe(1548.39);
  });
});

describe("F3/F4 · das Büro-Stundenkonto — nur Anzeige", () => {
  const E = (datum, stunden, geprueft = true) => ({ id: datum, maId: "o1", datum, stunden, geprueft });
  // Oktober 2026 : 22 Arbeitstage ; November 2026 : 21 Arbeitstage.
  it("Saldo-Vortrag über 2 Monate : Soll = Arbeitstage × Soll/Tag (bueroSoll), Ist = validierte Stunden + bezahlte Abwesenheit", () => {
    const sd = SD({ eintritt: "2026-10-01" });
    const konfig = { o1: { modus: "stunden", stundenTag: 8 } };
    const eintraege = [E("2026-10-01", 170), E("2026-10-02", 9, false), E("2026-11-02", 160)];
    const antraege = [{ id: "u", typ: "urlaub", status: "genehmigt", maId: "o1", name: "Olga Office", von: "2026-11-23", bis: "2026-11-24" }];
    const k = B.bueroStundenkonto({ sd, maId: "o1", bisMonat: "2026-11", eintraege, antraege, konfig });
    expect(k.map((m) => [m.monat, m.soll, m.ist, m.saldo, m.vortrag, m.stand])).toEqual([
      ["2026-10", 176, 170, -6, 0, -6],
      ["2026-11", 168, 176, 8, -6, 2],
    ]);
  });
  it("F4 : Soll/Tag aus bueroSoll — stundenTag, sonst stundenWoche / 5 ; ohne Soll kein Konto", () => {
    const sd = SD({ eintritt: "2026-10-01" });
    expect(B.bueroStundenkonto({ sd, maId: "o1", bisMonat: "2026-10", konfig: { o1: { stundenWoche: 30 } } })[0].soll).toBe(132);
    expect(B.bueroStundenkonto({ sd, maId: "o1", bisMonat: "2026-10", konfig: { o1: { modus: "fix", fixgehalt: 3100 } } })).toEqual([]);
  });
  it("Teilmonat : Soll zählt nur die Arbeitstage ab dem Eintritt (16.10. → 11 Tage)", () => {
    const k = B.bueroStundenkonto({ sd: SD({ eintritt: "2026-10-16" }), maId: "o1", bisMonat: "2026-10", konfig: { o1: { stundenTag: 8 } } });
    expect(k[0]).toMatchObject({ monat: "2026-10", soll: 88 });
  });
  it("fix : der Saldo hat keine Euro-Wirkung — gleiches Fixgehalt mit Plus- und Minus-Saldo", () => {
    const sd = SD();
    const konfig = { o1: { modus: "fix", fixgehalt: 3100, stundenTag: 8 } };
    const viel = [E("2026-10-01", 250)], wenig = [E("2026-10-01", 10)];
    expect(B.bueroLohnMonat(viel, sd, "2026-10", konfig)).toMatchObject({ o1: { betrag: 3100, fix: true } });
    expect(B.bueroLohnMonat(wenig, sd, "2026-10", konfig).o1.betrag).toBe(3100);
    const k = B.bueroStundenkonto({ sd, maId: "o1", bisMonat: "2026-10", eintraege: viel, konfig });
    expect(k[k.length - 1].saldo).toBe(74);
  });
});

describe("geschlossene Monate bleiben bytegleich (Photo, DATEV wie bisher)", () => {
  it("ein geschlossener Monat mit Photo : Schirm und DATEV lesen die Photo — ein Teilmonat von früher bleibt 3100 €", () => {
    const sd = SD({ eintritt: "2026-10-16" });
    const foto = { lohn: { jeMitarbeiter: [{ maId: "o1", name: "Olga Office", stunden: 0, betrag: 3100, fix: true }] } };
    const r = B.bueroMitFoto(B.bueroLohnMonat([], sd, "2026-10", FIX), foto);
    expect(r.o1).toMatchObject({ betrag: 3100, fix: true });
    expect(B.bueroDatevZeilen(r, sd, "2026-10")).toEqual([expect.objectContaining({ betrag: 3100 })]);
    expect(B.bueroMitFoto({ o1: { betrag: 1600, fix: true } }, null)).toEqual({ o1: { betrag: 1600, fix: true } });
  });
  it("der Schirm legt die Photo über die Rechnung, die Photo beim Schließen bleibt die Rechnung", () => {
    const tab = src("../../modules/lohn/components/BueroTab.jsx");
    expect(tab).toMatch(/bueroMitFoto\(bueroAbwesenheitDazu\(bueroLohnMonat\(liste, sd, monat, bkonfig\)/);
    expect(tab).toMatch(/data-anker="lohn\.buero\.konto"/);
  });
});
