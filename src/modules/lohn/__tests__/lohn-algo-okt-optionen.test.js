// ============================================================
//  11.11.2026 · LOHN-ALGO-OKT — DIE REGELN SIND EINSTELLBAR, DER STANDARD IST DIE PRODUKTION.
//
//  Auftrag (11.11.) : « Ne renverse AUCUNE décision du propriétaire en silence. » Die Regel der Stundenzettel
//  (`STUNDENZETTEL_REGELN`) ist eine OPTION ; ohne Option rechnet die Referenz wie die Produktion heute
//  (`APP_REGELN` = `REGELN_STANDARD` = `regelnAusStammdaten({})`). Jede Option hat ihren Stichtag ; je Person :
//  Werkstudent mit/ohne Zulagen, Extern, Lohngruppe der Abrechnung, eigenes AZK-Soll, Außendienst.
//  Alle Fälle ERFUNDEN (keine Person, keine echte Zahl).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  APP_REGELN, REGELN_STANDARD, STUNDENZETTEL_REGELN, regelnAusStammdaten, regelGilt, mitZulagen, pauseMinuten,
  schichtRechnen, stundenzettelRechnen, azkRechnen, abgerechneteStunden, zeitumstellungMinuten,
} from "../stundenzettelRegel.js";

const A = APP_REGELN, S = STUNDENZETTEL_REGELN;
const VZ = { art: "vollzeit", soll: 168 };
const z = (x) => [x.std, x.uez, x.nz, x.sz, x.fz];

describe("LOHN-ALGO-OKT · Standard = Produktion", () => {
  it("ohne Option : die Regel der App, aus denselben Schaltern und Stichtagen wie lib/ (lnOptimierung, lnOptAb)", () => {
    expect(REGELN_STANDARD).toBe(APP_REGELN);
    expect(JSON.stringify(regelnAusStammdaten({}))).toBe(JSON.stringify(APP_REGELN));
    expect(A.pauseGeschriebenGilt).toBe(false);          // ③ aus — Entscheid 09.11.
    expect(A.nachtMaxMin).toBe(null);                    // ④ aus — Entscheid 09.11.
    expect(A.azkAufbauVortragenAb).toBe("2026-12-01");   // Auszahlung im Folgemonat bis 30.11. — Entscheid 05.11.
    expect(A.fzGanzeSchichtAb).toBe("2026-12-01");
    expect(A.feiertage).not.toContain("2026-06-04");
  });
  it("die Code-Schalter « aus » bleiben aus, was die Stammdaten auch sagen ; die Stichtage der Stammdaten wandern mit", () => {
    const r = regelnAusStammdaten({ pauseSchichtmodellAb: "2026-01-01", nachtDeckelAb: "2026-01-01", feiertagGanzeSchichtAb: "2026-10-01", vmaAussendienstEur: "25" });
    expect(r.pauseGeschriebenGilt).toBe(false);
    expect(r.nachtMaxMin).toBe(null);
    expect(r.fzGanzeSchichtAb).toBe("2026-10-01");
    expect(r.vmaAussendienstEuro).toBe(25);
  });
  it("ohne Regel-Argument rechnet jede Funktion wie die Produktion", () => {
    expect(schichtRechnen({ datum: "2026-10-12", von: "06:00", bis: "18:00" }).std).toBe(11);   // Pausenregel 60 min
    expect(schichtRechnen({ datum: "2026-10-12", von: "06:00", bis: "18:00" }, S).std).toBe(12);   // Option « Blatt » : leer = 0
    expect(pauseMinuten(12 * 60, 0)).toBe(60);   // die geschriebene 0 zählt nicht (③ aus)
    expect(pauseMinuten(12 * 60, 0, S)).toBe(0);
  });
});

