// ============================================================
//  11.11.2026 · LOHN-ALGO-OKT — DIE REGEL DES STUNDENZETTELS, MOTIV FÜR MOTIV.
//
//  Rejeu aller Stundenzettel 2025/2026 gegen die App (Oktober zuerst). Jeder Fall unten ist ERFUNDEN
//  (keine Person, keine echte Zahl) und spielt EIN Motiv nach, das der Rejeu gefunden hat.
//  Regel : src/modules/lohn/stundenzettelRegel.js.
// ============================================================
import { describe, it, expect } from "vitest";
import * as M from "../stundenzettelRegel.js";
import {
  STUNDENZETTEL_REGELN, ENTSCHEID_OFFEN, ABWEICHUNG_APP, vertragAusStundenzettel, mitZulagen, zeilenCode, zeilenArt,
  stundenzettelPruefen, belegeSammeln,
} from "../stundenzettelRegel.js";

// Diese Datei prüft die Regel der BLÄTTER : sie ist eine Option (`STUNDENZETTEL_REGELN`) ; der Standard der Rechnung ist die
// Produktion (`APP_REGELN`, Datei lohn-algo-okt-optionen.test.js). Jeder Aufruf unten nennt die Regel der Blätter ausdrücklich.
const S = STUNDENZETTEL_REGELN;
const pauseMinuten = (b, g, r = S, d) => M.pauseMinuten(b, g, r, d);
const schichtRechnen = (x, r = S) => M.schichtRechnen(x, r);
const stundenzettelRechnen = (x, r = S) => M.stundenzettelRechnen(x, r);
const azkRechnen = (x, r = S) => M.azkRechnen(x, r);
const abgerechneteStunden = (x, r = S) => M.abgerechneteStunden(x, r);

const VZ = { art: "vollzeit", soll: 168 };
const schicht = (datum, von, bis, pauseMin, als = "100", extra = {}) => ({ datum, als, von, bis, pauseMin, ...extra });

describe("LOHN-ALGO-OKT · Pause und Stunden", () => {
  it("die GESCHRIEBENE Pause gilt, auch 0 ; leer = 0 wie die Formel des Blattes (=((F−E−G)*24))", () => {
    expect(schichtRechnen({ datum: "2026-10-12", von: "06:00", bis: "18:00", pause: null }).std).toBe(12);
    expect(schichtRechnen({ datum: "2026-10-12", von: "18:00", bis: "06:00", pause: 0 }).std).toBe(12);
    expect(schichtRechnen({ datum: "2026-10-12", von: "21:00", bis: "07:45", pause: 45 }).std).toBe(10);   // die App : 60 min → 9,75
    expect(schichtRechnen({ datum: "2026-10-12", von: "08:00", bis: "16:30", pause: 30 }).std).toBe(8);
  });
  it("ohne geschriebene Pause und « pauseLeer: regel » : die Pausenregel (> 6 h 30, > 9 h 45, ≥ 10 h 60)", () => {
    const r = { ...STUNDENZETTEL_REGELN, pauseLeer: "regel" };
    expect(pauseMinuten(6 * 60, null, r)).toBe(0);
    expect(pauseMinuten(6 * 60 + 1, null, r)).toBe(30);
    expect(pauseMinuten(9 * 60, null, r)).toBe(30);
    expect(pauseMinuten(9 * 60 + 15, null, r)).toBe(45);
    expect(pauseMinuten(10 * 60, null, r)).toBe(60);
  });
  it("die Uhrzeit zählt : die Nacht der Zeitumstellung (24.→25.10.2026) hat 8 h wie jede andere", () => {
    expect(schichtRechnen({ datum: "2026-10-24", von: "22:00", bis: "06:30", pause: 30 }).std).toBe(8);
  });
  it("von = bis ist keine 24-h-Schicht : ungültig, die Prüfung nennt die getippten Stunden", () => {
    expect(schichtRechnen({ datum: "2026-10-12", von: "07:00", bis: "07:00", pause: 0 }).gueltig).toBe(false);
    const { fehler } = stundenzettelPruefen({ monat: "2026-10", tage: [schicht("2026-10-12", "07:00", "07:00", 0, "100", { std: 22 })], kopf: {} }, { vertrag: VZ });
    expect(fehler.some((f) => f.art === "OHNE_UHRZEIT" && f.excel === 22)).toBe(true);
  });
});

