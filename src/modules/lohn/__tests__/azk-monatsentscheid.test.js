// ============================================================
//  05.11.2026 · AZK-MONATSENTSCHEID — DER LOHNMANAGER ENTSCHEIDET MONAT FÜR MONAT.
//
//  Inhaber : « B : on garde ta règle, les heures AZK sont payées le mois suivant. mais il y a des
//  exceptions.. les AZK n'entrent en jeu que si le mitarbeiter a moins travaillé le mois correspondant..
//  sinon il continue d'être reporté... tu dois créer une fonctionnalité où le lohnmanager décide mois
//  après mois » · « prend également en compte le azk abbau et aufbau, ils doivent pouvoir le décider ».
//
//  Von Hand gerechnet : Grundlohn 15 €, Minijob Soll 36 h, Tage zu 8 h (08:00–16:30).
//  Sep. 80 h → Aufbau 44 h (einbehalten −660 €) · Okt. 40 h (≥ Soll) → Aufbau 4 h · Nov. 8 h → 28 h unter Soll.
//
//  MONDE INVENTÉ : « AE-Probe », « AE-Zweit ».
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { lnAbgleichAb } from "../../../lib/lnAbgleich.js";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { azkAuszahlungJeMa, azkEntscheidUebersicht } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { AZK_ABBAU_LOHNART, AZK_AUFBAU_VORMONAT_LOHNART, AZK_AUFBAU_EINBEHALT_LOHNART } from "../../../lib/lohnarten.js";
import { azkMonatsentscheidAm, entscheidPruefen, aufbauAuszahlungStunden, abbauStunden, AZK_ENTSCHEID_ART } from "../azkMonatsentscheidRegel.js";
import { azkEinstellungAm, azkStartpunkte } from "../azkEinstellungenRegel.js";
import { darfLohn } from "../rechte.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { azkEinstellungenRepository } = await import("../azkEinstellungen.js");

