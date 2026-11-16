// ============================================================
//  30.10.2026 · W1-d Geld Büro — Bank zu Audit 16-H1, 16-H2, 16-H3
//  (docs/AUDIT-BUSINESS-2026-10-30/16-lohn-buero.md).
//
//  ① H1 Porte: 75 h statt 7,5 h, und 17:00–09:00 (≈ 15 h netto), werden nicht
//     mehr gebucht — weder bei `eintragen` noch bei `bearbeiten`.
//  ② H1/H2 Schirm-Frage (rein): über 10 h, über Mitternacht, schon erfasster
//     Tag, Überlappung werden genannt; ein normaler Tag fragt nichts.
//  ③ H3: ein Stundenlohn-MA mit validierten Stunden ohne Grundlohn steht auf
//     der Prüfliste; Fixgehalt und MA mit Satz nicht.
//  ④ Der Schirm fragt vor dem Speichern und prüft vor dem DATEV-Export.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { bueroRepository, bueroLohnMonat, bueroDatevZeilen, BUERO_KEY } from "../buero.js";
import { bueroRueckfragen, bueroOhneSatzPruefliste, bueroOhneSatzVerweigern, BUERO_STUNDEN_MAX } from "../bueroPlausi.js";

const MA = "ma-w1d-1";
const MB = "ma-w1d-2";
const MONAT = "2026-08";
const SD = { mitarbeiter: [{ id: MA, name: "Test Eins" }, { id: MB, name: "Test Zwei" }],
  loehne: { [MA]: { std: 18 } } };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});

