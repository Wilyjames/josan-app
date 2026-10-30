// ============================================================
//  COCKPIT-TEST K4 · Kapitel 14 « Fahrgemeinschaften und Wegeplanung » (Phase A)
//  Je Aussage ein Punkt K14.n, je Punkt ein `it`. Grün = Wache ;
//  ein gefundener Fehler steht als `it.fails` (Testzweig rot = gefunden).
//  Katalog : docs/COCKPIT-TEST/K4-K14-KATALOG.md
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import {
  fgAnalyse, startpunktVon, umwegKm, ersparnisRechnen, fgFehler, fgStatistik, kraftstoffKonflikte,
  doppelFahrer, leerfahrten, zusammenlegungsVorschlaege, maFgStatusAm, fgAktualitaet, FG_STATUS,
} from "../../modules/fahrgemeinschaft/logic.js";
import {
  fahrgemeinschaftenRepository, fahrgemeinschaftRepository, FAHRGN_KEY,
} from "../../modules/fahrgemeinschaft/repository.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// Kulisse (frei erfunden) : vier Personen rund um Darmstadt, eine in Bensheim, Baustelle Frankfurt.
const DA = "Rheinstr. 20, 64283 Darmstadt", DA2 = "Heidelberger Str. 5, 64285 Darmstadt";
const WEI = "Bahnhofstr. 3, 64331 Weiterstadt", GRI = "Wilhelm-Leuschner-Str. 8, 64347 Griesheim";
const BEN = "Hauptstr. 44, 64625 Bensheim", FFM = "Mainzer Landstr. 1, 60311 Frankfurt";
const UKADR = "Bahnhofstr. 12, 64293 Darmstadt";
const KM = {
  [`${DA}|${FFM}`]: 33, [`${DA2}|${FFM}`]: 33, [`${WEI}|${FFM}`]: 30, [`${GRI}|${FFM}`]: 36, [`${BEN}|${FFM}`]: 45,
  [`${DA}|${DA2}`]: 2, [`${DA}|${WEI}`]: 7, [`${DA}|${GRI}`]: 6, [`${DA}|${BEN}`]: 26,
  [`${DA2}|${WEI}`]: 8, [`${DA2}|${GRI}`]: 7, [`${DA2}|${BEN}`]: 25,
  [`${WEI}|${GRI}`]: 5, [`${WEI}|${BEN}`]: 30, [`${GRI}|${BEN}`]: 28,
  [`${UKADR}|${FFM}`]: 31, [`${UKADR}|${DA}`]: 1, [`${UKADR}|${WEI}`]: 7, [`${UKADR}|${GRI}`]: 6, [`${UKADR}|${DA2}`]: 2, [`${UKADR}|${BEN}`]: 26,
};
const dist = (a, b) => (a === b ? 0 : (KM[`${a}|${b}`] ?? KM[`${b}|${a}`] ?? null));
const MA = [
  { id: "ma-a", name: "Person A", start: DA }, { id: "ma-b", name: "Person B", start: WEI },
  { id: "ma-c", name: "Person C", start: GRI }, { id: "ma-d", name: "Person D", start: DA2 },
  { id: "ma-e", name: "Person E", start: BEN },
];
const E = (name, von = "07:00") => ({ name, von, bis: "16:00" });
const FZ = [{ id: "fz-a", kennzeichen: "XX-AB 1", typ: "auto", sitze: 4, status: "verfuegbar" }];
const ZU = [{ id: "z-a", fahrzeugId: "fz-a", mitarbeiterId: "ma-a", von: "2026-01-01", bis: "" }];
const FS = { "ma-a": { nummer: "B-1" } };
const analyse = (x = {}) => fgAnalyse({ datum: "2026-08-10", baustelle: "Frankfurt West", baustellenAdr: FFM,
  eintraege: MA.map((m) => E(m.name)), mitarbeiter: MA, zuordnungen: ZU, fahrzeuge: FZ, fuehrerscheine: FS, dist, ...x });