describe("LOHN-ALGO-OKT · Zuschläge einer Schicht (Vollzeit)", () => {
  it("ÜZ : Netto über 8 h, je Schicht", () => {
    expect(schichtRechnen({ datum: "2026-10-13", von: "07:00", bis: "18:00", pause: 60 }).uez).toBe(2);
    expect(schichtRechnen({ datum: "2026-10-13", von: "08:00", bis: "16:30", pause: 30 }).uez).toBe(0);
  });
  it("NZ : 23–06, Pause nur vom Teil nach Mitternacht, höchstens 6 h ab April 2026", () => {
    expect(schichtRechnen({ datum: "2026-10-12", von: "22:00", bis: "06:30", pause: 30 }).nz).toBe(6);    // ohne Deckel 6,5
    expect(schichtRechnen({ datum: "2026-10-12", von: "21:00", bis: "07:45", pause: 45 }).nz).toBe(6);    // ohne Deckel 6,25
    expect(schichtRechnen({ datum: "2026-10-12", von: "18:00", bis: "06:00", pause: 0 }).nz).toBe(6);     // ohne Deckel 7
    expect(schichtRechnen({ datum: "2026-10-12", von: "20:00", bis: "05:00", pause: 30 }).nz).toBe(5.5);
    expect(schichtRechnen({ datum: "2026-02-10", von: "22:00", bis: "06:30", pause: 30 }).nz).toBe(6.5);  // Februar : noch ohne Deckel
    expect(schichtRechnen({ datum: "2026-10-13", von: "05:00", bis: "13:30", pause: 30 }).nz).toBe(1);    // ohne Mitternacht : keine Pause ab
  });
  it("SZ : Stunden des Sonntags ; über Mitternacht verliert nur der Teil danach die Pause", () => {
    expect(schichtRechnen({ datum: "2026-10-17", von: "22:00", bis: "06:30", pause: 30 }).sz).toBe(6);    // Sa → So
    expect(schichtRechnen({ datum: "2026-10-18", von: "21:00", bis: "05:30", pause: 30 }).sz).toBe(3);    // So → Mo
    expect(schichtRechnen({ datum: "2026-10-18", von: "07:00", bis: "19:00", pause: 60 }).sz).toBe(11);   // So am Tag
  });
  it("FZ : die GANZE Netto-Schicht, die am Feiertag beginnt ; die Vornacht nichts (03.10.2026)", () => {
    expect(schichtRechnen({ datum: "2026-10-03", von: "21:00", bis: "06:00", pause: 30 }).fz).toBe(8.5);
    expect(schichtRechnen({ datum: "2026-10-02", von: "21:00", bis: "06:00", pause: 30 }).fz).toBe(0);
    expect(STUNDENZETTEL_REGELN.feiertage).toContain("2026-06-04");   // Fronleichnam : im Stundenzettel mit FZ bezahlt
  });
  it("ohne Zulagen-Recht : alles 0, die Stunden bleiben", () => {
    const s = schichtRechnen({ datum: "2026-10-17", von: "22:00", bis: "06:30", pause: 30, zulagen: false });
    expect([s.std, s.uez, s.nz, s.sz, s.fz]).toEqual([8, 0, 0, 0, 0]);
  });
});

