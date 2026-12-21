// ============================================================
//  11.11.2026 · M2 LOHN-ENTSCHEIDE — DIE ENTSCHEIDE DES INHABERS (A–G), JEDER HINTER SEINEM SCHALTER (AUS).
//
//  Je Entscheid : Schalter AUS = die Rechnung von heute (vor UND nach dem Stichtag) ; Schalter EIN = vor dem
//  Stichtag unverändert (gleich AUS), ab dem Stichtag die neue Regel. Fiche : docs/schalter/lohn-entscheide-1111.md.
//
//  MONDE INVENTÉ : « Probe Vollzeit » & Co., Grundlohn 15 €, keine echte Person, kein echter Betrag.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { normSd, lohnVoll, netMinutes, statusWirkung, uhrzeitStattGelebtAb } from "../../../lib/lohn.js";
import { zuschlaegeErlaubt } from "../../../lib/vertrag.js";
import { lnOptAb, LN_OPT_FELDER, sdOhneAbgleich } from "../../../lib/lnAbgleich.js";
import { azkImKontoGilt, vmaAussendienstSatz, werkstudentOhneZulagen, satzFunktionAm, lohngruppeVertragVon } from "../../../lib/lnOptimierung.js";
import { LOHN_ENTSCHEIDE_SCHALTER as S, lohnEntscheidSetzen, lohnEntscheidAn, lohnEntscheideQuelle } from "../../../lib/lohnEntscheide1111.js";
import { nachweisMonat, azkVormonatAuto } from "../nachweis.js";
import { bueroRepository, BUERO_KEY } from "../buero.js";

// (C) prouve la nuit du changement d'heure (24./25.10.2026, 28./29.03.2026) : elle n'existe qu'en heure de BERLIN.
// Le fuseau est épinglé au chargement, comme sur l'appareil réel ; en UTC la nuit n'a pas d'heure en plus et le banc
// rougissait (« 450 > 450 ») sans que le calcul de paie, inchangé ici, soit en faute.
process.env.TZ = "Europe/Berlin";

const VZ = { id: "m2e-v", name: "Probe Vollzeit", vertrag: "vollzeit_168" };
const WS = { id: "m2e-w", name: "Probe Werk", vertrag: "werkstudent_80" };
const WM = { id: "m2e-wm", name: "Probe Werk Mit", vertrag: "werkstudent_80_mz" };
const LG = { id: "m2e-lg", name: "Probe Lohngruppe", vertrag: "vollzeit_168" };
const ALLE = [VZ, WS, WM, LG];
const roh = (extra = {}) => ({ mitarbeiter: ALLE,
  loehne: Object.fromEntries(ALLE.map((m) => [m.id, { std: 15, zusaetze: { "100": 0, "300": 2 } }])), funktionsZusaetze: {}, ...extra });
const wirk = statusWirkung("Erfolgreich");
const R2 = (x) => Math.round(x * 100) / 100;
const tag = (iso) => new Date(iso + "T00:00:00");
const schicht = (ma, von, bis, iso, fn = "100 SI", extra = {}) => {
  const d = tag(iso); const wd = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - wd);
  return { id: `${ma.id}-${iso}-${von}`, name: ma.name, funktion: fn, von, bis, net: netMinutes(von, bis, d), date: d,
    monday: new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk, baustelle: "M2E-Baustelle", ...extra };
};
const nzStunden = (L) => R2(L.zu.list.filter((x) => /^Nachtzuschlag/.test(String(x.name || ""))).reduce((s, x) => s + x.h, 0));
const ALLE_SCHALTER = Object.values(S);
const aus = () => ALLE_SCHALTER.forEach((k) => lohnEntscheidSetzen(k, false));
const ein = (k) => lohnEntscheidSetzen(k, true);

beforeEach(() => aus());
afterEach(() => ALLE_SCHALTER.forEach((k) => lohnEntscheidSetzen(k, null)));

