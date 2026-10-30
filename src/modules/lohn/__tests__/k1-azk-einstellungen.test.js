// ============================================================
//  30.10.2026 · K1-AZK — « n'oublie pas les Einstellungen du AZK, avec le
//  Grundlohn usw. » (Inhaber). Bank der AZK-Einstellungen :
//   ① ohne Eintrag (oder nur fremde / spätere Einträge) : nachweisMonat
//     rechnet GENAU wie vorher — kein bestehender Monat ändert sich ;
//   ② Soll aus Wochenstunden (Standard), MA vor Standard, vor `ab` der Vertrag ;
//   ③ Soll aus Arbeitstage × Tagesreferenz — die Tagesreferenz ist die der
//     ÜZ-Regel (EINE Referenz, K3 #43 6524555703), kein eigenes Feld ;
//   ④ Startsaldo = Vormonat seines Monats ; die Kette steigt nicht tiefer,
//     der Journal endet auf demselben Saldo ; ein Hand-Vormonat geht vor ;
//   ⑤ Grenzen sind Merkmale, sie kappen nichts (azkKette bleibt wahr) ;
//   ⑥ Büro-Konto bekommt keine Einstellung (n°143) ; die PDF-Reihe nimmt sie mit ;
//   ⑦ Rücknahme zählt nicht mehr ; `null` beim MA = wieder der Standard ;
//   ⑧ die Porte : torWache lohn, append-only, Grund bei Rücknahme,
//     geschlossener Monat, nur eindeutige Werte, Verlauf.
//  Auf ad11ace5f rot (Modul und Parameter fehlen), mit K1-AZK grün.
//  DATEN ERFUNDEN : « P-K1-AZK ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import * as LOHN from "../../../lib/lohn.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer, nachweisReihe, azkMerkKey } from "../nachweis.js";
import { azkEinstellungenFuer, azkEinstellungAm, tagesreferenzAm, ZIEL_STANDARD } from "../azkEinstellungenRegel.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => { GLOCKEN.push(n); return n; }, zurueckziehen: async () => {} } };
});
const GLOCKEN = [];   // die Glocken, die die Porte läutet (die Fabrik oben liest sie erst beim Aufruf)
const { azkEinstellungenRepository, EIN_GRUND_FEHLT, EIN_GRENZEN } = await import("../azkEinstellungen.js");

const NAME = "P-K1-AZK", MA_ID = "m-k1-azk";
const SD = normSd({ mitarbeiter: [{ id: MA_ID, name: NAME, vertrag: "vollzeit_168" }], loehne: { [MA_ID]: { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] } });
const einsatz = (id, mondayIso) => ({ id, name: NAME, monday: new Date(mondayIso + "T00:00:00.000Z").toISOString(), tag: 0,
  funktion: "225 ARB W", von: "06:00", bis: "14:30", net: 480, baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: "06:00-14:30",
  date: new Date(mondayIso + "T00:00:00.000Z") });
const EIN = [einsatz("k1-okt", "2026-10-05"), einsatz("k1-nov", "2026-11-02")];   // je 8 h Ist
const zeile = (ziel, ab, werte, extra = {}) => ({ id: `t-${ziel}-${ab}-${Object.keys(werte).join("")}`, ziel, ab, werte, akteur: "Lora Lohn", ts: `${ab}-02T00:00:00Z`, zurueckgenommen: null, ...extra });
const nw = (monat, azkEinstellungen, extra = {}) => nachweisMonat({ monat, name: NAME, sd: SD, einsaetze: EIN, azkEinstellungen, ...extra });

