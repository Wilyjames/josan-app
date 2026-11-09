// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG — DIE SIEBEN VORSCHLÄGE VON A (lib/lnOptimierung.js), AB 01.12.2026.
//
//  Je Punkt : der November 2026 (vor dem Stichtag) rechnet wie bisher, der Dezember nach dem Vorschlag.
//  Mutanten : scripts/ln-optimierung-mutanten.mjs schaltet je EINE Konstante um — der Block « P<n> » muss rot werden.
//
//  MONDE INVENTÉ : « Testperson Fiktiv » & Co., Grundlohn 15 €, keine echte Person, kein echter Betrag.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, lohnVoll, netMinutes, statusWirkung, deutscheFeiertage, zuschlaegeFuer } from "../../../lib/lohn.js";
import { zuschlaegeErlaubt, vmaVertragErlaubt, vertragsart } from "../../../lib/vertrag.js";
import { lnOptAb, LN_OPT_FELDER, sdOhneAbgleich } from "../../../lib/lnAbgleich.js";
import { LN_OPTIMIERUNG_AB, VMA_AUSSENDIENST_EUR, MINIJOB_GRENZE_EUR, planPauseAus } from "../../../lib/lnOptimierung.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../../../lib/arbzg.js";
import { nachweisMonat, azkVormonatAuto } from "../nachweis.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat } from "../logic.js";