describe("LOHN-ALGO-OKT · Vertrag", () => {
  it("« Sipo 40 h, Sakra 36 h » : das Forfait des Kopfes, sonst die Funktion (100 → 40, 150/175 → 36)", () => {
    const t = "Geringfügig Beschäftigt (Sipo 40 h, Sakra 36 h)";
    expect(vertragAusStundenzettel(t, 36)).toEqual({ art: "minijob", soll: 36 });
    expect(vertragAusStundenzettel(t, 0, "150")).toEqual({ art: "minijob", soll: 36 });
    expect(vertragAusStundenzettel(t, 0, "100")).toEqual({ art: "minijob", soll: 40 });
    expect(vertragAusStundenzettel("Vollzeit (168)")).toEqual({ art: "vollzeit", soll: 168 });
    expect(vertragAusStundenzettel("Werksstudent mit 80 (168) Stunden/Monat")).toEqual({ art: "werkstudent", soll: 80 });
    expect(vertragAusStundenzettel("")).toBe(null);
  });
  it("Zulagen : Vollzeit ja ; Werkstudent nur mit dem Drapeau je Person ; Minijob/Teilzeit/Extern nie", () => {
    expect(mitZulagen(VZ)).toBe(true);
    expect(mitZulagen({ art: "werkstudent", soll: 80 })).toBe(false);
    expect(mitZulagen({ art: "werkstudent", soll: 80, mitZulagen: true })).toBe(true);
    expect(mitZulagen({ art: "minijob", soll: 40 })).toBe(false);
    expect(mitZulagen(null)).toBe(false);
  });
});

describe("LOHN-ALGO-OKT · der Monat", () => {
  const tage = [
    schicht("2026-10-05", "08:00", "16:30", 30, "300"),
    schicht("2026-10-06", "08:00", "13:00", 0, "300"), schicht("2026-10-06", "14:00", "17:00", 0, "250"),   // 5 h + 3 h : ein VMA
    schicht("2026-10-07", "08:00", "15:00", 30, "300"),                                                       // 6,5 h : kein VMA
    { datum: "2026-10-08", als: "U", von: "08:00", bis: "16:00", pauseMin: 0, std: 8 },
    { datum: "2026-10-09", als: "K", von: "08:00", bis: "16:00", pauseMin: 0, std: 8 },
    { datum: "2026-10-12", als: "UP", std: 6 },
  ];
  it("Zähler je Funktion, Kategorien, VMA je Tag (Summe der Schichten ≥ 8 h)", () => {
    const e = stundenzettelRechnen({ monat: "2026-10", tage, vertrag: VZ });
    expect(e.funktionen).toEqual({ 300: 19.5, 250: 3 });
    expect(e.kategorien).toEqual({ krank: 8, urlaub: 8, feiertag: 0, up: 6 });
    expect(e.std).toBe(44.5);
    expect(e.vma).toBe(16);
    expect(stundenzettelRechnen({ monat: "2026-10", tage, vertrag: { art: "minijob", soll: 40 } }).vma).toBe(0);
  });
  it("Code 999 (Büro) : eigener Zähler, kein Zuschlag, kein VMA — außer Außendienst (Parameter je Person, 25 €)", () => {
    const b = [schicht("2026-10-05", "08:00", "16:30", 30, "999"), schicht("2026-10-06", "08:00", "16:30", 30, "999")];
    expect(stundenzettelRechnen({ monat: "2026-10", tage: b, vertrag: VZ }).funktionen).toEqual({ 999: 16 });
    expect(stundenzettelRechnen({ monat: "2026-10", tage: b, vertrag: VZ }).vma).toBe(0);
    expect(stundenzettelRechnen({ monat: "2026-10", tage: b, vertrag: { ...VZ, aussendienst: true } }).vma).toBe(50);
    expect(stundenzettelRechnen({ monat: "2026-10", tage: b, vertrag: VZ, azkVormonat: 12 }).azk).toMatchObject({ gefuehrt: false, neu: 12 });
  });
  it("Zeilencode : drei Ziffern des Katalogs oder 999 ; Kategorien aus « als » oder Baustelle", () => {
    expect(zeilenCode("300 SAS / 250 BE")).toBe("300");
    expect(zeilenCode("302 SAS/BE")).toBe(null);
    expect(zeilenArt({ als: "", baustelle: "Urlaub" })).toBe("urlaub");
    expect(zeilenArt({ als: null, von: null, bis: null, std: 4 })).toBe(null);
  });
});

