// ============================================================
//  25.12.2026 — « ohne Baustelle » war negativ (Oktober −24,9 %) : die Statistik zog einbehaltene Stunden des Stundenkontos als Kosten ab.
//  Eine Stunde kostet in dem Monat, in dem sie gearbeitet wird ; Lohn-Monat und DATEV bleiben beim Einbehalten und Auszahlen.
//  Welt wie ln-abgleich-azk-folgemonat.test.js (erfunden) : Minijob 36 h Soll, 15 €, Tage zu 8 h.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkAuszahlungStatistik, azkAuszahlungSumme, azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { azkKostenZeile } from "../azkKosten1225.js";
import { firmenSeaue, mitFirmenKosten, AZK_SEAU } from "../../statistik/firmenkosten.js";

const MA = { id: "ln-b", name: "LN-Bert", vertrag: "geringfuegig_36" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const tage = (montagIso, n = 5) => Array.from({ length: n }, (_, tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${montagIso}-${tag}`, name: MA.name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "LN Musterbahnhof", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
// Aug 40 h · Sep 80 h · Okt 40 h · Nov 8 h, Soll 36 h
const EINS = [...tage("2026-08-03"), ...tage("2026-09-07"), ...tage("2026-09-14"), ...tage("2026-10-05"), ...tage("2026-11-02", 1)];
const MONATE = ["2026-08", "2026-09", "2026-10", "2026-11"];
const kosten = (monate, extra = {}) => azkAuszahlungStatistik({ sd: SD, einsaetze: EINS, monate, ...extra });
const zahlung = (monate) => azkAuszahlungSumme(azkAuszahlungBauer({ sd: SD, einsaetze: EINS, kategorienJeMaFuer: () => new Map() }), monate);

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-10T10:00:00Z")); });
afterAll(() => { vi.useRealTimers(); });

describe("Stundenkonto : Zahlung im Lohn-Monat, keine zweite Kostenstelle in der Statistik", () => {
  it("der Lohn-Monat behält ein und zahlt aus wie bisher", () => {
    expect(zahlung(MONATE).jeMonat).toEqual({ "2026-09": -660, "2026-10": 600, "2026-11": 60 });
  });
  it("die Statistik : je Monat und über alle Monate 0, die Stunden stehen schon auf ihrer Baustelle", () => {
    for (const m of MONATE) expect(kosten([m]).betrag, m).toBe(0);
    expect(kosten(MONATE)).toEqual({ betrag: 0, abbauStunden: 0, jeMonat: {} });
  });
  it("November allein gefragt : der Abbau ist eine im Oktober einbehaltene Stunde, keine neuen Kosten", () => {
    expect(zahlung(["2026-11"]).betrag).toBe(60);
    expect(kosten(["2026-11"]).betrag).toBe(0);
  });
  it("ein von Hand gesetztes Guthaben kostet, wenn es ausgezahlt wird : nur sein Teil", () => {
    const azkKorrekturen = [{ id: "k1", maId: MA.id, monat: "2026-11", stunden: 10, grund: "Übertrag", akteur: "Lohn" }];
    const z = azkAuszahlungSumme(azkAuszahlungBauer({ sd: SD, einsaetze: EINS, kategorienJeMaFuer: () => new Map(), azkKorrekturen }), ["2026-11"]).betrag;
    expect(z).toBe(210);   // 14 h bezahlt : 4 h aus dem Oktober, 10 h gesetzt
    expect(kosten(["2026-11"], { azkKorrekturen })).toEqual({ betrag: 150, abbauStunden: 10, jeMonat: { "2026-11": 150 } });
    expect(kosten(MONATE, { azkKorrekturen }).betrag, "Jahr = Summe der Monate").toBe(150);
  });
  it("« ohne Baustelle » : kein Posten unter 0 mehr, Monat, Quartal, Jahr", () => {
    const arg = { sd: SD, einsaetze: EINS, azk: { merk: {}, azkKorrekturen: [], azkEinstellungen: [] } };
    for (const [periode, anker] of [["monat", "2026-09-15"], ["monat", "2026-10-15"], ["monat", "2026-11-15"], ["quartal", "2026-08-15"], ["jahr", "2026-12-10"]]) {
      const s = firmenSeaue({ ...arg, periode, anker });
      expect(s, `${periode} ${anker}`).not.toHaveProperty(AZK_SEAU);
      expect(Object.values(s).every((x) => x >= 0), `${periode} ${anker}`).toBe(true);
    }
    expect(mitFirmenKosten({ summe: { lohn: 1200, kosten: 1200, gewinn: 0, erloes: 1200 } }, firmenSeaue({ ...arg, periode: "monat", anker: "2026-09-15" })).summe.lohn).toBe(1200);
  });
});

describe("die Regel je Zeile", () => {
  const f = (x) => ({ art: "folgemonat", aufbauStunden: 0, vormonatStunden: 0, abbauStunden: 0, abbauEuro: 0, ...x });
  it("Einbehalt bleibt offen, Auszahlung schließt ihn", () => {
    expect(azkKostenZeile(f({ aufbauStunden: 20 }), 0)).toEqual({ stunden: 0, betrag: 0, offen: 20 });
    expect(azkKostenZeile(f({ vormonatStunden: 15 }), 20)).toEqual({ stunden: 0, betrag: 0, offen: 5 });
  });
  it("Austritt : der Aufbau des Monats geht im selben Monat als Abbau hinaus, ohne Kosten", () => {
    expect(azkKostenZeile(f({ aufbauStunden: 12, abbauStunden: 12, abbauEuro: 180 }), 0)).toEqual({ stunden: 0, betrag: 0, offen: 0 });
  });
  it("alte Regel (vor dem Stichtag) : der bezahlte Abbau zählt wie bisher", () => {
    expect(azkKostenZeile({ abbauStunden: 10, abbauEuro: 150, betrag: 150 }, 0)).toEqual({ stunden: 10, betrag: 150, offen: 0 });
  });
});