describe("Schalter · Standard AUS", () => {
  it("ohne Quelle und ohne Bank : jeder Schalter AUS ; nur « an » der Quelle schaltet EIN", () => {
    ALLE_SCHALTER.forEach((k) => lohnEntscheidSetzen(k, null));
    lohnEntscheideQuelle(null);
    for (const k of ALLE_SCHALTER) expect(lohnEntscheidAn(k)).toBe(false);
    lohnEntscheideQuelle((k) => k === S.nz6h);
    expect(lohnEntscheidAn(S.nz6h)).toBe(true);
    expect(lohnEntscheidAn(S.uhrzeit)).toBe(false);
    lohnEntscheideQuelle(() => { throw new Error("Quelle kaputt"); });
    expect(lohnEntscheidAn(S.nz6h)).toBe(false);
    lohnEntscheideQuelle(null);
  });
  it("AUS : jeder Stichtag der LN-Optimierung bleibt beim 01.12.2026 (die neuen Felder auch) ; EIN : der Stichtag des Entscheids", () => {
    for (const f of LN_OPT_FELDER) expect(lnOptAb({}, f)).toBe("2026-12-01");
    ein(S.azkKonto); ein(S.nz6h); ein(S.uhrzeit); ein(S.vma999); ein(S.werkstudent); ein(S.lohngruppe);
    expect(lnOptAb({}, "azkVortragenAb")).toBe("2026-09-01");
    for (const f of ["nachtDeckelAb", "uhrzeitStattGelebtAb", "vmaAussendienstAb", "werkstudentOhneZulagenAb", "lohngruppeVertragAb"]) expect(lnOptAb({}, f)).toBe("2026-10-01");
    for (const f of ["minijobDeckelAb", "pauseSchichtmodellAb", "feiertagGanzeSchichtAb"]) expect(lnOptAb({}, f)).toBe("2026-12-01");
    expect(lnOptAb({ nachtDeckelAb: "2026-11-01" }, "nachtDeckelAb")).toBe("2026-11-01");   // ein eigenes Feld geht vor
    for (const f of LN_OPT_FELDER) expect(lnOptAb(sdOhneAbgleich({}), f)).toBe("9999-12-31");   // die alte Rechnung kennt sie nicht
  });
});

describe("(A) NZ höchstens 6 h je Schicht ab 01.10.2026 — Pause wie bisher", () => {
  const sd = normSd(roh());
  const nacht = (iso) => nzStunden(lohnVoll(sd, schicht(VZ, "22:00", "07:00", iso), tag(iso)));
  it("AUS : 22:00–07:00 trägt seine NZ wie heute, im September wie im Oktober (über 6 h)", () => {
    expect(nacht("2026-09-16")).toBeGreaterThan(6);
    expect(nacht("2026-10-14")).toBe(nacht("2026-09-16"));
  });
  it("EIN : September unverändert, ab 01.10.2026 höchstens 6 h", () => {
    const sepAus = nacht("2026-09-16"), sep30Aus = nacht("2026-09-30");
    ein(S.nz6h);
    expect(nacht("2026-09-16")).toBe(sepAus);
    expect(nacht("2026-09-30")).toBe(sep30Aus);
    expect(nacht("2026-10-01")).toBe(6);
    expect(nacht("2026-10-14")).toBe(6);
  });
  it("EIN : unter 6 h ändert der Deckel nichts — die Pause geht ab wie bisher", () => {
    const kurz = (iso) => nzStunden(lohnVoll(sd, schicht(VZ, "23:00", "04:00", iso), tag(iso)));
    const vorher = kurz("2026-10-14");
    ein(S.nz6h);
    expect(kurz("2026-10-14")).toBe(vorher);
    expect(vorher).toBeLessThan(6);
  });
});

describe("(B) AZK-Aufbau bleibt im Konto ab 01.09.2026", () => {
  const sd = normSd(roh());
  const werktage = (monat, n) => Array.from({ length: 31 }, (_, i) => `${monat}-${String(i + 1).padStart(2, "0")}`)
    .filter((iso) => !isNaN(tag(iso)) && tag(iso).getMonth() + 1 === +monat.slice(5) && ![0, 6].includes(tag(iso).getDay())).slice(0, n);
  // je Monat 16 Tage 07:00–19:00 (11 h netto) = 176 h > 168 h : Aufbau 8 h
  const EINS = ["2026-08", "2026-09", "2026-10"].flatMap((m) => werktage(m, 16).map((iso) => schicht(VZ, "07:00", "19:00", iso)));
  const nw = (monat) => {
    const k = azkVormonatAuto({ monat, name: VZ.name, sd, einsaetze: EINS, maId: VZ.id, mitAufbau: true });
    return nachweisMonat({ monat, name: VZ.name, sd, einsaetze: EINS, azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar });
  };
  it("AUS : der September-Aufbau wird im Oktober ausgezahlt (wie heute)", () => {
    expect(azkImKontoGilt(sd, "2026-10", VZ)).toBe(false);
    const sep = nw("2026-09");
    expect(sep.azk.aufbau).toBeGreaterThan(0);
    expect(nw("2026-10").azk.ausgezahlt).toBeGreaterThan(0);
  });
  it("EIN : der September-Aufbau bleibt im Konto (Oktober zahlt ihn nicht) ; August und September rechnen auf das Byte wie AUS", () => {
    const augAus = JSON.stringify(nw("2026-08")), sepAus = JSON.stringify(nw("2026-09"));
    const oktAus = nw("2026-10");
    ein(S.azkKonto);
    expect(azkImKontoGilt(sd, "2026-10", VZ)).toBe(true);
    expect(azkImKontoGilt(sd, "2026-08", VZ)).toBe(false);
    expect(JSON.stringify(nw("2026-08"))).toBe(augAus);
    expect(JSON.stringify(nw("2026-09"))).toBe(sepAus);
    const okt = nw("2026-10");
    expect(okt.azk.ausgezahlt).toBe(0);
    expect(okt.azk.neu).toBeGreaterThan(oktAus.azk.neu);
  });
  it("EIN : « auszahlen » je Mitarbeiter bleibt ein Entscheid des Lohnmanagers", () => {
    ein(S.azkKonto);
    expect(azkImKontoGilt({ ...sd, azkModus: { [VZ.id]: "auszahlen" } }, "2026-10", VZ)).toBe(false);
  });
});

