// ============================================================
//  COCKPIT-TEST K3 · Kapitel 18 — « Lohnvorbereitung und Monatsabschluss »
//  (Beschreibung, Projektstand 29.10.2026, Zeilen 852–895), mit dem
//  Arbeitszeitkonto (AZK) des Monats.
//
//  Eine Bank je Punkt des Katalogs docs/COCKPIT-TEST/ERGEBNIS-k3-k18.md.
//  GRÜN = Wache (heute auf ad11ace5f erfüllt). ROT = die Bank scheitert heute
//  und wird grün, sobald der Fix-Zweig im Train ist. Kein Fix auf diesem Zweig.
//  Alle Namen sind Testnamen mit dem Präfix TEST-COCKPIT.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { normSd, statusWirkung, netMinutes, pauseMinFor, istEinsatz } from "../../lib/lohn.js";
import {
  berechneLohnMonat, maMonatDetail, datevZeilen, csvDatev, abzuegeJeMitarbeiter, mitAbzuegen,
} from "../../modules/lohn/logic.js";
import { bueroLohnMonat, bueroDatevZeilen } from "../../modules/lohn/buero.js";
import { kategorienAusDaten, nachweisMonat } from "../../modules/lohn/nachweis.js";
import { lohnRepository } from "../../modules/lohn/repository.js";
import { lohnKlaerungRepository } from "../../modules/lohn/klaerung.js";
import { darfLohn, lohnRolleFehler } from "../../modules/lohn/rechte.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { schnappschuss, abschlussVermerk } from "../../modules/abschluss/logic.js";
import { azkKorrekturRepository, AZK_GRUND_FEHLT } from "../../modules/lohn/azk.js";
import { buchungsstapelExtf } from "../../lib/export/datevBuchungsstapel.js";

const NAME = "TEST-COCKPIT Lohn A";
const MONAT = "2026-09";
const SD = normSd({
  mitarbeiter: [{ id: "tc1", name: NAME, datevPersonalnr: "12345", vertrag: "vollzeit_168" }],
  loehne: { tc1: { std: 20 } },
});
/** Eine Schicht wie `weekEinsaetze` sie liefert : Datum, Uhrzeit, Netto-Minuten, Wirkung. */
const schicht = (iso, von, bis, over = {}) => {
  const date = new Date(`${iso}T00:00:00.000Z`);
  const montag = new Date(date); while (montag.getUTCDay() !== 1) montag.setUTCDate(montag.getUTCDate() - 1);
  return { name: NAME, monday: montag.toISOString(), tag: (date.getUTCDay() + 6) % 7, funktion: "100 SI",
    von, bis, net: netMinutes(von, bis), uhrzeit: `${von}-${bis}`, baustelle: "TEST-COCKPIT Baustelle",
    status: over.status || "", wirk: statusWirkung(over.status || ""), date, ...over };
};
const monat = (einsaetze, extra = {}) => berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat: MONAT, ...extra });
const zeile = (res) => res.rows.find((r) => r.name === NAME);
const LOHN = { drole: "lohn", akteur: "TEST-COCKPIT Lohnbuchhaltung" };
const quelle = (rel) => fs.readFileSync(`${process.cwd()}/${rel}`, "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K18 · Die Grundlage der Berechnung", () => {
  it("K18.1 · Stunden × Satz der Funktion ergeben den Grundlohn", () => {
    const r = zeile(monat([schicht("2026-09-07", "07:00", "15:30")]));   // Montag
    expect(r.netMin).toBe(480);
    expect(r.grund).toBe(160);
    expect(r.brutto).toBe(160);
  });

  it("K18.2 · personenbezogene Ergänzung : der Zusatz der Funktion erhöht den Satz", () => {
    const sd = normSd({ ...SD, loehne: { tc1: { std: 20, zusaetze: { 100: 1.5 } } } });
    const r = zeile(berechneLohnMonat({ einsaetze: [schicht("2026-09-07", "07:00", "15:30")], sd, konfig: {}, monat: MONAT }));
    expect(r.rows[0].L.rate).toBe(21.5);
    expect(r.brutto).toBe(172);
  });

  it("K18.3 · Pausenregel der Firma (PAUSE_DEF : 5 h → 30, 9 h → 45, 10 h → 60) wird abgezogen", () => {
    expect(pauseMinFor(4 * 60)).toBe(0);
    expect(pauseMinFor(6 * 60)).toBe(30);
    expect(pauseMinFor(9 * 60 + 30)).toBe(45);
    expect(netMinutes("06:00", "16:30")).toBe(570);
  });

  it("K18.4 · vertragliche Parameter : der Vertrag setzt das AZK-Soll", () => {
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: [schicht("2026-09-07", "07:00", "15:30")], kategorien: [] });
    expect(n.azk.soll).toBe(168);
    expect(n.azk.ist).toBe(8);
    expect(n.azk.nichtGefuehrt).toBeFalsy();
  });

  it("K18.5 · Nachtzuschlag nach hinterlegter Regel (25 %)", () => {
    const r = zeile(monat([schicht("2026-09-08", "22:00", "06:00")]));
    expect(r.zuschlaege.Nachtzuschlag).toMatchObject({ lohnart: 8100, h: 7.5, eur: 37.5 });
  });

  it("K18.6 · Wochenendzuschlag : Sonntag 50 %", () => {
    const r = zeile(monat([schicht("2026-09-06", "07:00", "15:00")]));   // Sonntag
    expect(r.zuschlaege.Sonntagszuschlag).toMatchObject({ lohnart: 8101, eur: 75 });
  });

  it("K18.7 · Feiertagszuschlag : 03.10. mit 125 %", () => {
    const res = berechneLohnMonat({ einsaetze: [schicht("2026-10-03", "07:00", "15:00")], sd: SD, konfig: {}, monat: "2026-10" });
    expect(zeile(res).zuschlaege.Feiertagszuschlag).toMatchObject({ lohnart: 8102, eur: 187.5 });
  });

  it("K18.8 · nur der freigegebene Bearbeitungsstand zählt : eine stornierte Schicht zahlt nichts", () => {
    const r = zeile(monat([schicht("2026-09-07", "07:00", "15:30"), schicht("2026-09-09", "07:00", "15:30", { status: "storniert" })]));
    expect(r.brutto).toBe(160);
    expect(r.count).toBe(1);
  });
});