describe("LOHN-ALGO-OKT · AZK", () => {
  it("Vollzeit : Aufbau bleibt im Konto (vortragen) ; Abbau höchstens bis zum Saldo ; NEU ≥ 0", () => {
    expect(azkRechnen({ vertrag: VZ, ist: 180, vormonat: 20 })).toMatchObject({ gefuehrt: true, aufbau: 12, abbau: 0, neu: 32 });
    expect(azkRechnen({ vertrag: VZ, ist: 150, vormonat: 10 })).toMatchObject({ aufbau: 0, abbau: 10, neu: 0 });
    expect(azkRechnen({ vertrag: VZ, ist: 160, vormonat: 30 })).toMatchObject({ abbau: 8, neu: 22 });
  });
  it("Minijob / Werkstudent / Teilzeit : kein Konto — außer mit eigenem Konto (Parameter `azkSoll`)", () => {
    expect(azkRechnen({ vertrag: { art: "minijob", soll: 40 }, ist: 54, vormonat: 0 })).toMatchObject({ gefuehrt: false, aufbau: 0 });
    expect(azkRechnen({ vertrag: { art: "werkstudent", soll: 80, azkSoll: 168 }, ist: 172, vormonat: 5 })).toMatchObject({ gefuehrt: true, aufbau: 4, neu: 9 });
  });
  it("« Auszahlung im Folgemonat » (Regel der App) bleibt als Entscheid sichtbar", () => {
    expect(azkRechnen({ vertrag: VZ, ist: 180, vormonat: 0 }, { ...STUNDENZETTEL_REGELN, azkAufbauVortragen: false }).auszahlungFolgemonat).toBe(12);
    expect(ENTSCHEID_OFFEN).toContain("azkAufbauVortragen");
    expect(ABWEICHUNG_APP.azkVortragen).toMatch(/azkVortragenAb/);
  });
  it("Minijob : bezahlt höchstens das Forfait ; der Rest wird benannt, nie verschwiegen", () => {
    expect(abgerechneteStunden({ vertrag: { art: "minijob", soll: 40 }, ist: 54 })).toEqual({ stunden: 40, rest: 14, restWohin: "verfaellt" });
    expect(abgerechneteStunden({ vertrag: VZ, ist: 54 })).toEqual({ stunden: 54, rest: 0, restWohin: null });
  });
});