describe("K1-AZK · die Regel in Nachweis und Kette", () => {
  it("① ohne Eintrag : nichts ändert sich (leer, fremd, später)", () => {
    const vorher = nw("2026-11", undefined);
    expect(vorher.azk.soll).toBe(168);
    expect(nw("2026-11", [])).toEqual(vorher);
    expect(nw("2026-11", [zeile("m-anderer", "2026-01", { wochenstunden: 20 })])).toEqual(vorher);
    expect(nw("2026-11", [zeile(ZIEL_STANDARD, "2026-12", { wochenstunden: 20, obergrenze: 10 })])).toEqual(vorher);
    expect(azkVormonatAuto({ monat: "2026-12", name: NAME, sd: SD, einsaetze: EIN, maId: MA_ID, azkEinstellungen: [] }))
      .toBe(azkVormonatAuto({ monat: "2026-12", name: NAME, sd: SD, einsaetze: EIN, maId: MA_ID }));
  });

  it("② Soll aus Wochenstunden : Standard, MA vor Standard, vor `ab` der Vertrag", () => {
    const L = [zeile(ZIEL_STANDARD, "2026-11", { wochenstunden: 40 })];
    expect(nw("2026-11", L).azk).toMatchObject({ soll: 173.33, ist: 8, abbau: 165.33, neu: -165.33, sollQuelle: "azk-einstellung" });
    expect(nw("2026-10", L).azk.soll).toBe(168);
    const M = [...L, zeile(MA_ID, "2026-11", { wochenstunden: 20 })];
    expect(nw("2026-11", M).azk.soll).toBe(86.67);
    expect(nw("2026-11", M).kontrollen.azkKette).toBe(true);
  });

  it("③ Soll aus Arbeitstage × Tagesreferenz der ÜZ-Regel ; kein zweites Feld", () => {
    expect(nw("2026-11", [zeile(MA_ID, "2026-11", { arbeitstage: 4 })]).azk.soll).toBe(138.67);   // 8 h × 4 × 52 ÷ 12
    expect(azkEinstellungAm([], "2026-11", MA_ID, SD).tagesreferenz).toEqual({ stunden: 8, ab: null });   // ohne ÜZ-Regel : 8 h
    // Die ÜZ-Regel von feat/lohn-zuschlaege-selbst : 7,5 h ab 01.11. ; der Oktober bleibt bei 8 h.
    const uez = { id: "z-uez", name: "Überstundenzuschlag (ÜZ)", typ: "ueberstunden", proz: 25, aktiv: true, referenzStunden: 7.5, gueltigAb: "2026-11-01", lohnart: 8104 };
    const sdU = { ...SD, zuschlaege: { regeln: [uez], feiertage: [] } };
    const L = [zeile(MA_ID, "2026-10", { arbeitstage: 4 })];
    const mitU = (monat) => nachweisMonat({ monat, name: NAME, sd: sdU, einsaetze: EIN, azkEinstellungen: L }).azk.soll;
    expect(mitU("2026-10")).toBe(138.67);
    if (typeof LOHN.referenzStundenVon === "function") {   // nach dem Train (feat/lohn-zuschlaege-selbst im Socle)
      expect(tagesreferenzAm(sdU, "2026-11")).toEqual({ stunden: 7.5, ab: "2026-11-01" });
      expect(mitU("2026-11")).toBe(130);   // 7,5 h × 4 × 52 ÷ 12
    } else {   // vorher : es gibt keine ÜZ-Regel in der App, die Referenz ist der Standard
      expect(tagesreferenzAm(sdU, "2026-11")).toEqual({ stunden: 8, ab: null });
      expect(mitU("2026-11")).toBe(138.67);
    }
  });

  it("④ Startsaldo : Vormonat seines Monats, Kette und Journal gleich, Hand geht vor", () => {
    const L = [zeile(MA_ID, "2026-11", { startSaldo: 50 }, { grund: "Übernahme Papierkonto" })];
    const kette = (monat, merk = {}) => azkVormonatAuto({ monat, name: NAME, sd: SD, einsaetze: EIN, maId: MA_ID, merk, azkEinstellungen: L });
    expect(azkVormonatAuto({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EIN, maId: MA_ID })).toBe(-160);   // ohne : Oktober zählt
    expect(kette("2026-11")).toBe(50);   // mit : der Oktober liegt unter dem Start
    expect(kette("2026-12")).toBe(-110);
    const j = azkJournalFuer({ name: NAME, sd: SD, einsaetze: EIN, maId: MA_ID, bisMonat: "2026-12", azkEinstellungen: L });
    const s = j.find((b) => b.art === "startsaldo");
    expect(s).toMatchObject({ monat: "2026-11", danach: 50, grund: "Übernahme Papierkonto" });
    expect(j[j.length - 1].danach).toBe(-110);
    const merk = { [azkMerkKey(MA_ID, "2026-11", null)]: { azkVormonat: 7 } };
    expect(kette("2026-11", merk)).toBe(7);
  });

  it("⑤ Grenzen : Merkmal am Saldo, keine Kappung", () => {
    const n = nw("2026-11", [zeile(ZIEL_STANDARD, "2026-11", { untergrenze: -100, obergrenze: 100 })], { azkVormonat: 0 });
    expect(n.azk).toMatchObject({ neu: -160, untergrenze: -100, unterUntergrenze: true, obergrenze: 100, ueberObergrenze: false });
    expect(n.kontrollen.azkKette).toBe(true);
  });

  it("⑥ Büro bekommt keine Einstellung ; die PDF-Reihe nimmt sie mit", () => {
    const L = [zeile(ZIEL_STANDARD, "2026-11", { wochenstunden: 40 }), zeile("m-anderer", "2026-11", { wochenstunden: 1 })];
    expect(azkEinstellungenFuer(L, { maId: MA_ID, bereich: "buero" })).toEqual([]);
    expect(azkEinstellungenFuer(L, { maId: MA_ID, bereich: "baustelle" }).map((e) => e.ziel)).toEqual([ZIEL_STANDARD]);
    const reihe = nachweisReihe({ name: NAME, sd: SD, einsaetze: EIN, maId: MA_ID, monate: ["2026-11"], azkEinstellungen: L });
    expect(reihe[0].azk.soll).toBe(173.33);
  });

  it("⑦ Rücknahme zählt nicht ; `null` beim MA = wieder der Standard", () => {
    const L = [zeile(ZIEL_STANDARD, "2026-10", { wochenstunden: 40 }), zeile(MA_ID, "2026-10", { wochenstunden: 20 })];
    expect(azkEinstellungAm(L, "2026-11", MA_ID).werte.wochenstunden).toBe(20);
    expect(azkEinstellungAm([...L, zeile(MA_ID, "2026-11", { wochenstunden: null })], "2026-11", MA_ID).werte.wochenstunden).toBe(40);
    const zurueck = [L[0], { ...L[1], zurueckgenommen: { grund: "Irrtum", akteur: "x", ts: "t" } }];
    expect(azkEinstellungAm(zurueck, "2026-11", MA_ID)).toMatchObject({ werte: { wochenstunden: 40 }, quelle: { wochenstunden: { ziel: "standard", ab: "2026-10" } } });
  });
});