describe("(C) Zeitumstellung : Uhrzeit statt gelebter Zeit ab 01.10.2026", () => {
  const sd = normSd(roh());
  it("AUS : die Nacht 24./25.10.2026 zählt die gelebte Zeit (eine Stunde mehr als die Uhr), wie heute", () => {
    const gelebt = netMinutes("22:00", "06:00", tag("2026-10-24"));
    expect(gelebt).toBeGreaterThan(netMinutes("22:00", "06:00", tag("2026-10-17")));
    expect(uhrzeitStattGelebtAb()).toBe("2026-12-01");
  });
  it("EIN : ab 01.10.2026 bis − von − Pause (wie jede andere Nacht) ; die Nacht vom 28./29.03.2026 bleibt gelebt", () => {
    const maerzAus = netMinutes("22:00", "06:00", tag("2026-03-28"));
    const normal = netMinutes("22:00", "06:00", tag("2026-10-17"));
    ein(S.uhrzeit);
    expect(uhrzeitStattGelebtAb()).toBe("2026-10-01");
    expect(netMinutes("22:00", "06:00", tag("2026-10-24"))).toBe(normal);
    expect(netMinutes("22:00", "06:00", tag("2026-03-28"))).toBe(maerzAus);
    expect(maerzAus).toBeLessThan(normal);
  });
  it("EIN : auch die Zuschläge der Nacht 24./25.10.2026 rechnen auf der Uhr (nie mehr als die bezahlte Zeit)", () => {
    const L = (iso) => lohnVoll(sd, schicht(VZ, "22:00", "06:00", iso), tag(iso));
    const aus24 = L("2026-10-24");
    ein(S.uhrzeit);
    const ein24 = L("2026-10-24"), ein17 = L("2026-10-17");
    expect(ein24.grund).toBe(ein17.grund);
    expect(ein24.grund).toBeLessThan(aus24.grund);
    expect(nzStunden(ein24)).toBe(nzStunden(ein17));
    expect(nzStunden(ein24)).toBeLessThan(nzStunden(aus24));
  });
});

describe("(D) VMA Außendienst (999) : 8 € je Tag ab 01.10.2026", () => {
  const sd = normSd(roh());
  const satz = (iso) => vmaAussendienstSatz(sd, VZ, { aussendienst: true }, iso, "999");
  it("AUS : erst ab 01.12.2026 (wie heute)", () => {
    expect(satz("2026-10-15")).toBe(0);
    expect(satz("2026-12-02")).toBe(8);
  });
  it("EIN : ab 01.10.2026, 8 € ; September nicht", () => {
    ein(S.vma999);
    expect(satz("2026-09-30")).toBe(0);
    expect(satz("2026-10-01")).toBe(8);
    expect(satz("2026-12-02")).toBe(8);
    expect(vmaAussendienstSatz(sd, VZ, { aussendienst: false }, "2026-10-15", "999")).toBe(0);   // nur markierte Tage
  });
});

describe("(E) Werkstudent ohne Zulagen ab 01.10.2026, ausser « werkstudent_80_mz »", () => {
  const sd = normSd(roh());
  it("AUS : erst ab 01.12.2026 (wie heute)", () => {
    expect(werkstudentOhneZulagen(WS, sd, "2026-10-15")).toBe(false);
    expect(zuschlaegeErlaubt(WS, sd, "2026-10-15")).toBe(true);
    expect(werkstudentOhneZulagen(WS, sd, "2026-12-02")).toBe(true);
  });
  it("EIN : ab 01.10.2026 ohne Zuschläge ; September mit ; « mit Zulagen » immer mit", () => {
    ein(S.werkstudent);
    expect(werkstudentOhneZulagen(WS, sd, "2026-09-30")).toBe(false);
    expect(werkstudentOhneZulagen(WS, sd, "2026-10-01")).toBe(true);
    expect(zuschlaegeErlaubt(WS, sd, "2026-10-15")).toBe(false);
    expect(werkstudentOhneZulagen(WM, sd, "2026-10-15")).toBe(false);
    expect(zuschlaegeErlaubt(WM, sd, "2026-10-15")).toBe(true);
  });
});