const VZ = { id: "ot-v", name: "Testperson Fiktiv", vertrag: "vollzeit_168" };
const MJ = { id: "ot-m", name: "Testperson Minijob", vertrag: "geringfuegig_40" };
const WS = { id: "ot-w", name: "Testperson Werk", vertrag: "werkstudent_80" };
const WM = { id: "ot-wm", name: "Testperson Werk Mit", vertrag: "werkstudent_80_mz" };
const ALLE = [VZ, MJ, WS, WM];
const roh = (extra = {}) => ({ mitarbeiter: ALLE, loehne: Object.fromEntries(ALLE.map((m) => [m.id, { std: 15 }])), funktionsZusaetze: {}, ...extra });
const wirk = statusWirkung("Erfolgreich");
const R2 = (x) => Math.round(x * 100) / 100;
const tag = (iso) => new Date(iso + "T00:00:00");
const schicht = (ma, von, bis, iso, fn = "100 SI", extra = {}) => {
  const d = tag(iso); const wd = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - wd);
  return { id: `${ma.id}-${iso}-${von}`, name: ma.name, funktion: fn, von, bis, net: netMinutes(von, bis, d, extra.uhrzeit), date: d,
    monday: new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk, baustelle: "OT-Baustelle", ...extra };
};
const stunden = (L, re) => R2(L.zu.list.filter((x) => re.test(String(x.name || "") + " " + String(x.typ || ""))).reduce((s, x) => s + x.h, 0));
const tageIm = (von, n) => Array.from({ length: n }, (_, i) => { const d = tag(von); d.setDate(d.getDate() + i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
const werktage = (monat, n) => tageIm(`${monat}-01`, 31).filter((iso) => iso.startsWith(monat) && ![0, 6].includes(tag(iso).getDay())).slice(0, n);

describe("P0 · der Stichtag", () => {
  it("jede Regel ab 01.12.2026 ; ein Feld der Stammdaten verschiebt ; « aus » und die alte Rechnung (sdOhneAbgleich) = nie", () => {
    expect(LN_OPTIMIERUNG_AB).toBe("2026-12-01");
    for (const f of LN_OPT_FELDER) { expect(lnOptAb({}, f)).toBe("2026-12-01"); expect(lnOptAb(sdOhneAbgleich({}), f)).toBe("9999-12-31"); }
    expect(lnOptAb({ nachtDeckelAb: "2026-09-01" }, "nachtDeckelAb")).toBe("2026-09-01");
    expect(lnOptAb({ lnAbgleichAb: "aus" }, "nachtDeckelAb")).toBe("9999-12-31");
  });
});

describe("P1 · AZK : der Aufbau wird vorgetragen (AZK_STANDARD_VORTRAGEN)", () => {
  // VZ : Oktober 180 h → November 168 h ; November 180 h → Dezember 160 h. Je Tag 12 h brutto 07:00–19:00 = 11 h netto.
  const sd = normSd(roh());
  const tage = (ma, monat, n, von = "07:00", bis = "19:00") => werktage(monat, n).map((iso) => schicht(ma, von, bis, iso));
  // je Monat 15 × 11 h + 1 × 15 h (06:00–22:00 = 16 h brutto − 1 h) = 180 h ; Dezember 14 × 11 h + 6 h = 160 h
  const VZ_EINS = [
    ...tage(VZ, "2026-10", 15), schicht(VZ, "06:00", "22:00", "2026-10-30"),
    ...tage(VZ, "2026-11", 15), schicht(VZ, "06:00", "22:00", "2026-11-27"),
    ...tage(VZ, "2026-12", 14), schicht(VZ, "07:00", "13:00", "2026-12-29"),
  ];
  const nw = (ma, einsaetze, monat, s = sd, azkEinstellungen = null) => {
    const k = azkVormonatAuto({ monat, name: ma.name, sd: s, einsaetze, maId: ma.id, mitAufbau: true, azkEinstellungen });
    return nachweisMonat({ monat, name: ma.name, sd: s, einsaetze, azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar, azkEinstellungen });
  };
  it("vor dem Stichtag (Wirkungsmonat November) : der Oktober-Aufbau wird ausgezahlt (Entscheid vom 05.11, unverändert)", () => {
    const okt = nw(VZ, VZ_EINS, "2026-10");
    expect(okt.azk.aufbau).toBeGreaterThan(0);
    const nov = nw(VZ, VZ_EINS, "2026-11");
    expect(nov.azk.vormonatAufbau).toBe(okt.azk.einbehalten);
    expect(nov.azk.ausgezahlt).toBeGreaterThan(0);
  });
  // Minijob 40 h : November 120 h (Aufbau 80 h, einbehalten) ; Dezember 40 h.
  const MJ_EINS = [...werktage("2026-11", 15).map((iso) => schicht(MJ, "07:00", "15:30", iso)), ...werktage("2026-12", 5).map((iso) => schicht(MJ, "07:00", "15:30", iso))];
  it("Minijob : November 120 h → Dezember ohne Entscheid : 600 €, KEINE Zeile 1008 (alt : 600 € + 1.200 €)", () => {
    const nov = nw(MJ, MJ_EINS, "2026-11");
    expect(nov.azk.aufbau).toBe(80);
    const dez = nw(MJ, MJ_EINS, "2026-12");
    expect(dez.azk.vormonatAufbau).toBe(0);
    expect(dez.azk.ausgezahlt).toBe(0);
    expect(dez.azk.neu).toBe(80);
    const karte = azkAuszahlungJeMa({ monat: "2026-12", sd, einsaetze: MJ_EINS, merk: {}, azkKorrekturen: [], personal: [MJ] });
    const res = berechneLohnMonat({ einsaetze: MJ_EINS, sd, konfig: { nurBestaetigt: false }, monat: "2026-12", azkAuszahlungJeMa: karte });
    expect(res.rows[0].brutto).toBe(600);
    expect(res.rows[0].azkVormonatEuro || 0).toBe(0);
  });
  it("Minijob, Entscheid « auszahlen » des Lohnmanagers : 1008 fließt — gedeckelt an der Minijob-Grenze (P2)", () => {
    const ent = [{ art: "monatsentscheid", ziel: MJ.id, name: MJ.name, monat: "2026-12", werte: { vormonatAufbau: "auszahlen" }, akteur: "Lohnmanager", ts: "2026-12-31T10:00:00Z" }];
    const dez = nw(MJ, MJ_EINS, "2026-12", sd, ent);
    expect(dez.azk.vormonatAufbau).toBe(80);
    expect(dez.azk.ausgezahlt).toBeGreaterThan(0);
    expect(R2(600 + dez.lohnkosten.azkAuszahlung.vormonatEuro - (dez.lohnkosten.azkAuszahlung.aufbauEuro || 0))).toBeLessThanOrEqual(MINIJOB_GRENZE_EUR);
  });
  it("Vollzeit : 180 h → 160 h, Saldo 12 → Dezember Abbau 8 h aus dem Saldo, der November-Aufbau NICHT ausgezahlt (alt : 4 h)", () => {
    const nov = nw(VZ, VZ_EINS, "2026-11"); const dez = nw(VZ, VZ_EINS, "2026-12");
    expect(nov.azk.aufbau).toBe(12); expect(nov.azk.ausgezahlt).toBe(12); expect(nov.azk.neu).toBe(12);
    expect(dez.azk.vormonat).toBe(12);
    expect(dez.azk.abbau).toBe(8); expect(dez.azk.vormonatAufbau).toBe(0); expect(dez.azk.ausgezahlt).toBe(0); expect(dez.azk.neu).toBe(4);
    const alt = nw(VZ, VZ_EINS, "2026-12", normSd(roh({ azkVortragenAb: "aus" })));
    expect(alt.azk.ausgezahlt).toBe(4); expect(alt.azk.neu).toBe(0);
  });
});

describe("P2 · Minijob : das Brutto an der Minijob-Grenze, der Rest ins AZK (MINIJOB_REST_INS_AZK)", () => {
  // Grundlohn 16 € : 40 h = 640 € > 603 € (ein Satz wie MA-89, erfunden).
  const MJ16 = { ...MJ, id: "ot-m16", name: "Testperson Minijob Sechzehn" };
  const sd = normSd({ ...roh(), mitarbeiter: [...ALLE, MJ16], loehne: { ...roh().loehne, [MJ16.id]: { std: 16 } } });
  const eins = [...werktage("2026-11", 5), ...werktage("2026-12", 5)].map((iso) => schicht(MJ16, "07:00", "15:30", iso));
  const nw = (monat) => { const k = azkVormonatAuto({ monat, name: MJ16.name, sd, einsaetze: eins, maId: MJ16.id, mitAufbau: true });
    return nachweisMonat({ monat, name: MJ16.name, sd, einsaetze: eins, azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar }); };
  it("November (vor dem Stichtag) : 640 €, kein Aufbau", () => {
    const n = nw("2026-11");
    expect(n.lohnkosten.gesamt).toBe(640);
    expect(n.azk.aufbau).toBe(0);
    expect(n.azk.minijob).toBeUndefined();
  });
  it("Dezember : Brutto ≤ 603 €, die 2,32 h Rest stehen im AZK (bezahlbar), nichts verloren", () => {
    const n = nw("2026-12");
    expect(n.azk.minijob).toBeTruthy();
    expect(n.azk.minijob.brutto).toBeLessThanOrEqual(603);
    expect(n.azk.minijob.brutto).toBeGreaterThan(602.8);
    expect(n.azk.aufbau).toBe(2.32);
    expect(n.azk.neu).toBe(2.32);
    expect(n.azk.bezahlbar).toBe(2.32);
    const karte = azkAuszahlungJeMa({ monat: "2026-12", sd, einsaetze: eins, merk: {}, azkKorrekturen: [], personal: [MJ16] });
    const res = berechneLohnMonat({ einsaetze: eins, sd, konfig: { nurBestaetigt: false }, monat: "2026-12", azkAuszahlungJeMa: karte });
    expect(res.rows[0].brutto).toBe(n.azk.minijob.brutto);
    expect(R2(res.rows[0].brutto + 2.32 * 16)).toBeGreaterThanOrEqual(640);
  });
});

describe("P3 · Pause des Schichtmodells (PAUSE_AUS_SCHICHTMODELL)", () => {
  normSd(roh());
  const nov = tag("2026-11-18"), dez = tag("2026-12-16");
  it("06–18 / 18–06 : November 11 h, Dezember 12 h ; 21:00–07:45 : 9,75 h → 10 h ; 22:00–08:45 : 10 h", () => {
    normSd(roh());
    expect(netMinutes("18:00", "06:00", nov)).toBe(660);
    expect(netMinutes("18:00", "06:00", dez)).toBe(720);
    expect(netMinutes("06:00", "18:00", dez)).toBe(720);
    expect(netMinutes("21:00", "07:45", nov)).toBe(585);
    expect(netMinutes("21:00", "07:45", dez)).toBe(600);
    expect(netMinutes("22:00", "08:45", dez)).toBe(600);
  });
  it("ohne Modell : die Regel von heute (07:00–15:30 → 8 h ; Büro 08:00–16:30 → 8 h) ; ohne Datum : wie heute", () => {
    expect(netMinutes("07:00", "15:30", dez)).toBe(480);
    expect(netMinutes("08:00", "16:30", dez)).toBe(480);
    expect(netMinutes("18:00", "06:00")).toBe(660);
  });
  it("die Pause des PLANS (« P45 » in der Uhrzeit-Zelle) geht vor ; die Stammdaten-Tafel ersetzt das Modell", () => {
    expect(planPauseAus("07:00-15:30 P45")).toBe(45);
    expect(planPauseAus("07:00-15:30")).toBe(null);
    expect(netMinutes("07:00", "15:30", dez, "07:00-15:30 P45")).toBe(465);
    expect(netMinutes("07:00", "15:30", nov, "07:00-15:30 P45")).toBe(480);
    normSd(roh({ schichtPausen: { "18:00-06:00": 30 } }));
    expect(netMinutes("18:00", "06:00", dez)).toBe(690);
    normSd(roh());
  });
  it("der Plan (weekEinsaetze) : 18:00–06:00 am 16.12. → net 720 ; ÜZ 4 h statt 3 h", () => {
    const sd = normSd(roh());
    const week = { tag: "KW51-2026", monday: "2026-12-14T00:00:00.000Z", blocks: [{ titles: ["OT"], days: [{}, {}, { uhrzeit: "18:00-06:00", status: "Erfolgreich" }, {}, {}, {}, {}],
      pers: [{ perDay: [{}, {}, { gemeldet: VZ.name, funktion: "100" }, {}, {}, {}, {}] }] }] };
    const e = weekEinsaetze(week).find((x) => x.tag === 2);
    expect(e.net).toBe(720);
    // die ArbZG-Messung sieht die 12 h (über dem Tagesplafond von 10 h) — nichts wird versteckt
    expect(arbzgMessung(week, VZ.name).jeTag[2]).toBe(720);
    expect(arbzgMessung(week, VZ.name).jeTag[2]).toBeGreaterThan(ARBZG_MINUTEN.tag_plafond);
    expect(stunden(lohnVoll(sd, schicht(VZ, "18:00", "06:00", "2026-12-16"), dez, null), /ueberstunden|Überstunden/i)).toBe(4);
    expect(stunden(lohnVoll(sd, schicht(VZ, "18:00", "06:00", "2026-11-18"), nov, null), /ueberstunden|Überstunden/i)).toBe(3);
  });
});

describe("P4 · Nachtzuschlag höchstens 6 h, ohne Pausenabzug in der Frühschicht (NZ_MAX_6H)", () => {
  const sd = normSd(roh());
  const nz = (von, bis, iso) => stunden(lohnVoll(sd, schicht(VZ, von, bis, iso), tag(iso), null), /nacht/i);
  it("22:00–06:30 (P30) : November 6,5 h, Dezember 6 h ; 21:00–05:30 : 6 h ; 20:00–05:00 : 5,5 h (unverändert)", () => {
    expect(nz("22:00", "06:30", "2026-11-17")).toBe(6.5);
    expect(nz("22:00", "06:30", "2026-12-15")).toBe(6);
    expect(nz("21:00", "05:30", "2026-12-15")).toBe(6);
    expect(nz("20:00", "05:00", "2026-12-15")).toBe(5.5);
    expect(nz("20:00", "05:00", "2026-11-17")).toBe(5.5);
  });
  it("Frühschicht 04:00–14:45 (P60 nach Regel) : November 1 h, Dezember 2 h", () => {
    expect(nz("04:00", "14:45", "2026-11-17")).toBe(1);
    expect(nz("04:00", "14:45", "2026-12-15")).toBe(2);
  });
  it("18:00–06:00 im Dezember (Modell ohne Pause) : 23–06 = 7 h → 6 h", () => {
    expect(nz("18:00", "06:00", "2026-12-15")).toBe(6);
  });
});

describe("P5 · Feiertagszuschlag auf die ganze Schicht, die am Feiertag BEGINNT (FZ_GANZE_SCHICHT)", () => {
  const sd = normSd(roh());
  const fz = (von, bis, iso) => stunden(lohnVoll(sd, schicht(VZ, von, bis, iso), tag(iso), null), /feiertag/i);
  it("vor dem Stichtag : 03.10. 21:00–06:00 → 3 h (anteilig) ; 02.10. → 5,5 h", () => {
    expect(fz("21:00", "06:00", "2026-10-03")).toBe(3);
    expect(fz("21:00", "06:00", "2026-10-02")).toBe(5.5);
  });
  it("Dezember : 25.12. 21:00–06:00 → die ganze Schicht 8,5 h ; 24.12. (Vorabend) → 0 ; 26.12. am Tag → 8 h", () => {
    expect(fz("21:00", "06:00", "2026-12-25")).toBe(8.5);
    expect(fz("21:00", "06:00", "2026-12-24")).toBe(0);
    expect(fz("07:00", "15:30", "2026-12-26")).toBe(8);
  });
  it("Fronleichnam : 2027 im Kalender der App ; 2026 (04.06., Monat bezahlt) bleibt draußen", () => {
    expect(deutscheFeiertage(2027)).toContain("2027-05-27");
    expect(deutscheFeiertage(2026)).not.toContain("2026-06-04");
  });
});

describe("P6 · Werkstudent ohne Zuschläge und VMA (WERKSTUDENT_OHNE_ZULAGEN)", () => {
  const sd = normSd(roh());
  it("November : Werkstudent mit NZ und VMA ; Dezember : ohne", () => {
    expect(lohnVoll(sd, schicht(WS, "22:00", "06:30", "2026-11-17"), tag("2026-11-17"), null).zu.sum).toBeGreaterThan(0);
    expect(lohnVoll(sd, schicht(WS, "22:00", "06:30", "2026-12-15"), tag("2026-12-15"), null).zu.sum).toBe(0);
    expect(zuschlaegeErlaubt(WS, {}, "2026-11-17")).toBe(true);
    expect(zuschlaegeErlaubt(WS, {}, "2026-12-15")).toBe(false);
    expect(vmaVertragErlaubt(WS, {}, "2026-11-17")).toBe(true);
    expect(vmaVertragErlaubt(WS, {}, "2026-12-15")).toBe(false);
    const eins = werktage("2026-12", 5).map((iso) => schicht(WS, "07:00", "15:30", iso));
    expect(nachweisMonat({ monat: "2026-12", name: WS.name, sd, einsaetze: eins }).lohnkosten.vmaAusgezahlt).toBe(0);
  });
  it("die Vertragsart « werkstudent_80_mz » (Feld mitZulagen) behält NZ (6 h) und VMA ; Vollzeit unverändert", () => {
    expect(vertragsart("werkstudent_80_mz")).toMatchObject({ stunden: 80, mitZulagen: true });
    expect(stunden(lohnVoll(sd, schicht(WM, "22:00", "06:30", "2026-12-15"), tag("2026-12-15"), null), /nacht/i)).toBe(6);
    expect(vmaVertragErlaubt(WM, {}, "2026-12-15")).toBe(true);
    expect(vmaVertragErlaubt(VZ, {}, "2026-12-15")).toBe(true);
    const eins = werktage("2026-12", 5).map((iso) => schicht(WM, "07:00", "15:30", iso));
    expect(nachweisMonat({ monat: "2026-12", name: WM.name, sd, einsaetze: eins }).lohnkosten.vmaAusgezahlt).toBe(40);
  });
});

describe("P7 · VMA Außendienst 25 € je Tag auf Code 999 (VMA_AUSSENDIENST_EUR)", () => {
  const ad = { [VZ.id]: "immer" };
  const eins = (monat) => werktage(monat, 5).map((iso) => schicht(VZ, "08:00", "16:30", iso, "999 Büro"));
  const vma = (sdRoh, monat) => { const sd = normSd(sdRoh); const e = eins(monat).map((x) => ({ ...x, funktion: "999 Büro" }));
    return berechneLohnMonat({ einsaetze: e, sd, konfig: { nurBestaetigt: false }, monat }).rows[0].vma; };
  it("Dezember, markiert : 5 × 25 € = 125 € ; nicht markiert : 5 × 8 € wie bisher ; November markiert : wie bisher", () => {
    expect(vma(roh({ aussendienst: ad }), "2026-12")).toBe(5 * VMA_AUSSENDIENST_EUR);
    expect(vma(roh(), "2026-12")).toBe(40);
    expect(vma(roh({ aussendienst: ad }), "2026-11")).toBe(40);
    expect(vma(roh(), "2026-11")).toBe(40);
  });
  it("Tagesmarke am Einsatz (e.aussendienst) und Liste je Tag ; der Nachweis sagt dieselbe Zahl", () => {
    const sd = normSd(roh({ aussendienst: { [VZ.id]: ["2026-12-01", "2026-12-02"] } }));
    const e = eins("2026-12").map((x) => ({ ...x, funktion: "999 Büro" }));
    e[2] = { ...e[2], aussendienst: true };
    const lm = berechneLohnMonat({ einsaetze: e, sd, konfig: { nurBestaetigt: false }, monat: "2026-12" }).rows[0];
    const nw = nachweisMonat({ monat: "2026-12", name: VZ.name, sd, einsaetze: e });
    expect(lm.vma).toBe(3 * 25 + 2 * 8);   // 01.12. und 02.12. (Liste), 03.12. (Marke am Einsatz) ; die zwei übrigen 8 €
    expect(nw.lohnkosten.vmaAusgezahlt).toBe(lm.vma);
    expect(nw.lohnkosten.vma).toBe(lm.vma);
  });
  it("Baustelle (Code 100) Vollzeit 8 h : 8 € wie bisher, auch markiert", () => {
    const sd = normSd(roh({ aussendienst: ad }));
    const e = werktage("2026-12", 1).map((iso) => schicht(VZ, "07:00", "15:30", iso));
    expect(berechneLohnMonat({ einsaetze: e, sd, konfig: { nurBestaetigt: false }, monat: "2026-12" }).rows[0].vma).toBe(8);
  });
});