describe("K1-AZK · die Porte", () => {
  beforeEach(() => { GLOCKEN.length = 0; setDemo(true); setGlobalDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
  const lohnbuero = () => setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" });
  const setzen = (x = {}) => azkEinstellungenRepository.setzen({ ziel: MA_ID, name: NAME, ab: "2026-11", werte: { wochenstunden: 38.5 }, akteur: "Lora Lohn", ...x });

  it("⑧a torWache lohn : der Lohnbüro schreibt, der Fuhrpark nicht", async () => {
    lohnbuero();
    expect((await setzen()).werte).toEqual({ wochenstunden: 38.5 });
    setVerlaufAkteur({ person: "Frank Fuhrpark", drole: "fuhrpark" });
    await expect(setzen()).rejects.toThrow(/Keine Berechtigung/);
  });

  it("⑧b append-only : neue Zeile statt Überschreiben, Rücknahme markiert mit Grund", async () => {
    lohnbuero();
    const a = await setzen();
    expect(await setzen()).toMatchObject({ id: a.id, wiederholung: true });   // Doppelklick : keine zweite Zeile
    await setzen({ werte: { wochenstunden: 30 } });
    await expect(azkEinstellungenRepository.zuruecknehmen({ id: a.id, grund: " " })).rejects.toThrow(EIN_GRUND_FEHLT);
    await azkEinstellungenRepository.zuruecknehmen({ id: a.id, grund: "Tippfehler", akteur: "Lora Lohn" });
    const alle = await azkEinstellungenRepository.alle();
    expect(alle).toHaveLength(2);
    expect(alle[0].zurueckgenommen).toMatchObject({ grund: "Tippfehler" });
    expect(alle[0].werte).toEqual({ wochenstunden: 38.5 });
    expect(GLOCKEN.filter((g) => g.an === "ma:" + MA_ID).map((g) => g.titel)).toEqual(["AZK-Einstellung", "AZK-Einstellung", "AZK-Einstellung zurückgenommen"]);
    const aktionen = (await verlaufListe()).map((v) => v.aktion);
    expect(aktionen).toEqual(expect.arrayContaining(["azk_einstellung_gesetzt", "azk_einstellung_zurueckgenommen"]));
  });

  it("⑧c geschlossener Monat : ab davor oder darin verweigert, danach erlaubt", async () => {
    lohnbuero();
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "chefin" });
    await expect(setzen({ ab: "2026-08" })).rejects.toThrow(/2026-09.*geschlossen/);
    await expect(setzen({ ab: "2026-09" })).rejects.toThrow(/geschlossen/);
    expect((await setzen({ ab: "2026-10" })).ab).toBe("2026-10");
  });

  it("⑧d nur Eindeutiges : offene Regeln, Startsaldo als Standard, verkehrte Grenzen", async () => {
    lohnbuero();
    await expect(setzen({ werte: { uebertragJahr: "verfall" } })).rejects.toThrow(/nicht wählbar/);
    await expect(setzen({ werte: { ueberstunden: "auszahlung" } })).rejects.toThrow(/nicht wählbar/);
    await expect(setzen({ werte: { tagesreferenz: 7.5 } })).rejects.toThrow(/Unbekanntes Feld/);   // EINE Referenz : die der ÜZ-Regel
    await expect(setzen({ ziel: ZIEL_STANDARD, werte: { startSaldo: 10 } })).rejects.toThrow(/nur je Mitarbeiter/);
    await expect(setzen({ werte: { untergrenze: 50, obergrenze: 10 } })).rejects.toThrow(EIN_GRENZEN);
    await expect(setzen({ ab: "2026-13" })).rejects.toThrow(/Monat/);
    await expect(setzen({ werte: {} })).rejects.toThrow(/Kein Wert/);
    expect(await azkEinstellungenRepository.alle()).toEqual([]);
    expect((await setzen({ werte: { lohnArt: "monat", monatslohn: "3100,50", uebertragJahr: "voll" } })).werte)
      .toEqual({ lohnArt: "monat", monatslohn: 3100.5, uebertragJahr: "voll" });
  });
});