describe("K18 · Unklare Fälle werden geklärt", () => {
  it("K18.9 · Plan ≠ Ist : die geprüfte Ist-Zeit gilt, nicht der Plan", () => {
    const e = schicht("2026-09-07", "07:00", "15:30");
    const ist = istEinsatz(e, { von: "07:00", bis: "13:00", abrechnung: { minuten: 360 } });
    expect(ist.ist).toBe(true);
    expect(ist.e.net).toBe(360);
  });

  it("K18.10 · ein offener Klärungsfall hält die Freigabe, die Schicht wird nicht umgedeutet", async () => {
    const vorher = zeile(monat([schicht("2026-09-07", "07:00", "15:30")])).brutto;
    await lohnKlaerungRepository.anlegen({ name: NAME, monat: MONAT, schicht: "2026-09-07", grund: "TEST-COCKPIT Ist fehlt" }, LOHN.akteur);
    await expect(lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "tc1", name: NAME, akteur: LOHN.akteur, drole: "lohn" }))
      .rejects.toThrow(/Klärung/);
    expect(zeile(monat([schicht("2026-09-07", "07:00", "15:30")])).brutto).toBe(vorher);
  });

  it("K18.11 · Bürozeiten haben einen eigenen Kontext (eigene Lohnart, nicht im Baustellen-Monat)", () => {
    const tag = [{ id: "b1", maId: "tc1", datum: "2026-09-07", von: "08:00", bis: "16:00", stunden: 8, geprueft: true }];
    const buero = bueroDatevZeilen(bueroLohnMonat(tag, SD, MONAT), SD);
    expect(buero.length).toBeGreaterThan(0);
    expect(buero.every((z) => z.lohnart === 1010)).toBe(true);
    const baustelle = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], antraege: [], schulungen: [], feiertage: [], einsaetze: [] });
    expect(baustelle.filter((k) => k.kuerzel === "Büro")).toHaveLength(0);
  });

  it("K18.12 · Vorschüsse und Aufrechnungen werden gesondert behandelt : Brutto bleibt, Auszahlung sinkt", () => {
    const res = monat([schicht("2026-09-07", "07:00", "15:30")]);
    const ab = abzuegeJeMitarbeiter({ monat: MONAT,
      antraege: [{ id: "v1", typ: "vorschuss", status: "abgezogen", name: NAME, mitarbeiterId: "tc1", betrag: 50, abzugMonat: MONAT }],
      kraftstoff: [{ id: "k1", status: "bestaetigt", maName: NAME, maId: "tc1", betrag: 10, monat: MONAT }] });
    const r = zeile(mitAbzuegen(res, ab));
    expect(r.brutto).toBe(160);
    expect(r.abzuege).toBe(60);
    expect(r.auszahlung).toBe(100);
    expect(r.abzugPositionen.map((p) => p.bezeichnung)).toEqual(expect.arrayContaining([expect.stringMatching(/^Vorschuss/), expect.stringMatching(/^Kraftstoff/)]));
  });
});