describe("LOHN-ALGO-OKT · Optionen mit Stichtag", () => {
  it("Pause geschrieben : erst ab dem Stichtag", () => {
    const r = { ...A, pauseGeschriebenGilt: true, pauseLeer: "null", pauseGeschriebenGiltAb: "2026-11-01" };
    expect(schichtRechnen({ datum: "2026-10-30", von: "18:00", bis: "06:00", pause: 0 }, r).std).toBe(11);
    expect(schichtRechnen({ datum: "2026-11-02", von: "18:00", bis: "06:00", pause: 0 }, r).std).toBe(12);
    expect(regelGilt(r, "pauseGeschriebenGilt", "2026-10-31")).toBe(false);
    expect(regelGilt(r, "pauseGeschriebenGilt", "2026-11-01")).toBe(true);
  });
  it("NZ-Deckel 6 h und Pause nach Mitternacht : nur mit der Option", () => {
    const n = { datum: "2026-10-13", von: "20:00", bis: "08:00", pause: 0 };
    expect(z(schichtRechnen(n))).toEqual([11, 3, 6, 0, 0]);   // App : 7 h Nacht − 60 min Pause = 6
    const r = { ...A, nachtMaxMin: 360, nachtMaxAb: null, pauseGeschriebenGilt: true, pauseLeer: "null", pauseNachMitternacht: true };
    expect(z(schichtRechnen(n, r))).toEqual([12, 4, 6, 0, 0]);   // Blatt : 7 h Nacht, gedeckelt auf 6
    expect(schichtRechnen({ ...n, von: "22:00", bis: "08:00" }, { ...r, nachtMaxMin: null }).nz).toBe(7);
  });
  it("FZ : an Mitternacht geteilt (App bis 30.11.) — die ganze Schicht ab dem Stichtag", () => {
    const vornacht = { datum: "2026-10-02", von: "18:00", bis: "06:00", pause: 60 };   // 03.10. Feiertag, 04.10. nicht
    const amTag = { datum: "2026-10-03", von: "18:00", bis: "06:00", pause: 60 };
    expect(schichtRechnen(vornacht).fz).toBe(5);   // Oktober : 6 h nach Mitternacht − 60 min Pause
    expect(schichtRechnen(amTag).fz).toBe(5);      // 6 h vor Mitternacht − 60 min Pause
    const ganz = { ...A, fzGanzeSchichtAb: "2026-10-01" };
    expect(schichtRechnen(vornacht, ganz).fz).toBe(0);   // die Vornacht nichts
    expect(schichtRechnen(amTag, ganz).fz).toBe(11);     // die ganze Netto-Schicht
    expect(schichtRechnen({ ...amTag, datum: "2026-12-25" }).fz).toBe(11);   // ab 01.12. Standard
  });
  it("Zeitumstellung : gelebte Minuten (App) oder Uhrzeit (Option)", () => {
    expect(zeitumstellungMinuten("2026-10-24", 22 * 60, 8 * 60)).toBe(60);
    expect(zeitumstellungMinuten("2026-03-28", 22 * 60, 8 * 60)).toBe(-60);
    expect(zeitumstellungMinuten("2026-10-17", 22 * 60, 8 * 60)).toBe(0);
    const n = { datum: "2026-10-24", von: "22:00", bis: "06:00", pause: 30 };
    expect(schichtRechnen(n).std).toBe(8.5);
    expect(schichtRechnen(n, { ...A, uhrzeit: true }).std).toBe(7.5);
  });
  it("Fronleichnam : nur mit der Option (Liste der Feiertage)", () => {
    const t = { datum: "2026-06-04", von: "08:00", bis: "16:30", pause: 30 };
    expect(schichtRechnen(t).fz).toBe(0);
    expect(schichtRechnen(t, { ...A, feiertage: [...A.feiertage, "2026-06-04"] }).fz).toBe(8);
  });
});