const MA = { id: "ae-p", name: "AE-Probe", vertrag: "geringfuegig_36" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const tage = (montagIso, n = 5) => Array.from({ length: n }, (_, tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${montagIso}-${tag}`, name: MA.name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "AE Musterhalle", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
const EINS = [...tage("2026-09-07"), ...tage("2026-09-14"), ...tage("2026-10-05"), ...tage("2026-11-02", 1)];
let n = 0;
const ent = (monat, werte, ts = `2026-11-05T10:${String(10 + (n++ % 50)).padStart(2, "0")}:00.000Z`) => ({ id: `e-${monat}-${n}`, art: AZK_ENTSCHEID_ART, ziel: MA.id, name: MA.name, monat, werte, akteur: "Lena Lohn", ts, grund: "" });
const nw = (monat, ein = [], sd = SD) => {
  const k = azkVormonatAuto({ monat, name: MA.name, sd, einsaetze: EINS, maId: MA.id, mitAufbau: true, azkEinstellungen: ein });
  return nachweisMonat({ monat, name: MA.name, sd, einsaetze: EINS, kategorien: [], azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar, azkEinstellungen: ein });
};
const monatRes = (monat, ein = []) => {
  const karte = azkAuszahlungJeMa({ monat, sd: SD, einsaetze: EINS, merk: {}, azkKorrekturen: [], personal: [MA], azkEinstellungen: ein });
  return berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: { nurBestaetigt: false }, monat, azkAuszahlungJeMa: karte });
};

describe("① Standard (Entscheid B) : Aufbau im Folgemonat ausgezahlt — azkImKontoAb im Standard « aus »", () => {
  it("das Feld bleibt, sein Standard ist « aus » ; per Stammdaten wieder einschaltbar", () => {
    expect(lnAbgleichAb({}, "azkImKontoAb")).toBe("9999-12-31");
    expect(lnAbgleichAb({ lnAbgleichAb: "2026-09-01" }, "azkImKontoAb")).toBe("9999-12-31");
    expect(lnAbgleichAb({ azkImKontoAb: "2026-09-01" }, "azkImKontoAb")).toBe("2026-09-01");
  });
  it("September : 44 h Aufbau einbehalten (−660 €)", () => {
    const x = nw("2026-09");
    expect(x.azk).toMatchObject({ aufbau: 44, einbehalten: 44, abbau: 0, neu: 44 });
    expect(x.lohnkosten.azkAuszahlung).toMatchObject({ aufbauEuro: 660, betrag: -660 });
  });
  it("Oktober (Ist 40 ≥ Soll 36) : der September-Aufbau wird ausgezahlt (+660 €), KEIN Abbau, der neue Aufbau (4 h) einbehalten", () => {
    const x = nw("2026-10");
    expect(x.azk).toMatchObject({ vormonat: 44, abbau: 0, ausgezahlt: 44, aufbau: 4, neu: 4 });
    expect(x.lohnkosten.azkAuszahlung).toMatchObject({ vormonatEuro: 660, aufbauEuro: 60, abbauEuro: 0, betrag: 600 });
    expect(x.azk.entscheid).toMatchObject({ entschieden: false, vormonatAufbau: { verfuegbar: 44, vorschlag: 44, wert: null } });
  });
  it("November (Ist 8 < Soll 36) : Abbau vorgeschlagen, höchstens bis zum Saldo (4 h, +60 €), NEU 0", () => {
    const x = nw("2026-11");
    expect(x.azk).toMatchObject({ vormonat: 4, abbau: 4, abbauBezahlt: 4, neu: 0 });
    expect(x.azk.entscheid.abbau).toMatchObject({ defizit: 28, vorschlag: 4, wert: null });
  });
  it("wieder eingeschaltet (sd.azkImKontoAb) : Vorschlag « vortragen » — der Lohnmanager kann trotzdem « auszahlen »", () => {
    const sd = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } }, azkImKontoAb: "2026-09-01" });
    expect(nw("2026-10", [], sd).azk).toMatchObject({ ausgezahlt: 0, neu: 48 });
    expect(nw("2026-10", [ent("2026-10", { vormonatAufbau: "auszahlen" })], sd).azk).toMatchObject({ ausgezahlt: 44, neu: 4 });
  });
});

describe("② Monat ≥ Soll : nichts aus dem Konto, der Saldo wird vorgetragen", () => {
  const ein = [ent("2026-10", { vormonatAufbau: "vortragen" })];
  it("Oktober « Auf AZK-Konto vortragen » : keine Auszahlung, kein Abbau, NEU 48 (44 + 4) ; Geld nur −60 € Einbehalt", () => {
    const x = nw("2026-10", ein);
    expect(x.azk).toMatchObject({ abbau: 0, ausgezahlt: 0, neu: 48 });
    expect(x.lohnkosten.azkAuszahlung).toMatchObject({ vormonatEuro: 0, betrag: -60 });
    expect(x.kontrollen.azkKette).toBe(true);
  });
  it("November danach (unter Soll) : Abbau 28 h aus dem Saldo 48 (+420 €), der Oktober-Aufbau 4 h ausgezahlt (+60 €), NEU 16", () => {
    const x = nw("2026-11", ein);
    expect(x.azk).toMatchObject({ vormonat: 48, abbau: 28, abbauBezahlt: 28, ausgezahlt: 4, neu: 16 });
    expect(x.lohnkosten.azkAuszahlung).toMatchObject({ abbauEuro: 420, vormonatEuro: 60, betrag: 480 });
  });
});

describe("③ Der Lohnmanager überstimmt — in beide Richtungen, auch Teilmengen", () => {
  const vor = [ent("2026-10", { vormonatAufbau: "vortragen" })];
  it("November « Nicht ausgleichen (vortragen) » : kein Abbau trotz 28 h unter Soll — nur der Oktober-Aufbau (+60 €), NEU 44", () => {
    const x = nw("2026-11", [...vor, ent("2026-11", { abbau: "vortragen" })]);
    expect(x.azk).toMatchObject({ abbau: 0, ausgezahlt: 4, neu: 44 });
    expect(x.lohnkosten.azkAuszahlung.betrag).toBe(60);
  });
  it("November Abbau 10 h (Teil) : +150 € Abbau, +60 € Vormonat, NEU 34", () => {
    const x = nw("2026-11", [...vor, ent("2026-11", { abbau: 10 })]);
    expect(x.azk).toMatchObject({ abbau: 10, ausgezahlt: 4, neu: 34 });
    expect(x.lohnkosten.azkAuszahlung).toMatchObject({ abbauEuro: 150, betrag: 210 });
  });
  it("Teil gedeckelt am Saldo : 999 h → 48 h, NEU 0, nie < 0", () => {
    const x = nw("2026-11", [...vor, ent("2026-11", { abbau: 999 })]);
    expect(x.azk).toMatchObject({ abbau: 48, ausgezahlt: 0, neu: 0, ausgleich: 0 });
    expect(x.lohnkosten.azkAuszahlung.betrag).toBe(720);
  });
  it("Abbau in einem Monat ≥ Soll (Oktober, auf Entscheid) : 6 h aus dem Konto (+90 €) — der Aufbau-Teil bleibt vorgetragen", () => {
    const x = nw("2026-10", [ent("2026-10", { vormonatAufbau: "vortragen", abbau: 6 })]);
    expect(x.azk).toMatchObject({ aufbau: 4, abbau: 6, ausgezahlt: 0, neu: 42 });
    expect(x.lohnkosten.azkAuszahlung).toMatchObject({ abbauEuro: 90, aufbauEuro: 60, betrag: 30 });
    const j = azkJournalFuer({ name: MA.name, sd: SD, einsaetze: EINS, maId: MA.id, bisMonat: "2026-10", azkEinstellungen: [ent("2026-10", { vormonatAufbau: "vortragen", abbau: 6 })] });
    expect(j.filter((b) => b.monat === "2026-10").map((b) => b.art)).toEqual(expect.arrayContaining(["aufbau", "abbau"]));
    expect(j.find((b) => b.monat === "2026-10" && b.art === "abbau")).toMatchObject({ autor: "Lena Lohn", stunden: 6 });
  });
  it("Aufbau teilweise ausgezahlt : 10 von 44 h (+150 €), 34 h bleiben im Konto ; mehr als verfügbar → 44 h", () => {
    expect(nw("2026-10", [ent("2026-10", { vormonatAufbau: 10 })]).azk).toMatchObject({ ausgezahlt: 10, neu: 38 });
    expect(nw("2026-10", [ent("2026-10", { vormonatAufbau: 100 })]).azk).toMatchObject({ ausgezahlt: 44, neu: 4 });
  });
  it("die jüngste Zeile je Feld gilt ; null = zurück zum Vorschlag", () => {
    const L = [ent("2026-11", { abbau: "vortragen" }, "2026-11-05T09:00:00Z"), ent("2026-11", { abbau: 5 }, "2026-11-05T09:30:00Z")];
    expect(azkMonatsentscheidAm(L, "2026-11", MA.id).abbau.wert).toBe(5);
    expect(azkMonatsentscheidAm([...L, ent("2026-11", { abbau: null }, "2026-11-05T09:45:00Z")], "2026-11", MA.id).abbau).toBeNull();
    expect(aufbauAuszahlungStunden(null, 44)).toBe(44); expect(aufbauAuszahlungStunden("vortragen", 44)).toBe(0); expect(aufbauAuszahlungStunden(50, 44)).toBe(44);
    expect(abbauStunden(null, 28)).toBe(28); expect(abbauStunden("vortragen", 28)).toBe(0); expect(abbauStunden(-3, 28)).toBe(0);
    expect(entscheidPruefen({ maId: MA.id, monat: "2026-11", werte: { abbau: "irgendwas" } }).fehler).toBeTruthy();
    expect(entscheidPruefen({ maId: MA.id, monat: "2026-13", werte: { abbau: 2 } }).fehler).toBeTruthy();
  });
  it("die Entscheide stören die AZK-Einstellungen nicht (kein `ab`, keine Felder der Einstellungen)", () => {
    const L = [ent("2026-10", { vormonatAufbau: "vortragen" })];
    expect(azkEinstellungAm(L, "2026-12", MA.id).werte).toEqual({});
    expect(azkStartpunkte(L, MA.id).size).toBe(0);
  });
});

describe("④ Nachweis (Excel/PDF), Lohn-Monat und DATEV sagen dieselbe Zahl", () => {
  const vor = [ent("2026-10", { vormonatAufbau: "vortragen" })];
  it("Nachweis-Vorlage : AZK Aufbau / Abbau / Vormonat / NEU folgen dem Entscheid", () => {
    const x = nw("2026-11", [...vor, ent("2026-11", { abbau: 10 })]);
    const d = nachweisVorlageDaten(x);
    const wert = (label) => { for (const z of Object.values(d)) { const f = Array.isArray(z) ? z.find((e) => e && e.label === label) : null; if (f) return f.wert; } return undefined; };
    expect([wert("AZK Aufbau (-)"), wert("AZK Abbau (+)"), wert("AZK Vormonat"), wert("AZK NEU")]).toEqual([0, 10, 48, 34]);
  });
  it("Standard Oktober : DATEV 1008 44 h / +660 € und 1009 −60 € ; Brutto 600 + 660 − 60", () => {
    const res = monatRes("2026-10"); const z = datevZeilen(res, SD);
    expect(z.find((x) => x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART)).toMatchObject({ stunden: 44, betrag: 660 });
    expect(z.find((x) => x.lohnart === AZK_AUFBAU_EINBEHALT_LOHNART)).toMatchObject({ betrag: -60 });
    expect(res.rows[0].brutto).toBe(1200);
  });
  it("Oktober « vortragen » : keine 1008-Zeile, nur 1009 −60 € ; Brutto 540", () => {
    const res = monatRes("2026-10", vor); const z = datevZeilen(res, SD);
    expect(z.find((x) => x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART)).toBeUndefined();
    expect(res.rows[0].brutto).toBe(540);
  });
  it("November Abbau 10 h : DATEV 1007 10 h / 150 €, 1008 4 h / 60 € — wie der Nachweis", () => {
    const ein = [...vor, ent("2026-11", { abbau: 10 })];
    const z = datevZeilen(monatRes("2026-11", ein), SD);
    expect(z.find((x) => x.lohnart === AZK_ABBAU_LOHNART)).toMatchObject({ stunden: 10, betrag: 150 });
    expect(z.find((x) => x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART)).toMatchObject({ stunden: 4, betrag: 60 });
    expect(nw("2026-11", ein).lohnkosten.azkAuszahlung.betrag).toBe(210);
  });
  it("die Übersicht des Schirms : Vorschlag gegen Entscheid, Saldo vorher → nachher, Geld", () => {
    const ein = [...vor, ent("2026-11", { abbau: "vortragen" })];
    const [z] = azkEntscheidUebersicht({ monat: "2026-11", sd: SD, einsaetze: EINS, azkEinstellungen: ein, personal: [MA] });
    expect(z).toMatchObject({ maId: MA.id, soll: 36, ist: 8, defizit: 28, saldoVor: 48, abbau: 0, abbauVorschlag: 28, ausgezahlt: 4, neu: 44, neuVorschlag: 16, betrag: 60, betragVorschlag: 480 });
    expect(z.entscheidAbbau).toMatchObject({ wert: "vortragen", eintrag: { akteur: "Lena Lohn" } });
    const [o] = azkEntscheidUebersicht({ monat: "2026-10", sd: SD, einsaetze: EINS, azkEinstellungen: vor, personal: [MA] });
    expect(o).toMatchObject({ einbehalten: 4, folgemonat: "2026-11", folgeStunden: 4, vormonatVerfuegbar: 44, ausgezahlt: 0, neu: 48 });
  });
});

describe("⑤ Die Porte : Recht « lohn », Verlauf, geschlossener Monat eingefroren", () => {
  let abschlussRepository;
  beforeAll(async () => { ({ abschlussRepository } = await import("../../abschluss/repository.js")); }, 60000);
  beforeEach(() => { setDemo(true); setGlobalDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
  const entscheiden = (x = {}) => azkEinstellungenRepository.entscheiden({ maId: MA.id, name: MA.name, monat: "2026-11", werte: { abbau: "vortragen" }, akteur: "Lena Lohn", ...x });

  it("mit dem Lohn-Recht : neue Zeile mit Autor und Zeit, im Verlauf ; Doppelklick legt keine zweite an", async () => {
    setVerlaufAkteur({ person: "Lena Lohn", drole: "lohn" });
    const e = await entscheiden();
    expect(e).toMatchObject({ art: AZK_ENTSCHEID_ART, ziel: MA.id, monat: "2026-11", werte: { abbau: "vortragen" }, akteur: "Lena Lohn" });
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(await entscheiden()).toMatchObject({ id: e.id, wiederholung: true });
    await entscheiden({ werte: { abbau: 5 } });
    const alle = await azkEinstellungenRepository.alle();
    expect(alle).toHaveLength(2);
    expect(azkMonatsentscheidAm(alle, "2026-11", MA.id).abbau.wert).toBe(5);
    expect((await verlaufListe()).map((v) => v.aktion)).toContain("azk_monatsentscheid");
  });
  it("ohne das Lohn-Recht : verweigert, nichts gespeichert — das Lohn-Recht ist das bestehende (lohnmanager ja, fuhrpark nein)", async () => {
    setVerlaufAkteur({ person: "Frank Fuhr", drole: "fuhrpark" });
    await expect(entscheiden()).rejects.toThrow(/Keine Berechtigung/);
    expect(await azkEinstellungenRepository.alle()).toEqual([]);
    expect(darfLohn("lohn", "lohn", null)).toBe(true);
    expect(darfLohn("lohn", "fuhrpark", null)).toBe(false);
  });
  it("geschlossener Monat : der Entscheid ist eingefroren ; wieder geöffnet, änderbar", async () => {
    setVerlaufAkteur({ person: "Lena Lohn", drole: "lohn" });
    await abschlussRepository.schliessen({ monat: "2026-11", akteur: "Chefin", rolle: "chefin" });
    await expect(entscheiden()).rejects.toThrow(/2026-11.*geschlossen/);
    expect((await entscheiden({ monat: "2026-12" })).monat).toBe("2026-12");
    await abschlussRepository.oeffnen({ monat: "2026-11", akteur: "Chefin", rolle: "chefin", grund: "Korrektur AZK" });
    expect((await entscheiden()).monat).toBe("2026-11");
  }, 90000);
  it("ungültige Eingaben", async () => {
    setVerlaufAkteur({ person: "Lena Lohn", drole: "lohn" });
    await expect(entscheiden({ werte: {} })).rejects.toThrow(/Kein Entscheid/);
    await expect(entscheiden({ werte: { abbau: "auszahlen" } })).rejects.toThrow(/keine Zahl/);
    await expect(entscheiden({ monat: "2026-1" })).rejects.toThrow(/Monat/);
  });
});