describe("(F) die Lohngruppe des Vertrags zahlt den ganzen Lohn ab 01.10.2026", () => {
  const sd = normSd(roh({ lohngruppeAbrechnung: { [LG.id]: "300" } }));
  const satz = (ma, iso, fn = "100 SI") => lohnVoll(sd, schicht(ma, "07:00", "15:30", iso, fn), tag(iso)).rate;
  it("die Einstellung je Person : Stammdaten-Karte, sonst das Feld der Person ; « zeile » schaltet sie aus", () => {
    expect(lohngruppeVertragVon(sd, LG)).toBe("300");
    expect(lohngruppeVertragVon({}, { id: "x", lohngruppe: "250" })).toBe("250");
    ein(S.lohngruppe);
    expect(satzFunktionAm({ lohngruppeAbrechnung: { [LG.id]: "zeile" } }, LG, "100 SI", "2026-10-15")).toBe("100 SI");
    expect(satzFunktionAm(sd, LG, "999 Büro", "2026-10-15")).toBe("999 Büro");   // das Büro behält seinen Code
    expect(satzFunktionAm(sd, LG, "100 SI", "2026-10-15")).toBe("300 SAS");
  });
  it("AUS : jede Schicht zum Satz ihrer Funktion (wie heute)", () => {
    expect(satz(LG, "2026-10-15")).toBe(15);
    expect(satz(LG, "2026-10-15", "300 SAS")).toBe(17);
  });
  it("EIN : ab 01.10.2026 der Satz der Lohngruppe (300 : 15 + 2 €) ; September und Personen ohne Lohngruppe unverändert", () => {
    ein(S.lohngruppe);
    expect(satz(LG, "2026-09-30")).toBe(15);
    expect(satz(LG, "2026-10-01")).toBe(17);
    expect(satz(VZ, "2026-10-15")).toBe(15);
  });
  it("EIN : der Nachweis zählt die Stunden unter der Lohngruppe und zahlt dasselbe Geld wie die Paie", () => {
    const eins = [schicht(LG, "07:00", "15:30", "2026-10-14"), schicht(LG, "07:00", "15:30", "2026-10-15")];
    const aus = nachweisMonat({ monat: "2026-10", name: LG.name, sd, einsaetze: eins });
    ein(S.lohngruppe);
    const n = nachweisMonat({ monat: "2026-10", name: LG.name, sd, einsaetze: eins });
    expect(aus.zaehler.funktionen["100"]).toBe(16);
    expect(n.zaehler.funktionen["100"]).toBe(0);
    expect(n.zaehler.funktionen["300"]).toBe(16);
    expect(n.lohnkosten.funktionen["300"].summe).toBe(32);
    expect(R2(n.lohnkosten.grundlohn.summe + n.lohnkosten.funktionen["300"].summe)).toBe(R2(16 * 17));
  });
});

describe("(G) Büro : Beginn = Ende wird abgelehnt, auch mit getippter Stundenzahl", () => {
  const MA = "ma-m2e-b", DATUM = "2026-10-12";
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); });
  it("AUS : 07:00–07:00 mit getippten 8 h wird gebucht (wie heute)", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: DATUM, von: "07:00", bis: "07:00", stunden: "8", akteur: "Lohnbüro" });
    expect(e.stunden).toBe(8);
  });
  it("EIN : eintragen 07:00–07:00 (mit 8 h) abgelehnt, mit der Ursache ; nichts geschrieben", async () => {
    ein(S.beginnEnde);
    await expect(bueroRepository.eintragen({ maId: MA, datum: DATUM, von: "07:00", bis: "07:00", stunden: "8", akteur: "Lohnbüro" }))
      .rejects.toThrow(/Beginn = Ende \(07:00–07:00\) zählt 0 h/);
    expect(await sGet(BUERO_KEY, [])).toEqual([]);
  });
  it("EIN : bearbeiten auf 08:00–08:00 (mit 8 h) abgelehnt ; die Zeile bleibt ; eine gültige Korrektur geht", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: DATUM, von: "08:00", bis: "16:30", akteur: "Lohnbüro" });
    ein(S.beginnEnde);
    await expect(bueroRepository.bearbeiten({ id: e.id, von: "08:00", bis: "08:00", stunden: "8", grund: "Tippfehler", akteur: "Lohnbüro", rolle: "lohn" }))
      .rejects.toThrow(/Beginn = Ende \(08:00–08:00\) zählt 0 h/);
    const z = (await sGet(BUERO_KEY, []))[0];
    expect([z.von, z.bis, z.stunden]).toEqual(["08:00", "16:30", 8]);
    await bueroRepository.bearbeiten({ id: e.id, von: "08:00", bis: "15:30", grund: "Korrektur", akteur: "Lohnbüro", rolle: "lohn" });
    expect((await sGet(BUERO_KEY, []))[0].bis).toBe("15:30");
  });
});