describe("K18 · Nachweis und Abschluss", () => {
  const EINS = [schicht("2026-09-06", "07:00", "15:00"), schicht("2026-09-07", "07:00", "15:30"), schicht("2026-09-08", "22:00", "06:00")];

  it("K18.13 · die Zusammensetzung ist nachvollziehbar : Lohnarten summieren sich zum Brutto, jede Schicht im Detail", () => {
    const res = monat(EINS);
    const summe = Math.round(datevZeilen(res, SD).reduce((s, z) => s + z.betrag, 0) * 100) / 100;
    expect(summe).toBe(zeile(res).brutto);
    const det = maMonatDetail({ einsaetze: EINS, sd: SD, konfig: {}, name: NAME, monat: MONAT });
    expect(det).toHaveLength(3);
  });

  it("K18.14 · offene Voraussetzung : eine Schicht ohne Satz hält die Freigabe", async () => {
    const sd0 = normSd({ ...SD, loehne: {} });
    const res = berechneLohnMonat({ einsaetze: [schicht("2026-09-07", "07:00", "15:30")], sd: sd0, konfig: {}, monat: MONAT });
    await expect(lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "tc1", name: NAME, akteur: LOHN.akteur, drole: "lohn", lohnRes: res }))
      .rejects.toThrow();
  });

  it("K18.15 · der Monatsabschluss bewahrt den Bearbeitungsstand (Schnappschuss)", async () => {
    const res = monat(EINS);
    const snap = schnappschuss({ monat: MONAT, lohnRes: res });
    await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: snap, akteur: LOHN.akteur, rolle: "lohn" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.schnappschuss).toEqual(snap);
  });

  it("K18.16 · im geschlossenen Monat wird nicht still umgeschrieben : Freigabe und AZK-Korrektur abgewiesen", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: schnappschuss({ monat: MONAT, lohnRes: monat(EINS) }), akteur: LOHN.akteur, rolle: "lohn" });
    await expect(lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "tc1", name: NAME, akteur: LOHN.akteur, drole: "lohn" }))
      .rejects.toThrow(/geschlossen/);
    await expect(azkKorrekturRepository.korrigieren({ maId: "tc1", name: NAME, monat: MONAT, stunden: 2, grund: "TEST-COCKPIT" }))
      .rejects.toThrow(/geschlossen/);
  });

  it("K18.17 · eine spätere Änderung am abgeschlossenen Monat wird im Export sichtbar (Abweichung)", () => {
    const snap = schnappschuss({ monat: MONAT, lohnRes: monat(EINS) });
    const jetzt = monat([...EINS, schicht("2026-09-09", "07:00", "15:30")]);
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, jetzt);
    expect(v.auffaellig).toBe(true);
    expect(v.differenz).toBe(160);
    const csv = csvDatev(jetzt, SD, { status: "geschlossen", schnappschuss: snap });
    expect(csv).toMatch(/geschlossen;[\d.,]+;\+160[.,]00/);
  });

  it("K18.18 · Wiederöffnen nur mit Grund, und es steht im Verlauf", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: null, akteur: LOHN.akteur, rolle: "lohn" });
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "", akteur: LOHN.akteur, rolle: "lohn" })).rejects.toThrow();
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "TEST-COCKPIT Korrektur", akteur: LOHN.akteur, rolle: "lohn" });
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.verlauf.map((x) => x.aktion)).toEqual(["geschlossen", expect.stringMatching(/ge(oe|ö)ffnet/)]);
  });

  it("K18.19 · nur berechtigte Bearbeiter : Lohnbuchhaltung schreibt, Einsatzleitung nicht", async () => {
    expect(darfLohn("lohn", "lohn")).toBe(true);
    expect(darfLohn("lohn", "einsatzleiter")).toBe(false);
    expect(lohnRolleFehler("lohn", "einsatzleiter")).toMatch(/Nur/);
    await expect(abschlussRepository.schliessen({ monat: MONAT, schnappschuss: null, akteur: "x", rolle: "einsatzleiter" })).rejects.toThrow();
  });
});