describe("LOHN-ALGO-OKT · AZK, Minijob, Außendienst — je Monat", () => {
  it("AZK-Aufbau : im Folgemonat bezahlt bis 30.11. (Entscheid 05.11.), danach im Konto", () => {
    expect(azkRechnen({ vertrag: VZ, ist: 175, vormonat: 0, monat: "2026-10" }).auszahlungFolgemonat).toBe(7);
    expect(azkRechnen({ vertrag: VZ, ist: 175, vormonat: 0, monat: "2026-12" }).auszahlungFolgemonat).toBe(undefined);
    expect(azkRechnen({ vertrag: VZ, ist: 175, vormonat: 0, monat: "2026-10" }, S).auszahlungFolgemonat).toBe(undefined);
  });
  it("Minijob über dem Forfait : bezahlt (App bis 30.11.), ins AZK (ab 01.12.), verfällt (Blatt) — immer benannt", () => {
    const mj = { art: "minijob", soll: 36 };
    expect(abgerechneteStunden({ vertrag: mj, ist: 41, monat: "2026-10" })).toEqual({ stunden: 41, rest: 5, restWohin: "bezahlt" });
    expect(abgerechneteStunden({ vertrag: mj, ist: 41, monat: "2026-12" })).toEqual({ stunden: 36, rest: 5, restWohin: "azk" });
    expect(abgerechneteStunden({ vertrag: mj, ist: 41, monat: "2026-10" }, S)).toEqual({ stunden: 36, rest: 5, restWohin: "verfaellt" });
  });
  it("Außendienst (Code 999, je Person) : App 8 € ab 01.12., Option 25 € (Stammdaten vmaAussendienstEur)", () => {
    const tage = [{ datum: "2026-12-07", als: "999", von: "08:00", bis: "16:00", pauseMin: 0 }];
    const okt = [{ datum: "2026-10-07", als: "999", von: "08:00", bis: "16:00", pauseMin: 0 }];
    const ad = { ...VZ, aussendienst: true };
    expect(stundenzettelRechnen({ monat: "2026-10", tage: okt, vertrag: ad }).vma).toBe(0);
    expect(stundenzettelRechnen({ monat: "2026-12", tage, vertrag: ad }).vma).toBe(8);
    expect(stundenzettelRechnen({ monat: "2026-12", tage, vertrag: ad }, regelnAusStammdaten({ vmaAussendienstEur: 25 })).vma).toBe(25);
    expect(stundenzettelRechnen({ monat: "2026-10", tage: okt, vertrag: ad }, S).vma).toBe(25);
  });
});

describe("LOHN-ALGO-OKT · Einstellungen je Person", () => {
  const nacht = (datum) => ({ datum, als: "100", von: "22:00", bis: "07:00", pauseMin: 60 });
  it("Werkstudent : vor dem Stichtag alle mit Zulagen (App) ; danach nur « mit Zulagen »", () => {
    const ws = { art: "werkstudent", soll: 80 };
    expect(mitZulagen(ws, "2026-10-01", A)).toBe(true);
    expect(mitZulagen(ws, "2026-12-01", A)).toBe(false);
    expect(mitZulagen({ ...ws, mitZulagen: true }, "2026-12-01", A)).toBe(true);
    expect(mitZulagen(ws, "2026-10-01", S)).toBe(false);   // Blatt : nur je Person
    expect(stundenzettelRechnen({ monat: "2026-12", tage: [nacht("2026-12-08")], vertrag: ws }).nz).toBe(0);
    expect(stundenzettelRechnen({ monat: "2026-12", tage: [nacht("2026-12-08")], vertrag: { ...ws, mitZulagen: true } }).nz).toBe(6.5);
  });
  it("Extern : weder Zulagen noch AZK, auch mit Vollzeit-Text", () => {
    const ex = { ...VZ, extern: true };
    const r = stundenzettelRechnen({ monat: "2026-10", tage: [nacht("2026-10-08")], vertrag: ex });
    expect([r.nz, r.vma, r.azk.gefuehrt]).toEqual([0, 0, false]);
  });
  it("Lohngruppe der Abrechnung : alle Baustellen-Stunden unter EINER Lohngruppe ; Büro (999) bleibt eigen", () => {
    const tage = [{ datum: "2026-10-05", als: "150", von: "08:00", bis: "14:00", pauseMin: 0 },
      { datum: "2026-10-06", als: "175", von: "08:00", bis: "12:00", pauseMin: 0 },
      { datum: "2026-10-07", als: "999", von: "08:00", bis: "10:00", pauseMin: 0 }];
    expect(stundenzettelRechnen({ monat: "2026-10", tage, vertrag: VZ }).funktionen).toEqual({ 150: 6, 175: 4, 999: 2 });
    expect(stundenzettelRechnen({ monat: "2026-10", tage, vertrag: { ...VZ, lohngruppeAbrechnung: "100" } }).funktionen).toEqual({ 100: 10, 999: 2 });
  });
});