const VORSCHLAG = (o = {}) => ({ datum: "2026-08-10", baustelle: "Frankfurt West", uhrzeit: "07:00",
  fahrer: { maId: "ma-a", name: "Person A", start: DA, startQuelle: "wohnort" },
  fahrzeugId: "fz-a", fahrzeugArt: "dienst", plaetze: 4,
  mitfahrer: [{ maId: "ma-b", name: "Person B", start: WEI, umweg: 4 }],
  kmReferenz: 126, kmFahrgemeinschaft: 74, kmErsparnis: 52, liter: 4.2, betrag: 7.56, score: { summe: 40, punkte: [] }, ...o });

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); setVerlaufAkteur(null); });
afterEach(() => setVerlaufAkteur(null));

describe("K14 · Fahrgemeinschaften und Wegeplanung", () => {
  it("K14.1 Vorschläge aus passenden Schichten, Zeit, Startpunkt, Richtung (Umweg) und Plätzen", () => {
    const r = analyse();
    expect(r.vorschlaege).toHaveLength(1);
    const v = r.vorschlaege[0];
    expect(v.fahrer.name).toBe("Person A");
    expect(v.mitfahrer.length).toBeLessThanOrEqual(v.plaetze);
    expect(v.mitfahrer.map((m) => m.name)).not.toContain("Person E");   // Bensheim liegt nicht auf dem Weg (Richtung = Umweg)
    expect(r.alleine.map((p) => p.name)).toContain("Person E");
    expect(umwegKm(dist, DA, WEI, FFM)).toBe(4);
    const zeit = analyse({ eintraege: [E("Person A", "07:00"), E("Person B", "07:30"), E("Person C", "13:00")] });
    expect(zeit.vorschlaege[0].mitfahrer.map((m) => m.name)).toEqual(["Person B"]);
  });

  it("K14.2 ein aktiver Unterkunftsort ist Startpunkt vor der Wohnadresse", () => {
    const UK = [{ id: "uk-1", name: "Pension Testhaus", adresse: UKADR, plaetze: 4,
      belegungen: [{ id: "b1", maId: "ma-a", name: "Person A", von: "2026-08-01", bis: "" }] }];
    expect(startpunktVon({ ma: MA[0], datum: "2026-08-10", unterkuenfte: UK }).quelle).toBe("unterkunft");
    expect(startpunktVon({ ma: MA[0], datum: "2026-07-01", unterkuenfte: UK }).quelle).toBe("wohnort");
  });

  it("K14.3 Änderung an Plan oder Unterkunft ergibt einen anderen Vorschlag ; ein bestätigter wird als veraltet erkannt", () => {
    const vorher = analyse().vorschlaege[0];
    const UK = [{ id: "uk-1", name: "Pension Testhaus", adresse: UKADR, plaetze: 4,
      belegungen: [{ id: "b1", maId: "ma-a", name: "Person A", von: "2026-08-01", bis: "" }] }];
    const nachher = analyse({ unterkuenfte: UK }).vorschlaege[0];
    expect(nachher.fahrer.start).toBe(UKADR);
    expect(nachher.fahrer.start).not.toBe(vorher.fahrer.start);
    const fg = { ...VORSCHLAG(), status: "Bestätigt" };
    const offen = fgAktualitaet(fg, { eintraege: [E("Person A")] });   // Person B nicht mehr im Plan
    expect(offen.length).toBeGreaterThan(0);
  });

  it("K14.4 ein Vorschlag zeigt seine Begründung und eine geschätzte Einsparung", () => {
    const v = analyse().vorschlaege[0];
    expect(v.score.punkte.map((p) => p.grund).join(" · ")).toMatch(/Dienstfahrzeug|Anfangszeit|Umweg/);
    expect(v.kmErsparnis).toBeGreaterThan(0);
    expect(v.liter).toBeGreaterThan(0);
    expect(ersparnisRechnen({ kmReferenz: null, kmFahrgemeinschaft: 10 }).kmErsparnis).toBe(null);   // ohne Daten keine erfundene Zahl
  });

  it("K14.5 nur Berechtigte bestätigen ; abgelehnt wird nur mit Grund", async () => {
    await expect(fahrgemeinschaftenRepository.ablehnen(VORSCHLAG(), "", "EL")).rejects.toThrow(/Grund der Ablehnung ist Pflicht/);
    const ab = await fahrgemeinschaftenRepository.ablehnen(VORSCHLAG({ id: "v-1" }), "Fahrer im Urlaub", "EL");
    expect(ab.status).toBe("Abgelehnt"); expect(ab.ablehnGrund).toBe("Fahrer im Urlaub");
    setVerlaufAkteur({ name: "Testperson", drole: "statistiker" });
    await expect(fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ id: "v-2" }), "Testperson"))
      .rejects.toThrow(/Keine Berechtigung/);
  });

  it("K14.6 eine manuelle Zusammenstellung (Fahrt) ist möglich", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: "2026-08-10", baustelle: "Frankfurt West",
      fahrerId: "ma-a", fahrerName: "Person A", plaetze: 3, fuehrerscheine: FS }, "EL");
    expect(f.id).toBeTruthy();
    const mit = await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "Person B" }, "EL");
    expect((mit.mitfahrer || []).map((m) => m.maId)).toContain("ma-b");
  });

  it("K14.7 erst die Bestätigung ist eine Festlegung : Vorschlag ≠ Bestätigt", async () => {
    expect(FG_STATUS).toEqual(expect.arrayContaining(["Vorschlag", "Bestätigt", "Abgelehnt"]));
    const nurVorschlag = maFgStatusAm({ vorschlaege: [VORSCHLAG()], maIdOderName: "ma-b", datum: "2026-08-10" });
    expect(nurVorschlag.stufe).toBe("vorschlag");
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ id: "v-3" }), "EL");
    expect(fg.status).toBe("Bestätigt");
    expect(maFgStatusAm({ fahrgemeinschaften: [fg], maIdOderName: "ma-b", datum: "2026-08-10" }).stufe).toBe("mitfahrer");
    await expect(fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ id: "v-4", simulation: true }), "EL"))
      .rejects.toThrow(/unbestätigte Schichten/);
  });

  it("K14.8 Sichten : doppelte Fahrten, leere Plätze, Umwege und Konflikte mit Kraftstoffanfragen", () => {
    const T = "2026-08-10";
    const a = { id: "f1", datum: T, baustelle: "B", fahrerId: "ma-a", fahrerName: "Person A", plaetze: 3, mitfahrer: [] };
    const b = { id: "f2", datum: T, baustelle: "B", fahrerId: "ma-b", fahrerName: "Person B", plaetze: 3, mitfahrer: [] };
    expect(zusammenlegungsVorschlaege([a, b], T).length).toBeGreaterThan(0);
    expect(leerfahrten([a, b], T).length).toBe(2);   // beide fahren leer, im anderen Auto ist Platz
    expect(doppelFahrer([a, { ...b, fahrerId: "ma-a", fahrerName: "Person A" }], T).length).toBeGreaterThan(0);
    const k = kraftstoffKonflikte([{ ...VORSCHLAG(), status: "Bestätigt" }],
      [{ datum: T, baustelle: "Frankfurt West", maId: "ma-a" }, { datum: T, baustelle: "Frankfurt West", maId: "ma-b" }]);
    expect(k).toHaveLength(1);
    expect(lies("../../modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx")).toMatch(/NICHT OPTIMIERTE FAHRTEN/);
  });

  it("K14.9 Fahrer, Fahrzeug und Plätze müssen zusammenpassen (Vorschlag/Bestätigung)", async () => {
    expect(fgFehler({ datum: "d", baustelle: "b", fahrer: { name: "A" }, plaetze: 1, mitfahrer: [{ name: "B" }, { name: "C" }] }))
      .toMatch(/Mehr Mitfahrer als Plätze/);
    await expect(fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ id: "v-5",
      fahrzeuge: [{ ...FZ[0], status: "werkstatt" }] }), "EL")).rejects.toThrow(/Werkstatt/);
    await expect(fahrgemeinschaftRepository.anlegen({ datum: "2026-08-10", baustelle: "B", fahrerId: "ma-x",
      fahrerName: "Person X", plaetze: 3, fuehrerscheine: {} }, "EL")).rejects.toThrow();
  });

  // ROT (gefunden) : Die manuelle Fahrt nimmt beliebig viele Plätze an, auch mehr, als das gewählte
  // Fahrzeug Sitze hat (`repository.js` anlegen: `plaetze: +daten.plaetze`, kein Abgleich mit `sitzplaetze`).
  it.fails("K14.9b manuelle Fahrt : mehr Plätze als das Fahrzeug Sitze hat wird abgewiesen", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({ datum: "2026-08-10", baustelle: "B", fahrerId: "ma-a",
      fahrerName: "Person A", fahrzeugId: "fz-a", fahrzeuge: FZ, plaetze: 8, fuehrerscheine: FS }, "EL")).rejects.toThrow(/Plätze/);
  });

  // ROT (gefunden) : Eine Fahrt lässt ihre Plätze unter die Zahl der schon Eingestiegenen senken
  // (`aendern` prüft `ueberbelegt` nur beim Fahrzeugwechsel, `plaetzeNachFahrzeug`).
  it.fails("K14.9c Plätze unter die Zahl der Mitfahrer senken wird abgewiesen", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: "2026-08-10", baustelle: "B", fahrerId: "ma-a",
      fahrerName: "Person A", plaetze: 3, fuehrerscheine: FS }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "Person B" }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-c", name: "Person C" }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(f.id, { plaetze: 1 }, "EL")).rejects.toThrow(/Plätze/);
  });

  it("K14.10 eine rechnerisch günstige Variante ohne Voraussetzungen wird nicht vorgeschlagen", () => {
    const ohneSchein = analyse({ fuehrerscheine: { "ma-a": { nummer: "B-1", gueltigBis: "2026-01-01" } } });
    expect(ohneSchein.vorschlaege).toHaveLength(0);
    const werkstatt = analyse({ fahrzeuge: [{ ...FZ[0], status: "werkstatt" }] });
    expect(werkstatt.vorschlaege).toHaveLength(0);
    expect(werkstatt.ohneFahrer.length).toBeGreaterThan(0);
  });

  it("K14.11 der Fuhrpark liefert Zustand und Plätze", () => {
    const v = analyse({ fahrzeuge: [{ ...FZ[0], sitze: 2 }] }).vorschlaege[0];
    expect(v.plaetze).toBe(2);
    expect(v.mitfahrer.length).toBeLessThanOrEqual(2);
    expect(v.kennzeichen).toBe("XX-AB 1");
  });

  it("K14.12 Kraftstoffdaten erlauben die wirtschaftliche Betrachtung (Verbrauch, Preis)", () => {
    const e = ersparnisRechnen({ kmReferenz: 200, kmFahrgemeinschaft: 100, regeln: { verbrauchL100: 8, kraftstoffPreis: 2 } });
    expect(e).toMatchObject({ kmErsparnis: 100, liter: 8, betrag: 16 });
    const mitFzVerbrauch = analyse({ fahrzeuge: [{ ...FZ[0], verbrauch: 10 }] }).vorschlaege[0];
    const ohne = analyse().vorschlaege[0];
    expect(mitFzVerbrauch.liter).not.toBe(ohne.liter);
  });

  it("K14.13 Mitarbeiter sehen ihre Fahrgemeinschaft ohne fremde Wohnadressen", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ id: "v-6" }), "EL");
    expect(fg.fahrer.start).toBeUndefined();
    expect(fg.mitfahrer.every((m) => m.start === undefined)).toBe(true);
    const gespeichert = (MEM[FAHRGN_KEY] || MEM["demo:" + FAHRGN_KEY]).fahrgemeinschaften[0];
    expect(JSON.stringify(gespeichert)).not.toContain("Weiterstadt");
    const sql = lies("../../../supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql");
    expect(sql).toMatch(/'state:fahrgemeinschaft_vorschlaege', '\{"ma": \{"projektor": "fg_vorschlaege", "verbergen": true\}\}'/);
  });

  it("K14.14 vorgeschlagene, bestätigte und durchgeführte Einsparung werden getrennt gezählt", () => {
    const st = fgStatistik(
      [{ status: "Bestätigt", kmErsparnis: 50, liter: 4, betrag: 8, plaetze: 4, mitfahrer: [{}], durchgefuehrt: false, baustelle: "B" },
        { status: "Bestätigt", kmErsparnis: 20, liter: 1.6, betrag: 3.2, plaetze: 4, mitfahrer: [{}], durchgefuehrt: true, baustelle: "B" }],
      [VORSCHLAG({ kmErsparnis: 999 })]);
    expect(st.vorgeschlagen).toBe(1);
    expect(st.geschaetzt.km).toBe(70);          // bestätigt, geschätzt — der Vorschlag (999) zählt nicht
    expect(st.bestaetigtReal.km).toBe(20);      // nur durchgeführte
  });
});