describe("K18 · Ausgaben", () => {
  it("K18.20 · DATEV-Lohnübersicht : CSV mit Mitarbeiter-, Zeitraum-, Stunden- und Bruttobezug", () => {
    const csv = csvDatev(monat([schicht("2026-09-07", "07:00", "15:30")]), SD, null);
    const [kopf, z1] = csv.trim().split(/\r?\n/);
    expect(kopf.split(";").slice(0, 8)).toEqual(["Personalnummer", "Name", "Steuerklasse", "Monat", "Lohnart", "Bezeichnung", "Stunden", "Betrag"]);
    expect(z1.split(";").slice(0, 8)).toEqual(["12345", NAME, "", MONAT, "1000", "Grundlohn", "8,00", "160,00"]);
  });

  it("K18.21 · DATEV-Buchungsstapel : eigener EXTF-Export, nicht der Lohn-Export", () => {
    const p = buchungsstapelExtf([], { berater: "1001", mandant: "1", wjBeginn: "01-01", sachkontenlaenge: 4, skr: "SKR03" },
      { von: "2026-09-01", bis: "2026-09-30" });
    const text = typeof p === "string" ? p : (p && (p.text || p.csv || p.inhalt)) || JSON.stringify(p);
    expect(text).toMatch(/EXTF/);
    expect(csvDatev(monat([]), SD, null)).not.toMatch(/EXTF/);
  });

  it("K18.22 · Klare Grenze : die App verspricht keine LODAS-Direktanbindung", () => {
    const lohnSrc = ["src/modules/lohn/components/LohnBereich.jsx", "src/modules/lohn/components/BueroTab.jsx", "src/i18n.js"]
      .map(quelle).join("\n");
    expect(lohnSrc).not.toMatch(/LODAS/);
  });
});

describe("K18 · Arbeitszeitkonto (AZK)", () => {
  it("K18.23 · Vormonat + Aufbau − Abbau = NEU", () => {
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: [schicht("2026-09-07", "07:00", "15:30")], kategorien: [], azkVormonat: 10 });
    expect(n.azk.vormonat).toBe(10);
    expect(n.azk.abbau).toBe(160);
    expect(n.azk.neu).toBe(10 - 160);
  });

  it("K18.24 · AZK-Korrektur : Grund Pflicht, Rücknahme markiert, Historie bleibt", async () => {
    await expect(azkKorrekturRepository.korrigieren({ maId: "tc1", monat: MONAT, stunden: 2, grund: "" })).rejects.toThrow(AZK_GRUND_FEHLT);
    const k = await azkKorrekturRepository.korrigieren({ maId: "tc1", name: NAME, monat: MONAT, stunden: 2, grund: "TEST-COCKPIT Nachtrag" });
    await azkKorrekturRepository.zuruecknehmen({ id: k.id, grund: "TEST-COCKPIT zurück" });
    const alle = await azkKorrekturRepository.alle();
    expect(alle).toHaveLength(1);
    expect(alle[0].zurueckgenommen).toMatchObject({ grund: "TEST-COCKPIT zurück" });
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: [schicht("2026-09-07", "07:00", "15:30")], kategorien: [], azkKorrekturen: alle });
    expect(n.azk.korrektur).toBeUndefined();
  });
});
