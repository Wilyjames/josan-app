// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG — DIE SIEBEN VORSCHLÄGE VON A (lib/lnOptimierung.js), AB 01.12.2026,
//  NACH DEN ANTWORTEN DES INHABERS (QCM + Korrektur 09.11.2026) : ① A + je MA ; ③ B ; ④ B ; ⑦ 8 € + Knopf ; Feiertage einstellbar.
//
//  Je Punkt : der November 2026 (vor dem Stichtag) rechnet wie bisher, der Dezember nach dem Vorschlag.
//  Mutanten : scripts/ln-optimierung-mutanten.mjs schaltet je EINE Konstante um — der Block « P<n> » muss rot werden.
//
//  MONDE INVENTÉ : « Testperson Fiktiv » & Co., Grundlohn 15 €, keine echte Person, kein echter Betrag.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, lohnVoll, netMinutes, statusWirkung, deutscheFeiertage } from "../../../lib/lohn.js";
import { zuschlaegeErlaubt, vmaVertragErlaubt, vertragsart } from "../../../lib/vertrag.js";
import { lnOptAb, LN_OPT_FELDER, sdOhneAbgleich } from "../../../lib/lnAbgleich.js";
import { LN_OPTIMIERUNG_AB, VMA_AUSSENDIENST_EUR, MINIJOB_GRENZE_EUR, planPauseAus, PAUSE_AUS_SCHICHTMODELL, NZ_MAX_6H, azkModusSetzen, azkModusVon, azkImKontoGilt, vmaAussendienstEur, vmaAussendienstEurSetzen, aussendienstUmschalten, aussendienstKnopfZeile, aussendienstTage } from "../../../lib/lnOptimierung.js";
import { feiertageJahr, feiertagHinzufuegen, feiertagEntfernen, feiertagJahrZuruecksetzen, feiertagKalenderNamen } from "../../../lib/feiertagListe.js";
import { bueroLohnMonat, bueroDatevZeilen } from "../buero.js";
import { mindestJeTag } from "../logic.js";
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
  it("je Mitarbeiter (AZK_MODUS_JE_MA) : « auszahlen » für EINEN MA zahlt seinen November-Aufbau im Dezember — die anderen tragen vor", () => {
    const sdA = normSd({ ...azkModusSetzen(roh(), VZ.id, "auszahlen") });
    expect(azkModusVon(sdA, VZ)).toBe("auszahlen");
    expect(azkModusVon(sdA, MJ)).toBe("");
    expect(azkImKontoGilt(sdA, "2026-12", VZ)).toBe(false);
    expect(azkImKontoGilt(sdA, "2026-12", MJ)).toBe(true);
    const dez = nw(VZ, VZ_EINS, "2026-12", sdA);
    expect(dez.azk.ausgezahlt).toBe(4); expect(dez.azk.neu).toBe(0);
    const mj = nw(MJ, MJ_EINS, "2026-12", sdA);
    expect(mj.azk.ausgezahlt).toBe(0); expect(mj.azk.neu).toBe(80);
    // der Standard zurück : der Eintrag verschwindet
    const zurueck = azkModusSetzen(sdA, VZ.id, "");
    expect(zurueck.azkModus).toBeUndefined();
    // vor dem Stichtag ändert der Modus nichts (November : wie bisher)
    expect(azkImKontoGilt(normSd(azkModusSetzen(roh(), VZ.id, "vortragen")), "2026-11", VZ)).toBe(azkImKontoGilt(normSd(roh()), "2026-11", VZ));
  });
});

