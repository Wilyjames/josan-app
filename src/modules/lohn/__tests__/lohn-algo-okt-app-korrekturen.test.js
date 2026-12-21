// ============================================================
//  11.11.2026 · LOHN-ALGO-OKT — DREI FEHLER DER APP, GEFUNDEN IM REJEU DER STUNDENZETTEL.
//
//  ① Büro : die Nettostunden wurden OHNE den Tag gerechnet (`netMinutes(von, bis)`) — es galt die Pausenregel
//     von vor dem 01.09.2026 (≥ 5 h → 30 min). Der Stundenzettel : bis 6 h keine Pause (Büro-Sonntag 18–23 = 5 h).
//  ② Schulung (UP) : ein EINZELNER, ausdrücklich datierter Tag am Samstag (Einweisung) fiel weg — nur Werktage.
//  ③ Feiertag : vor dem Eintritt (und nach dem Austritt) gab die App einem Vollzeit 8 h Feiertag.
//
//  MONDE INVENTÉ : « AO-Probe » (keine Person, keine echte Zahl).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1114 } from "../../../lib/lohnSchalter1114.js";
import { normSd, netMinutes } from "../../../lib/lohn.js";
import { bueroNetto } from "../bueroPlausi.js";
import { kategorienAusDaten } from "../nachweis.js";

const ma = { id: "ma-ao-probe", name: "AO-Probe", vertrag: "vollzeit_168" };
const sd = normSd({ mitarbeiter: [ma] });
const feiertage = (sd.zuschlaege && sd.zuschlaege.feiertage) || [];

// P1 P21 (train 41) : les trois corrections sont derrière lohn:algo_okt_1114 (AUS). Ces blocs les jouent AN ;
// le bloc « AUS » en fin de fichier tient la rechnung du gel 39, inchangée.
beforeEach(() => lohnEntscheidSetzen(LOHN_SCHALTER_1114.algoOkt, true));
afterEach(() => lohnEntscheidSetzen(LOHN_SCHALTER_1114.algoOkt, null));

describe("LOHN-ALGO-OKT ① · Büro-Netto mit dem Tag", () => {
  it("18:00–23:00 (5 h) an einem Tag nach dem 01.09.2026 : keine Pause — wie die Porte der Baustelle", () => {
    expect(netMinutes("18:00", "23:00", "2026-10-18")).toBe(300);
    expect(bueroNetto({ von: "18:00", bis: "23:00", datum: "2026-10-18" })).toBe(5);
  });
  it("ohne Tag bleibt die alte Lesart (Rückwärtskompatibilität der Aufrufer ohne Datum)", () => {
    expect(bueroNetto({ von: "18:00", bis: "23:00" })).toBe(4.5);
    expect(bueroNetto({ von: "08:00", bis: "16:30", datum: "2026-10-19" })).toBe(8);
  });
});

describe("LOHN-ALGO-OKT ② · ein einzelner Schulungstag am Wochenende zählt", () => {
  it("Samstag 17.10.2026, 6 h Einweisung : UP 6 h", () => {
    const k = kategorienAusDaten({ monat: "2026-10", ma, sd, feiertage, schulungen: [{ mitarbeiterId: ma.id, von: "2026-10-17", bis: "2026-10-17", stundenProTag: 6 }] });
    expect(k).toEqual([expect.objectContaining({ datum: "2026-10-17", kuerzel: "UP", stunden: 6 })]);
  });
  it("eine Schulung über mehrere Tage zählt weiter nur die Werktage", () => {
    const k = kategorienAusDaten({ monat: "2026-10", ma, sd, feiertage, schulungen: [{ mitarbeiterId: ma.id, von: "2026-10-16", bis: "2026-10-19", stundenProTag: 8 }] });
    expect(k.map((x) => x.datum)).toEqual(["2026-10-16", "2026-10-19"]);
  });
});

describe("LOHN-ALGO-OKT ③ · kein Feiertag außerhalb des Arbeitsverhältnisses", () => {
  it("Vollzeit, Freitag 25.12.2026 nicht gearbeitet : 8 h Feiertag", () => {
    const k = kategorienAusDaten({ monat: "2026-12", ma, sd, feiertage });
    expect(k.filter((x) => x.kuerzel === "Feiertag").map((x) => x.datum)).toEqual(["2026-12-25"]);
  });
  it("Eintritt am 28.12.2026 : kein Feiertag am 25.12. ; Austritt am 24.12.2026 : auch nicht", () => {
    expect(kategorienAusDaten({ monat: "2026-12", ma: { ...ma, eintritt: "2026-12-28" }, sd, feiertage }).filter((x) => x.kuerzel === "Feiertag")).toEqual([]);
    expect(kategorienAusDaten({ monat: "2026-12", ma: { ...ma, austritt: "2026-12-24" }, sd, feiertage }).filter((x) => x.kuerzel === "Feiertag")).toEqual([]);
  });
});

describe("P1 P21 · interrupteur lohn:algo_okt_1114 sur AUS : la rechnung du gel, inchangée", () => {
  beforeEach(() => lohnEntscheidSetzen(LOHN_SCHALTER_1114.algoOkt, false));
  it("Büro 18:00–23:00 avec date : 4,5 h comme avant (le jour n'est pas transmis)", () => {
    expect(bueroNetto({ von: "18:00", bis: "23:00", datum: "2026-10-18" })).toBe(4.5);
  });
  it("Schulung d'un seul samedi : pas de ligne UP", () => {
    const k = kategorienAusDaten({ monat: "2026-10", ma, sd, feiertage, schulungen: [{ mitarbeiterId: ma.id, von: "2026-10-17", bis: "2026-10-17", stundenProTag: 6 }] });
    expect(k).toEqual([]);
  });
  it("Eintritt au 28.12.2026 : le Feiertag du 25.12 reste compté", () => {
    expect(kategorienAusDaten({ monat: "2026-12", ma: { ...ma, eintritt: "2026-12-28" }, sd, feiertage }).filter((x) => x.kuerzel === "Feiertag").map((x) => x.datum)).toEqual(["2026-12-25"]);
  });
});