describe("LOHN-ALGO-OKT · die Prüfung : Eingabefehler werden genannt, nie kopiert", () => {
  const nacht = (datum, nz, vma) => schicht(datum, "22:00", "06:30", 30, "100", { std: 8, nz, sz: 0, uez: 0, fz: 0, vma });
  it("Std. von Hand ≠ bis − von − Pause", () => {
    const { fehler } = stundenzettelPruefen({ monat: "2026-10", tage: [schicht("2026-10-13", "08:00", "16:30", 30, "100", { std: 16 })], kopf: { funktionen: { 100: 16 } } }, { vertrag: { art: "minijob", soll: 40 } });
    expect(fehler).toContainEqual(expect.objectContaining({ art: "STD_HAND", excel: 16, regel: 8 }));
  });
  it("NZ/VMA vergessen : bewiesen durch dieselbe Schicht, die das Blatt sonst mit dem Wert der Regel trägt", () => {
    const monat = { monat: "2026-10", tage: [nacht("2026-10-12", 6, 8), nacht("2026-10-13", 6, 8), nacht("2026-10-14", 0, 0)], kopf: { funktionen: { 100: 24 } } };
    // dieselbe Schicht (Mittwoch → Donnerstag) in einem zweiten Blatt (erfunden) : der Beleg
    const anderes = { monat: "2026-10", tage: [nacht("2026-10-07", 6, 8), nacht("2026-10-21", 6, 8), nacht("2026-10-28", 6, 8)], kopf: {} };
    const belege = belegeSammeln([{ excel: monat, vertrag: VZ }, { excel: anderes, vertrag: VZ }]);
    const { fehler } = stundenzettelPruefen(monat, { vertrag: VZ, belege });
    const nz = fehler.find((f) => f.feld === "nz");
    expect(nz).toMatchObject({ art: "ZULAGE_FEHLT", datum: "2026-10-14", excel: 0, regel: 6 });
    expect(nz.beweis.mitRegelwert).toBeGreaterThan(nz.beweis.gleicheSchicht / 2);
    expect(fehler.find((f) => f.feld === "vma")).toMatchObject({ art: "ZULAGE_FEHLT", excel: 0, regel: 8 });
  });
  it("Zuschläge auf einem Vertrag ohne Zulagen : genannt (Vertrag im Blatt veraltet ?), nicht übernommen", () => {
    const { ergebnis, fehler } = stundenzettelPruefen({ monat: "2026-10", tage: [nacht("2026-10-12", 6, 8)], kopf: {} }, { vertrag: { art: "minijob", soll: 40 } });
    expect(ergebnis.nz).toBe(0);
    expect(fehler.filter((f) => f.art === "ZULAGE_OHNE_RECHT").map((f) => f.feld).sort()).toEqual(["nz", "vma"]);
  });
  it("Kopf leer, Kopf ≠ Zeilen, Minijob-Forfait, UP im Kopf ohne Zeile", () => {
    const tage = [schicht("2026-10-12", "08:00", "16:30", 30, "150", { std: 8 }), schicht("2026-10-13", "08:00", "16:30", 30, "150", { std: 8 })];
    expect(stundenzettelPruefen({ monat: "2026-10", tage, kopf: {} }, { vertrag: VZ }).fehler.map((f) => f.art)).toContain("KOPF_LEER");
    const forfait = stundenzettelPruefen({ monat: "2026-10", tage, kopf: { funktionen: { 375: 36 } } }, { vertrag: { art: "minijob", soll: 36 } }).fehler;
    expect(forfait.filter((f) => f.art === "KOPF_NICHT_SUMME").map((f) => f.beweis)).toContain("Minijob-Forfait 36 h im Kopf");
    const up = stundenzettelPruefen({ monat: "2026-10", tage, kopf: { funktionen: { 150: 16 }, up: 4 } }, { vertrag: VZ }).fehler;
    expect(up).toContainEqual(expect.objectContaining({ art: "KOPF_NICHT_SUMME", feld: "up", excel: 4, regel: 0 }));
  });
  it("AZK : NEU ≠ Vormonat + Aufbau − Abbau, Vormonat ≠ NEU des Vormonats", () => {
    const { fehler } = stundenzettelPruefen({ monat: "2026-10", tage: [], kopf: { azkVormonat: 10, azkAufbau: -4, azkNeu: 15 } }, { vertrag: VZ, azkVormonatVorher: 12 });
    expect(fehler.map((f) => f.art).sort()).toEqual(["AZK_KETTE", "AZK_VORMONAT"]);
  });
  it("SZ der Samstagnacht : als Entscheid markiert (das Blatt trägt 5 / 5,5 / 6 für dieselbe Schicht)", () => {
    const { fehler } = stundenzettelPruefen({ monat: "2026-10", tage: [schicht("2026-10-17", "22:00", "06:30", 30, "100", { std: 8, nz: 6, sz: 5.5, vma: 8 })], kopf: {} }, { vertrag: VZ });
    expect(fehler.find((f) => f.feld === "sz")).toMatchObject({ entscheid: "szSamstagNacht", excel: 5.5, regel: 6 });
  });
});
