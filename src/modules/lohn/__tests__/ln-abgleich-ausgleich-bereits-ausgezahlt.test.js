// ============================================================
//  04.11.2026 · LN-ABGLEICH — OKTOBER SCHON ALT AUSGEZAHLT : WIEDER ÖFFNEN, NEU RECHNEN,
//  DER NOVEMBER GLEICHT AUS (Entscheid des Inhabers « B ») ; BRUTTO NIE < 0.
//
//  Ein erfundener Betrieb, September bis November 2026 (und August als Zeuge) :
//   · Oktober wird nach der ALTEN Regel gerechnet und geschlossen (die Photo = ausgezahlt) ;
//   · der Lohnmanager öffnet Oktober wieder, die neue Regel rechnet ; er schließt ihn wieder
//     (die neue Photo erbt « bereits ausgezahlt ») ;
//   · der November trägt den Ausgleich (1012 + 1013) : Oktober-Photo + November =
//     Oktober neu + November neu, AUF DEN CENT ; jede Aufbau-Stunde des Oktobers genau einmal bezahlt ;
//   · ③ ein Einbehalt größer als das Brutto des Monats wird gedeckelt — Brutto nie < 0.
//
//  MONDE INVENTÉ : « LN-Bert » (Minijob 36 h, 15 €), « LN-Kai » (Minijob 36 h, Grundlohn 15 €,
//  aber 5 € für die Funktion : der Einbehalt übersteigt sein Brutto).
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { sdOhneAbgleich } from "../lnAbgleichVergleich.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { lohnAusgleich, ausgleichNoetig, wiedergeoeffnet, ausgleichFuer } from "../lohnAusgleich.js";
import { azkFolgemonat, azkEinbehaltGedeckelt } from "../azkFolgemonat.js";
import { AZK_AUFBAU_VORMONAT_LOHNART, AZK_AUFBAU_EINBEHALT_LOHNART, AUSGLEICH_AZK_LOHNART, AUSGLEICH_VORMONAT_LOHNART } from "../../../lib/lohnarten.js";