describe("P2 · Minijob : das Brutto an der Minijob-Grenze, der Rest ins AZK (MINIJOB_REST_INS_AZK)", () => {
  // Grundlohn 16 € : 40 h = 640 € > 603 € (Satz erfunden).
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

describe("P3 · Pause : die Regel der App bleibt (le propriétaire B — PAUSE_AUS_SCHICHTMODELL = false)", () => {
  normSd(roh());
  const nov = tag("2026-11-18"), dez = tag("2026-12-16");
  it("die Konstante ist aus ; Dezember rechnet wie November : 18–06 → 11 h, 21:00–07:45 → 9,75 h", () => {
    expect(PAUSE_AUS_SCHICHTMODELL).toBe(false);
    normSd(roh());
    for (const [von, bis] of [["18:00", "06:00"], ["06:00", "18:00"], ["21:00", "07:45"], ["22:00", "08:45"], ["07:00", "15:30"], ["08:00", "16:30"]]) {
      expect(netMinutes(von, bis, dez), `${von}-${bis}`).toBe(netMinutes(von, bis, nov));
    }
    expect(netMinutes("18:00", "06:00", dez)).toBe(660);
    expect(netMinutes("21:00", "07:45", dez)).toBe(585);
    expect(netMinutes("07:00", "15:30", dez)).toBe(480);
  });
  it("die Pause des Plans (« P45 ») und die Stammdaten-Tafel zählen nicht (der Code bleibt, aus)", () => {
    expect(planPauseAus("07:00-15:30 P45")).toBe(45);
    expect(netMinutes("07:00", "15:30", dez, "07:00-15:30 P45")).toBe(480);
    normSd(roh({ schichtPausen: { "18:00-06:00": 30 } }));
    expect(netMinutes("18:00", "06:00", dez)).toBe(660);
    normSd(roh());
  });
  it("der Plan (weekEinsaetze) : 18:00–06:00 am 16.12. → net 660 ; ÜZ 3 h wie im November", () => {
    const sd = normSd(roh());
    const week = { tag: "KW51-2026", monday: "2026-12-14T00:00:00.000Z", blocks: [{ titles: ["OT"], days: [{}, {}, { uhrzeit: "18:00-06:00", status: "Erfolgreich" }, {}, {}, {}, {}],
      pers: [{ perDay: [{}, {}, { gemeldet: VZ.name, funktion: "100" }, {}, {}, {}, {}] }] }] };
    const e = weekEinsaetze(week).find((x) => x.tag === 2);
    expect(e.net).toBe(660);
    expect(arbzgMessung(week, VZ.name).jeTag[2]).toBe(660);
    expect(ARBZG_MINUTEN.tag_plafond).toBeGreaterThan(0);
    expect(stunden(lohnVoll(sd, schicht(VZ, "18:00", "06:00", "2026-12-16"), dez, null), /ueberstunden|Überstunden/i)).toBe(3);
    expect(stunden(lohnVoll(sd, schicht(VZ, "18:00", "06:00", "2026-11-18"), nov, null), /ueberstunden|Überstunden/i)).toBe(3);
  });
});

describe("P4 · Nachtzuschlag : 23–06 ohne Deckel, wie bisher (le propriétaire B — NZ_MAX_6H = false)", () => {
  const sd = normSd(roh());
  const nz = (von, bis, iso) => stunden(lohnVoll(sd, schicht(VZ, von, bis, iso), tag(iso), null), /nacht/i);
  it("die Konstante ist aus ; Dezember = November für jede Schicht", () => {
    expect(NZ_MAX_6H).toBe(false);
    for (const [von, bis] of [["22:00", "06:30"], ["21:00", "05:30"], ["20:00", "05:00"], ["04:00", "14:45"], ["18:00", "06:00"]]) {
      expect(nz(von, bis, "2026-12-15"), `${von}-${bis}`).toBe(nz(von, bis, "2026-11-17"));
    }
  });
  it("22:00–06:30 : 6,5 h (kein Deckel) ; Frühschicht 04:00–14:45 : 1 h (Pausenabzug wie bisher)", () => {
    expect(nz("22:00", "06:30", "2026-12-15")).toBe(6.5);
    expect(nz("04:00", "14:45", "2026-12-15")).toBe(1);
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
  it("die Vertragsart « werkstudent_80_mz » (Feld mitZulagen) behält NZ (6,5 h, ohne Deckel) und VMA ; Vollzeit unverändert", () => {
    expect(vertragsart("werkstudent_80_mz")).toMatchObject({ stunden: 80, mitZulagen: true });
    expect(stunden(lohnVoll(sd, schicht(WM, "22:00", "06:30", "2026-12-15"), tag("2026-12-15"), null), /nacht/i)).toBe(6.5);
    expect(vmaVertragErlaubt(WM, {}, "2026-12-15")).toBe(true);
    expect(vmaVertragErlaubt(VZ, {}, "2026-12-15")).toBe(true);
    const eins = werktage("2026-12", 5).map((iso) => schicht(WM, "07:00", "15:30", iso));
    expect(nachweisMonat({ monat: "2026-12", name: WM.name, sd, einsaetze: eins }).lohnkosten.vmaAusgezahlt).toBe(40);
  });
});

describe("P7 · VMA Außendienst 8 € je Tag auf Code 999, einstellbar (VMA_AUSSENDIENST_EUR)", () => {
  const ad = { [VZ.id]: "immer" };
  const eins = (monat, von = "08:00", bis = "16:30") => werktage(monat, 5).map((iso) => schicht(VZ, von, bis, iso, "999 Büro"));
  const vma = (sdRoh, monat, von, bis) => { const sd = normSd(sdRoh);
    return berechneLohnMonat({ einsaetze: eins(monat, von, bis), sd, konfig: { nurBestaetigt: false }, monat }).rows[0].vma || 0; };
  it("Standard 8 € ; Dezember, markiert, 4-h-Tage : 5 × 8 € (auch unter 8 h) ; nicht markiert : 0 ; November : wie bisher", () => {
    expect(VMA_AUSSENDIENST_EUR).toBe(8);
    expect(vmaAussendienstEur({})).toBe(8);
    expect(vma(roh({ aussendienst: ad }), "2026-12", "08:00", "12:00")).toBe(5 * 8);
    expect(vma(roh(), "2026-12", "08:00", "12:00")).toBe(0);
    expect(vma(roh({ aussendienst: ad }), "2026-11", "08:00", "12:00")).toBe(0);
    expect(vma(roh({ aussendienst: ad }), "2026-12")).toBe(40);
  });
  it("der Satz in den Stammdaten (sd.vmaAussendienstEur, Lohn › Konditionen) : 25 € → 125 € ; ungültig → abgelehnt", () => {
    const sd25 = vmaAussendienstEurSetzen(roh({ aussendienst: ad }), "25");
    expect(sd25.vmaAussendienstEur).toBe(25);
    expect(vma(sd25, "2026-12")).toBe(125);
    expect(vmaAussendienstEurSetzen(roh(), "150")).toBe(null);
    expect(vmaAussendienstEurSetzen(roh(), "abc")).toBe(null);
    expect(vmaAussendienstEurSetzen({ vmaAussendienstEur: 25 }, "").vmaAussendienstEur).toBeUndefined();
  });
  it("Tagesmarke am Einsatz (e.aussendienst) und Liste je Tag ; der Nachweis sagt dieselbe Zahl", () => {
    const sd = normSd(roh({ vmaAussendienstEur: 25, aussendienst: { [VZ.id]: ["2026-12-01", "2026-12-02"] } }));
    const e = eins("2026-12");
    e[2] = { ...e[2], aussendienst: true };
    const lm = berechneLohnMonat({ einsaetze: e, sd, konfig: { nurBestaetigt: false }, monat: "2026-12" }).rows[0];
    const nw = nachweisMonat({ monat: "2026-12", name: VZ.name, sd, einsaetze: e });
    expect(lm.vma).toBe(3 * 25 + 2 * 8);
    expect(nw.lohnkosten.vmaAusgezahlt).toBe(lm.vma);
    expect(nw.lohnkosten.vma).toBe(lm.vma);
  });
  it("Baustelle (Code 100) Vollzeit 8 h : 8 € wie bisher, auch markiert", () => {
    const sd = normSd(roh({ aussendienst: ad, vmaAussendienstEur: 25 }));
    const e = werktage("2026-12", 1).map((iso) => schicht(VZ, "07:00", "15:30", iso));
    expect(berechneLohnMonat({ einsaetze: e, sd, konfig: { nurBestaetigt: false }, monat: "2026-12" }).rows[0].vma).toBe(8);
  });
});

describe("P8 · Feiertage einstellbar (lib/feiertagListe.js) — der FZ liest die Liste", () => {
  const fz = (sd, von, bis, iso) => stunden(lohnVoll(sd, schicht(VZ, von, bis, iso), tag(iso), null), /feiertag/i);
  const sd0 = () => normSd(roh());
  it("Startliste = der Kalender (Hessen) mit Namen ; ohne Eingriff nichts geschrieben", () => {
    const j = feiertageJahr(sd0(), 2027);
    expect(j.eigen).toBe(false);
    expect(j.tage.map((t) => t.datum)).toEqual(deutscheFeiertage(2027));
    expect(j.tage.find((t) => t.datum === "2027-05-27").name).toBe("Fronleichnam");
    expect(feiertagKalenderNamen(2027)["2027-12-25"]).toBe("1. Weihnachtstag");
  });
  it("ein HINZUGEFÜGTER Tag (16.06.2027, « Betriebsfeiertag ») trägt FZ ; der Kalender des Jahres bleibt", () => {
    const vorher = sd0();
    expect(fz(vorher, "07:00", "15:30", "2027-06-16")).toBe(0);
    const r = feiertagHinzufuegen(vorher, "2027-06-16", "Betriebsfeiertag");
    expect(r.fehler).toBeUndefined();
    const sd = normSd(r.sd);
    expect(fz(sd, "07:00", "15:30", "2027-06-16")).toBe(8);
    expect(fz(sd, "07:00", "15:30", "2027-12-27")).toBe(0);
    expect(fz(sd, "07:00", "15:30", "2027-12-25")).toBe(8);
    expect(fz(sd, "07:00", "15:30", "2027-05-27")).toBe(8);
    const j = feiertageJahr(sd, 2027);
    expect(j.eigen).toBe(true);
    expect(j.tage.find((t) => t.datum === "2027-06-16").name).toBe("Betriebsfeiertag");
    expect(j.tage.length).toBe(deutscheFeiertage(2027).length + 1);
    // die anderen Jahre bleiben beim Kalender
    expect(feiertageJahr(sd, 2028).eigen).toBe(false);
  });
  it("ein ENTFERNTER Tag (Fronleichnam 27.05.2027) trägt keinen FZ mehr ; doppelt / ungültig → Fehler", () => {
    expect(fz(sd0(), "07:00", "15:30", "2027-05-27")).toBe(8);
    const r = feiertagEntfernen(sd0(), "2027-05-27");
    const sd = normSd(r.sd);
    expect(fz(sd, "07:00", "15:30", "2027-05-27")).toBe(0);
    expect(fz(sd, "07:00", "15:30", "2027-05-06")).toBe(8);   // Christi Himmelfahrt bleibt
    expect(feiertagHinzufuegen(sd, "2027-12-25", "x").fehler).toBeTruthy();
    expect(feiertagHinzufuegen(sd, "2027-02-30", "x").fehler).toBeTruthy();
    expect(feiertagEntfernen(sd, "2027-05-27").fehler).toBeTruthy();
    // zurück zum Kalender
    const z = normSd(feiertagJahrZuruecksetzen(sd, 2027).sd);
    expect(fz(z, "07:00", "15:30", "2027-05-27")).toBe(8);
    expect(feiertageJahr(z, 2027).eigen).toBe(false);
  });
});

describe("P10 · 8-h-Minimum nur Baustelle, nicht Büro (MINDEST_NUR_BAUSTELLE)", () => {
  const zeile = (iso, netMin, funktion) => ({ date: iso, funktion, L: { netMin, rate: 15 } });
  it("Büro (999) 6 h : kein Boden ; Baustelle 6 h : 2 h Aufstockung", () => {
    expect(mindestJeTag([zeile("2026-12-15", 360, "999 Büro")], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-12-15", 360, "100 SI")], { sd: {} }).eur).toBe(30);
    const sd = normSd(roh());
    const res = berechneLohnMonat({ einsaetze: [schicht(VZ, "08:00", "14:00", "2026-12-15", "999 Büro")], sd, konfig: { nurBestaetigt: false }, monat: "2026-12" });
    expect(res.rows[0].mindest || 0).toBe(0);
    const bs = berechneLohnMonat({ einsaetze: [schicht(VZ, "08:00", "14:00", "2026-12-15")], sd, konfig: { nurBestaetigt: false }, monat: "2026-12" });
    expect(bs.rows[0].mindest).toBe(30);
  });
});

describe("P11 · der Knopf « Außendienst » (sd.aussendienst) — Baustelle 999 und Büro-Einträge", () => {
  it("umschalten : der Tag kommt in die Liste und geht wieder ; « immer » lässt sich nicht umschalten", () => {
    const a = aussendienstUmschalten(roh(), VZ.id, "2026-12-03");
    expect(aussendienstTage(a, VZ.id)).toEqual(["2026-12-03"]);
    const b = aussendienstUmschalten(a, VZ.id, "2026-12-03");
    expect(b.aussendienst).toBeUndefined();
    expect(aussendienstUmschalten(roh({ aussendienst: { [VZ.id]: "immer" } }), VZ.id, "2026-12-03")).toBe(null);
  });
  it("der Knopf steht an 999- und Büro-Zeilen ab dem 01.12.2026 — nicht an Code 100, nicht im November", () => {
    const sd = normSd(roh());
    expect(aussendienstKnopfZeile(sd, { art: "einsatz", datum: "2026-12-03", code: "999", buero: true })).toBe(true);
    expect(aussendienstKnopfZeile(sd, { art: "kategorie", datum: "2026-12-03", kategorie: "buero" })).toBe(true);
    expect(aussendienstKnopfZeile(sd, { art: "einsatz", datum: "2026-12-03", code: "100" })).toBe(false);
    expect(aussendienstKnopfZeile(sd, { art: "einsatz", datum: "2026-11-27", code: "999", buero: true })).toBe(false);
  });
  it("Baustelle : ein 4-h-Tag 999, per Knopf markiert → 8 € ; wieder entfernt → 0", () => {
    const e = [schicht(VZ, "08:00", "12:00", "2026-12-03", "999 Büro")];
    const an = normSd(aussendienstUmschalten(roh(), VZ.id, "2026-12-03"));
    expect(berechneLohnMonat({ einsaetze: e, sd: an, konfig: { nurBestaetigt: false }, monat: "2026-12" }).rows[0].vma).toBe(8);
    const nw = nachweisMonat({ monat: "2026-12", name: VZ.name, sd: an, einsaetze: e });
    expect(nw.zeilen.find((z) => z.datum === "2026-12-03").vma).toBe(8);
    const aus = normSd(aussendienstUmschalten(an, VZ.id, "2026-12-03"));
    expect(berechneLohnMonat({ einsaetze: e, sd: aus, konfig: { nurBestaetigt: false }, monat: "2026-12" }).rows[0].vma || 0).toBe(0);
  });
  it("Büro-Einträge (state:buero) : markierter Tag → vmaAussendienst neben dem Bürolohn + DATEV-Zeile VMA ; ohne Marke : auf das Byte wie bisher", () => {
    const eintr = [{ maId: VZ.id, datum: "2026-12-03", stunden: 4, geprueft: true }, { maId: VZ.id, datum: "2026-12-04", stunden: 8, geprueft: true }];
    const sdOhne = normSd(roh());
    const ohne = bueroLohnMonat(eintr, sdOhne, "2026-12");
    expect(ohne[VZ.id].vmaAussendienst).toBeUndefined();
    expect(bueroDatevZeilen(ohne, sdOhne, "2026-12").length).toBe(1);
    const sd = normSd(aussendienstUmschalten(roh(), VZ.id, "2026-12-03"));
    const mit = bueroLohnMonat(eintr, sd, "2026-12");
    expect(mit[VZ.id].betrag).toBe(ohne[VZ.id].betrag);
    expect(mit[VZ.id].vmaAussendienst).toEqual({ tage: 1, satz: 8, betrag: 8 });
    const dv = bueroDatevZeilen(mit, sd, "2026-12");
    expect(dv.length).toBe(2);
    expect(dv.find((z) => z.bezeichnung === "Verpflegungsmehraufwand (VMA)").betrag).toBe(8);
    // November : kein VMA Außendienst (vor dem Stichtag)
    const nov = bueroLohnMonat([{ maId: VZ.id, datum: "2026-11-26", stunden: 4, geprueft: true }], normSd(aussendienstUmschalten(roh(), VZ.id, "2026-11-26")), "2026-11");
    expect(nov[VZ.id].vmaAussendienst).toBeUndefined();
    // der Büro-Nachweis : die Büro-Zeile des Tages trägt die 8 €
    const nw = nachweisMonat({ monat: "2026-12", name: VZ.name, sd, einsaetze: [], kategorien: [{ datum: "2026-12-03", kuerzel: "Büro", stunden: 4 }, { datum: "2026-12-04", kuerzel: "Büro", stunden: 8 }] });
    expect(nw.zeilen.find((z) => z.datum === "2026-12-03").vma).toBe(8);
    expect(nw.zeilen.find((z) => z.datum === "2026-12-04").vma).toBe(0);
  });
});