describe("① H1 — die Porte bucht keine unmöglichen Stunden", () => {
  it("75 h (statt 7,5) werden abgelehnt, nichts geschrieben", async () => {
    await expect(bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, stunden: 75, akteur: "Lohnbüro" }))
      .rejects.toThrow(/höchstens 12 h/);
    expect(await sGet(BUERO_KEY, [])).toEqual([]);
  });
  it("vertauschte von/bis 17:00–09:00 (≈ 15 h netto) werden abgelehnt", async () => {
    await expect(bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, von: "17:00", bis: "09:00", akteur: "Lohnbüro" }))
      .rejects.toThrow(/höchstens 12 h/);
  });
  it("genau 12 h gehen, 7,5 h gehen", async () => {
    await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, stunden: BUERO_STUNDEN_MAX, akteur: "Lohnbüro" });
    await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-13`, stunden: 7.5, akteur: "Lohnbüro" });
    expect((await sGet(BUERO_KEY, [])).map((e) => e.stunden)).toEqual([12, 7.5]);
  });
  it("die Korrektur auf 75 h wird abgelehnt, die Zeile bleibt 7,5 h", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, stunden: 7.5, akteur: "Lohnbüro" });
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 75, grund: "Tippfehler", akteur: "Lohnbüro", rolle: "lohn" }))
      .rejects.toThrow(/höchstens 12 h/);
    expect((await sGet(BUERO_KEY, []))[0].stunden).toBe(7.5);
  });
});

describe("② H1/H2 — die Rückfragen vor dem Speichern", () => {
  const codes = (x) => x.map((f) => f.code);
  it("ein normaler Tag fragt nichts", () => {
    expect(bueroRueckfragen({ alt: [], maId: MA, datum: `${MONAT}-12`, von: "08:00", bis: "16:30" })).toEqual([]);
  });
  it("über 10 h fragt nach", () => {
    expect(codes(bueroRueckfragen({ alt: [], maId: MA, datum: `${MONAT}-12`, stunden: 11 }))).toEqual(["ueber10"]);
  });
  it("bis vor von fragt „über Mitternacht?“", () => {
    const f = bueroRueckfragen({ alt: [], maId: MA, datum: `${MONAT}-12`, von: "22:00", bis: "06:00" });
    expect(codes(f)).toEqual(["mitternacht"]);
    expect(f[0].text).toMatch(/über Mitternacht\?/);
  });
  it("schon erfasster Tag: nennt die Stunden; Überlappung wird genannt", () => {
    const alt = [{ id: "a", maId: MA, datum: `${MONAT}-12`, von: "08:00", bis: "12:00", stunden: 4 }];
    const f = bueroRueckfragen({ alt, maId: MA, datum: `${MONAT}-12`, von: "11:00", bis: "15:00" });
    expect(codes(f)).toEqual(["doppelt", "ueberlappung"]);
    expect(f[0].text).toMatch(/schon 4 h erfasst/);
    expect(codes(bueroRueckfragen({ alt, maId: MA, datum: `${MONAT}-12`, von: "13:00", bis: "16:00" }))).toEqual(["doppelt"]);
  });
  it("die Summe am Tag über 10 h fragt auch", () => {
    const alt = [{ id: "a", maId: MA, datum: `${MONAT}-12`, stunden: 8 }];
    expect(codes(bueroRueckfragen({ alt, maId: MA, datum: `${MONAT}-12`, stunden: 4 }))).toEqual(["doppelt", "ueber10"]);
  });
  it("die Korrektur zählt sich selbst nicht; Papierkorb, anderer MA und anderer Tag zählen nicht", () => {
    const alt = [{ id: "a", maId: MA, datum: `${MONAT}-12`, stunden: 8 },
      { id: "b", maId: MA, datum: `${MONAT}-12`, stunden: 2, geloescht: true },
      { id: "c", maId: MB, datum: `${MONAT}-12`, stunden: 8 },
      { id: "d", maId: MA, datum: `${MONAT}-13`, stunden: 8 }];
    expect(bueroRueckfragen({ alt, ohneId: "a", maId: MA, datum: `${MONAT}-12`, stunden: 6 })).toEqual([]);
  });
});

describe("③ H3 — kein MA fehlt still in der DATEV-Büro-Datei", () => {
  it("validierte Stunden ohne Stundenlohn: vorher still weg, jetzt auf der Prüfliste", async () => {
    const a = await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, stunden: 8, akteur: "Lohnbüro" });
    const b = await bueroRepository.eintragen({ maId: MB, datum: `${MONAT}-12`, stunden: 6, akteur: "Lohnbüro" });
    await bueroRepository.pruefen(a.id, "Lohnbüro"); await bueroRepository.pruefen(b.id, "Lohnbüro");
    const liste = await bueroRepository.liste();
    const lohn = bueroLohnMonat(liste, SD, MONAT, {});
    // Der Befund selbst: MB fehlt in den DATEV-Zeilen.
    expect(bueroDatevZeilen(lohn, SD, MONAT).map((z) => z.name)).toEqual(["Test Eins"]);
    const p = bueroOhneSatzPruefliste(lohn, liste, SD, MONAT);
    expect(p.map((x) => [x.maId, x.stunden])).toEqual([[MB, 6]]);
    expect(p[0].text).toMatch(/ohne Stundenlohn/);
    expect(p[0].ziel).toEqual({ view: "loehne", name: "Test Zwei" });
  });
  it("Fixgehalt und nicht validierte Stunden stehen nicht auf der Liste", async () => {
    const b = await bueroRepository.eintragen({ maId: MB, datum: `${MONAT}-12`, stunden: 6, akteur: "Lohnbüro" });
    await bueroRepository.pruefen(b.id, "Lohnbüro");
    await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-13`, stunden: 6, akteur: "Lohnbüro" });
    const liste = await bueroRepository.liste();
    const sd = { ...SD, loehne: {} };
    const konfig = { [MB]: { modus: "fix", fixgehalt: 2000 } };
    expect(bueroOhneSatzPruefliste(bueroLohnMonat(liste, sd, MONAT, konfig), liste, sd, MONAT)).toEqual([]);
  });
  it("der Refus fragt, öffnet die Akte und gibt keine Datei", async () => {
    const offen = [];
    const r = await bueroOhneSatzVerweigern([{ name: "Test Zwei", text: "x", ziel: { view: "loehne", name: "Test Zwei" } }],
      { frage: async () => true, oeffne: (z) => offen.push(z) });
    expect(r).toBe(false);
    expect(offen).toEqual([{ view: "loehne", name: "Test Zwei" }]);
  });
});

describe("④ der Schirm benutzt die Prüfungen", () => {
  const src = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");
  it("Rückfrage vor eintragen und vor bearbeiten, Prüfliste vor dem DATEV-Export", () => {
    expect(src).toMatch(/rueckfrageJa\(bueroRueckfragen\(\{ alt: liste, maId: form\.maId[\s\S]*?bueroRepository\.eintragen\(/);
    expect(src).toMatch(/rueckfrageJa\(bueroRueckfragen\(\{ alt: liste, ohneId: e\.id[\s\S]*?bueroRepository\.bearbeiten\(/);
    expect(src).toMatch(/bueroOhneSatzPruefliste\(buero, liste, sd, monat\)[^\n]*bueroOhneSatzVerweigern/);
  });
});