const BERT = { id: "ln-bert", name: "LN-Bert", vertrag: "geringfuegig_36" };
const KAI = { id: "ln-kai", name: "LN-Kai", vertrag: "geringfuegig_36" };
const ROH = { mitarbeiter: [BERT, KAI], loehne: { [BERT.id]: { std: 15 }, [KAI.id]: { std: 15, "100 SI": 5 } } };
const tage = (ma, montagIso, n = 5) => Array.from({ length: n }, (_, tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${ma.id}-${montagIso}-${tag}`, name: ma.name, maId: ma.id, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "LN Musterbahnhof", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
// Bert : Aug 1 Woche · Sep 1 Woche · Okt 2 Wochen (80 h → 44 h Aufbau) · Nov 1 Woche
// Kai  : Okt 2 Wochen zu 5 €/h (400 €) — 44 h Aufbau × 15 € = 660 € Einbehalt > 400 € Brutto
const EINS = [...tage(BERT, "2026-08-03"), ...tage(BERT, "2026-09-07"), ...tage(BERT, "2026-10-05"), ...tage(BERT, "2026-10-12"), ...tage(BERT, "2026-11-02"),
  ...tage(KAI, "2026-10-05"), ...tage(KAI, "2026-10-12"), ...tage(KAI, "2026-11-02")];
const KONFIG = { nurBestaetigt: false };
const rechne = (roh, monat, extra = {}) => {
  const sd = normSd(roh);
  const karte = azkAuszahlungJeMa({ monat, sd, einsaetze: EINS, merk: {}, azkKorrekturen: [], personal: [BERT, KAI] });
  return berechneLohnMonat({ einsaetze: EINS, sd, konfig: KONFIG, monat, azkAuszahlungJeMa: karte, ...extra });
};
const zeile = (res, ma) => res.rows.find((A) => A.name === ma.name) || { brutto: 0 };
const ct = (x) => Math.round(x * 100);

// ① Oktober, wie er AUSGEZAHLT wurde : alte Regel, geschlossen (die Photo)
const OKT_ALT = rechne(sdOhneAbgleich(ROH), "2026-10");
const PHOTO1 = schnappschuss({ monat: "2026-10", lohnRes: OKT_ALT });
const GESCHLOSSEN = { monat: "2026-10", status: "geschlossen", schnappschuss: PHOTO1, verlauf: [{ aktion: "geschlossen", ts: "2026-11-02T08:00:00.000Z" }] };
// ② wieder geöffnet (Grund Pflicht), neu gerechnet, wieder geschlossen
const OFFEN = { ...GESCHLOSSEN, status: "offen", wiedergeoeffnetAm: "2026-11-04T10:00:00.000Z", wiedergeoeffnetGrund: "LN-Abgleich : Oktober nach den neuen Regeln",
  verlauf: [...GESCHLOSSEN.verlauf, { aktion: "geoeffnet", ts: "2026-11-04T10:00:00.000Z", grund: "LN-Abgleich" }] };
const OKT_NEU = rechne(ROH, "2026-10");
const WIEDER = { ...OFFEN, status: "geschlossen", schnappschuss: schnappschuss({ monat: "2026-10", lohnRes: OKT_NEU, vorher: OFFEN.schnappschuss }) };
// ③ der November : neu, mit dem Ausgleich des Oktobers
const AUSGLEICH = lohnAusgleich({ monat: "2026-10", abschluss: WIEDER, res: OKT_NEU });
const NOV_NEU = rechne(ROH, "2026-11");
const NOV = rechne(ROH, "2026-11", { ausgleichJeMa: AUSGLEICH.jeMa });

describe("LN-ABGLEICH · ③ Brutto nie < 0 — der Einbehalt ist am Brutto des Monats gedeckelt", () => {
  it("die reine Regel : ganze Hundertstel-Stunden, deren Grundlohn das Brutto nicht übersteigt", () => {
    expect(azkEinbehaltGedeckelt(44, 15, 400)).toBe(26.66);   // 26,66 h × 15 € = 399,90 € ≤ 400 €
    expect(azkEinbehaltGedeckelt(44, 15, 1000)).toBe(44);
    expect(azkEinbehaltGedeckelt(44, 15, null)).toBe(44);
    expect(azkEinbehaltGedeckelt(44, 15, -5)).toBe(0);
    const k = azkFolgemonat({ vormonat: 0, aufbau: 44, abbau: 0 }, { grundlohn: 15, deckel: 400 });
    expect(k).toMatchObject({ einbehalten: 26.66, nichtEinbehalten: 17.34, neu: 44, bezahlbar: 26.66 });   // das Konto bleibt richtig (44 h), bezahlbar nur der einbehaltene Teil
  });
  it("LN-Kai, Oktober (Einbehalt 660 € > Brutto 400 €) : Brutto 0,10 € statt −260 € ; nur 26,66 h einbehalten", () => {
    const A = zeile(OKT_NEU, KAI);
    expect(A.brutto).toBeGreaterThanOrEqual(0);
    expect(A.azkAufbauStunden).toBe(26.66); expect(A.azkAufbauEuro).toBe(399.9); expect(A.brutto).toBe(0.1);
    expect(datevZeilen(OKT_NEU, normSd(ROH)).find((z) => z.name === KAI.name && z.lohnart === AZK_AUFBAU_EINBEHALT_LOHNART)).toMatchObject({ stunden: -26.66, betrag: -399.9 });
  });
  it("LN-Kai, November : ausgezahlt wird nur, was einbehalten wurde (26,66 h × 15 € = 399,90 €), nicht die 44 h", () => {
    const A = zeile(NOV_NEU, KAI);
    expect(A.azkVormonatStunden).toBe(26.66); expect(A.azkVormonatEuro).toBe(399.9);
  });
  it("kein Brutto unter 0, in keinem Monat, für niemanden", () => {
    for (const res of [OKT_NEU, NOV_NEU, NOV]) for (const A of res.rows) expect(A.brutto, `${res.monat} ${A.name}`).toBeGreaterThanOrEqual(0);
  });
});

describe("LN-ABGLEICH · Oktober schon alt ausgezahlt — « bereits ausgezahlt » und der Ausgleich im November", () => {
  it("der Abschluss : wieder geöffnet, die neue Photo erbt den ausgezahlten Stand (nie überschrieben)", () => {
    expect(wiedergeoeffnet(GESCHLOSSEN)).toBe(false); expect(ausgleichNoetig(GESCHLOSSEN)).toBe(false);
    expect(wiedergeoeffnet(WIEDER)).toBe(true); expect(ausgleichNoetig(WIEDER)).toBe(true);
    expect(WIEDER.schnappschuss.bereitsAusgezahlt.brutto).toBe(PHOTO1.lohn.brutto);
    expect(WIEDER.schnappschuss.lohn.brutto).toBe(OKT_NEU.summe.brutto);
    const nochmal = schnappschuss({ monat: "2026-10", lohnRes: OKT_NEU, vorher: WIEDER.schnappschuss });   // ein zweites Wieder-Schließen
    expect(nochmal.bereitsAusgezahlt).toEqual(WIEDER.schnappschuss.bereitsAusgezahlt);
  });
  it("LN-Bert : Oktober alt 1.200 € ausgezahlt ; neu 600 € (−44 h × 15 € einbehalten, +4 h September ausgezahlt) → bereits ausgezahlt 44 h / 660 €, Nachberechnung +60 €", () => {
    const z = AUSGLEICH.jeMa.get("ln-bert");
    expect(zeile(OKT_ALT, BERT).brutto).toBe(1200);
    // September ist hier NICHT alt ausgezahlt (nie geschlossen) : er behält 4 h ein, der Oktober zahlt sie (1008, +60 €)
    expect(z).toMatchObject({ bereitsAusgezahlt: 1200, neu: 600, ausgleich: -600, azkBereitsAusgezahltStunden: 44, azkBereitsAusgezahltEuro: 660, nachberechnung: 60 });
  });
  it("LN-Bert, November : 1008 zahlt die 44 h aus, 1012 zieht sie wieder ab — die AZK-Zahlung des Novembers ist 0 für sie", () => {
    const d = datevZeilen(NOV, normSd(ROH)).filter((x) => x.name === BERT.name);
    expect(d.find((x) => x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART)).toMatchObject({ stunden: 44, betrag: 660 });
    expect(d.find((x) => x.lohnart === AUSGLEICH_AZK_LOHNART)).toMatchObject({ stunden: -44, betrag: -660 });
    expect(d.find((x) => x.lohnart === AUSGLEICH_VORMONAT_LOHNART)).toMatchObject({ betrag: 60 });   // die 4 h des Septembers, die der neue Oktober auszahlt
    expect(zeile(NOV, BERT).brutto).toBe(600);   // 40 h − 4 h einbehalten + 44 h Okt. (1008) − 44 h bereits ausgezahlt (1012) + 4 h Sep. (1013) = 600 €
  });
  it("AUF DEN CENT : Oktober ausgezahlt + November = Oktober neu + November neu (je Person und gesamt)", () => {
    for (const ma of [BERT, KAI]) {
      const gezahlt = ct(zeile(OKT_ALT, ma).brutto) + ct(zeile(NOV, ma).brutto);
      const geschuldet = ct(zeile(OKT_NEU, ma).brutto) + ct(zeile(NOV_NEU, ma).brutto);
      expect(gezahlt, ma.name).toBe(geschuldet);
    }
    expect(ct(OKT_ALT.summe.brutto) + ct(NOV.summe.brutto)).toBe(ct(OKT_NEU.summe.brutto) + ct(NOV_NEU.summe.brutto));
    expect(ct(AUSGLEICH.summe.ausgleich)).toBe(ct(OKT_NEU.summe.brutto) - ct(PHOTO1.lohn.brutto));
  });
  it("die Ausgleich-Zeilen 1012 + 1013 sind genau neu − bereits ausgezahlt", () => {
    for (const z of AUSGLEICH.jeMa.values()) expect(ct(z.nachberechnung) - ct(z.azkBereitsAusgezahltEuro)).toBe(ct(z.ausgleich));
    const d = datevZeilen(NOV, normSd(ROH));
    const sum = d.filter((x) => x.lohnart === AUSGLEICH_AZK_LOHNART || x.lohnart === AUSGLEICH_VORMONAT_LOHNART).reduce((s, x) => s + ct(x.betrag), 0);
    expect(sum).toBe(ct(AUSGLEICH.summe.ausgleich));
  });
  it("die Photo des Novembers trägt den Ausgleich, damit ein späterer Ausgleich ihn nicht doppelt zählt", () => {
    const p = schnappschuss({ monat: "2026-11", lohnRes: NOV });
    expect(p.lohn.jeMitarbeiter.find((j) => j.name === BERT.name).ausgleich).toBe(-600);
  });
});

describe("LN-ABGLEICH · die Kette : September UND Oktober alt ausgezahlt, beide wieder geöffnet", () => {
  const zu = (monat, res) => ({ monat, status: "geschlossen", schnappschuss: schnappschuss({ monat, lohnRes: res }), verlauf: [{ aktion: "geschlossen" }] });
  const auf = (rec) => ({ ...rec, status: "offen", wiedergeoeffnetAm: "2026-11-04T10:00:00.000Z", verlauf: [...rec.verlauf, { aktion: "geoeffnet", grund: "LN-Abgleich" }] });
  const SEP_ALT = rechne(sdOhneAbgleich(ROH), "2026-09");
  const ABS = { "2026-09": auf(zu("2026-09", SEP_ALT)), "2026-10": auf(zu("2026-10", OKT_ALT)) };
  const rechneMit = (m, aj) => rechne(ROH, m, { ausgleichJeMa: aj });
  const AUS = ausgleichFuer({ monat: "2026-11", abschluesse: ABS, rechne: rechneMit });
  const NOV2 = rechne(ROH, "2026-11", { ausgleichJeMa: AUS.jeMa });
  it("ausgezahlt Sep. + Okt. + November = Sep. neu + Okt. neu + Nov. neu, auf den Cent", () => {
    const SEP_NEU = rechne(ROH, "2026-09");
    expect(ct(SEP_ALT.summe.brutto) + ct(OKT_ALT.summe.brutto) + ct(NOV2.summe.brutto))
      .toBe(ct(SEP_NEU.summe.brutto) + ct(OKT_NEU.summe.brutto) + ct(NOV_NEU.summe.brutto));
    for (const ma of [BERT, KAI]) expect(ct(zeile(SEP_ALT, ma).brutto) + ct(zeile(OKT_ALT, ma).brutto) + ct(zeile(NOV2, ma).brutto), ma.name)
      .toBe(ct(zeile(SEP_NEU, ma).brutto) + ct(zeile(OKT_NEU, ma).brutto) + ct(zeile(NOV_NEU, ma).brutto));
  });
  it("LN-Bert : die 4 h des Septembers und die 44 h des Oktobers — jede Stunde einmal (alt bezahlt), nichts mehr im November", () => {
    expect(zeile(NOV2, BERT).brutto).toBe(540);   // 40 h − 4 h einbehalten = 36 h × 15 € ; die 44 h Oktober (1008) gleicht 1012 aus, die 4 h September sind im Okt.-Ausgleich verrechnet
  });
  it("ohne Abschluss des Vormonats : kein Ausgleich", () => {
    expect(ausgleichFuer({ monat: "2026-11", abschluesse: {}, rechne: rechneMit })).toBeNull();
  });
});

describe("LN-ABGLEICH · August und davor : unverändert, kein Ausgleich", () => {
  it("August : alt = neu auf den Cent, kein AZK-Geld, keine Ausgleich-Zeile", () => {
    const alt = rechne(sdOhneAbgleich(ROH), "2026-08"), neu = rechne(ROH, "2026-08");
    expect(neu.summe.brutto).toBe(alt.summe.brutto);
    expect(neu.rows.map((A) => A.brutto)).toEqual(alt.rows.map((A) => A.brutto));
    expect(neu.summe.ausgleich).toBeUndefined();
    const geschlossenNie = { monat: "2026-08", status: "geschlossen", schnappschuss: schnappschuss({ monat: "2026-08", lohnRes: alt }) };
    expect(lohnAusgleich({ monat: "2026-08", abschluss: geschlossenNie, res: neu })).toBeNull();   // nie wieder geöffnet : nichts
  });
});
