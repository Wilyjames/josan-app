// ============================================================
//  04.11.2026 · LN-ABGLEICH — SEPTEMBER UND OKTOBER NACH DER ALTEN REGEL AUSGEZAHLT, ABER OFFEN, OHNE PHOTO.
//
//  Befund der Koordination (prod, nur gelesen) : kein Monatsabschluss, September und Oktober 2026 offen,
//  aber nach der ALTEN Regel ausgezahlt. Ohne Vorkehrung rechnete die App beide neu, und der November
//  zahlte den im Oktober « einbehaltenen » AZK-Aufbau (1008) ein zweites Mal. Die Liste
//  `bereitsAusgezahltAltMonate(sd)` (lib/lnAbgleich.js : LN_BEREITS_AUSGEZAHLT_ALT, Stammdaten
//  `bereitsAusgezahltAlt`, « aus ») sagt : « bereits ausgezahlt » = Brutto nach der alten Regel.
//  Die Kette endet im ersten NICHT ausgezahlten Monat (November) :
//   ausgezahlt Sep. (alt) + Okt. (alt) + Nov. = Sep. neu + Okt. neu + Nov. neu + Ausgleich offen,
//  auf den Cent, je Person und gesamt.
//
//  MONDE INVENTÉ : « LN-Bert » (Minijob 36 h, 15 €, Tagschichten Aug.–Nov.), « LN-Kai » (Minijob, 5 € für
//  die Funktion : Einbehalt > Brutto), « LN-Ole » (Minijob, Sonntagsnächte Sep. + Okt., im November nichts :
//  der Ausgleich ist größer als sein November → offen), « LN-Pia » (Sonntagsnächte nur im September : ihr
//  Rest bleibt im — schon ausgezahlten — Oktober stehen und muss weiterwandern).
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { azkAuszahlungJeMa, azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { sdOhneAbgleich, bereitsAusgezahltAltMonate, LN_BEREITS_AUSGEZAHLT_ALT } from "../../../lib/lnAbgleich.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { ausgleichFuer, auszahlungsStand } from "../lohnAusgleich.js";
import { lohnAusgleichBauer, kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { AZK_AUFBAU_VORMONAT_LOHNART, AUSGLEICH_AZK_LOHNART } from "../../../lib/lohnarten.js";

const BERT = { id: "ln-bert", name: "LN-Bert", vertrag: "geringfuegig_36" };
const KAI = { id: "ln-kai", name: "LN-Kai", vertrag: "geringfuegig_36" };
const OLE = { id: "ln-ole", name: "LN-Ole", vertrag: "geringfuegig_36" };
const PIA = { id: "ln-pia", name: "LN-Pia", vertrag: "geringfuegig_36" };
const ALLE = [BERT, KAI, OLE, PIA];
const ROH = { bereitsAusgezahltAlt: ["2026-09", "2026-10"], mitarbeiter: ALLE, loehne: { [BERT.id]: { std: 15 }, [KAI.id]: { std: 15, "100 SI": 5 }, [OLE.id]: { std: 15 }, [PIA.id]: { std: 15 } } };
normSd(ROH);   // die Pausenregel der neuen Rechnung, bevor die Einsätze ihr Netto bekommen
const schicht = (ma, iso, von, bis) => {
  const d = new Date(iso + "T00:00:00.000Z"); const tag = (d.getUTCDay() + 6) % 7;
  const mo = new Date(d); mo.setUTCDate(d.getUTCDate() - tag);
  return { id: `${ma.id}-${iso}`, name: ma.name, maId: ma.id, monday: mo.toISOString(), tag, date: d, funktion: "100 SI", von, bis,
    net: netMinutes(von, bis, d), uhrzeit: `${von}-${bis}`, baustelle: "LN Musterbahnhof", anr: "A-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
};
const woche = (ma, montagIso, n = 5) => Array.from({ length: n }, (_, i) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + i);
  return schicht(ma, d.toISOString().slice(0, 10), "08:00", "16:30");
});
const naechte = (ma, tage) => tage.map((iso) => schicht(ma, iso, "20:00", "06:00"));
const SONNTAGE_SEP = ["2026-09-06", "2026-09-13", "2026-09-20", "2026-09-27"];
const SONNTAGE_OKT = ["2026-10-04", "2026-10-11", "2026-10-18", "2026-10-25"];
const EINS = [
  ...woche(BERT, "2026-08-03"), ...woche(BERT, "2026-09-07"), ...woche(BERT, "2026-10-05"), ...woche(BERT, "2026-10-12"), ...woche(BERT, "2026-11-02"),
  ...woche(KAI, "2026-10-05"), ...woche(KAI, "2026-10-12"), ...woche(KAI, "2026-11-02"),
  ...naechte(OLE, [...SONNTAGE_SEP, ...SONNTAGE_OKT]), ...naechte(PIA, SONNTAGE_SEP),
];
const KONFIG = { nurBestaetigt: false };
const rechne = (roh, monat, ausgleichJeMa = null) => {
  const sd = normSd(roh);
  const karte = azkAuszahlungJeMa({ monat, sd, einsaetze: EINS, merk: {}, azkKorrekturen: [], personal: ALLE });
  const r = berechneLohnMonat({ einsaetze: EINS, sd, konfig: KONFIG, monat, azkAuszahlungJeMa: karte, ...(ausgleichJeMa ? { ausgleichJeMa } : {}) });
  normSd(ROH);
  return r;
};
const rechneAlt = (m) => rechne(sdOhneAbgleich(ROH), m);
const rechneNeu = (m, aj) => rechne(ROH, m, aj);
const zeile = (res, ma) => res.rows.find((A) => A.name === ma.name) || { brutto: 0, ausgleichOffen: 0 };
const ct = (x) => Math.round((+x || 0) * 100);

const BEZAHLT = bereitsAusgezahltAltMonate(normSd(ROH));
const AUS = ausgleichFuer({ monat: "2026-11", abschluesse: {}, rechne: rechneNeu, rechneAlt, bezahltAlt: BEZAHLT });
const NOV = rechneNeu("2026-11", AUS.jeMa);
const ALT = { "2026-09": rechneAlt("2026-09"), "2026-10": rechneAlt("2026-10") };
const NEU = { "2026-09": rechneNeu("2026-09"), "2026-10": rechneNeu("2026-10"), "2026-11": rechneNeu("2026-11") };   // geschuldet : jeder Monat für sich nach den neuen Regeln

describe("LN-ABGLEICH · die Liste « nach der alten Regel ausgezahlt »", () => {
  it("Standard (05.11.2026, Inhaber « rien n'a encore été versé de l'application ») : KEIN Monat ; die Stammdaten setzen die Liste ; « aus » schaltet ab", () => {
    expect(LN_BEREITS_AUSGEZAHLT_ALT).toEqual([]);
    expect(bereitsAusgezahltAltMonate({})).toEqual([]);
    expect(BEZAHLT).toEqual(["2026-09", "2026-10"]);
    expect(bereitsAusgezahltAltMonate({ bereitsAusgezahltAlt: ["2026-10", "x", "2026-09", "2026-10"] })).toEqual(["2026-09", "2026-10"]);
    expect(bereitsAusgezahltAltMonate({ bereitsAusgezahltAlt: "2026-10" })).toEqual(["2026-10"]);
    expect(bereitsAusgezahltAltMonate({ bereitsAusgezahltAlt: "aus" })).toEqual([]);
    expect(bereitsAusgezahltAltMonate({ bereitsAusgezahltAlt: ["aus"] })).toEqual([]);
    expect(bereitsAusgezahltAltMonate(sdOhneAbgleich({}))).toEqual([]);   // ohne neue Regel ist alt = neu : nichts auszugleichen
  });
});

describe("LN-ABGLEICH · Sep. + Okt. offen, ohne Photo, alt ausgezahlt — der November gleicht aus", () => {
  it("der November trägt den Ausgleich aus dem Oktober (die Kette : der September steckt darin), als « alte Regel »", () => {
    expect(AUS).not.toBeNull();
    expect(AUS.monat).toBe("2026-10"); expect(AUS.alteRegel).toBe(true); expect(AUS.stand.vorMonatsende).toBe(false);
    for (const z of AUS.alle) expect(z.bereitsAusgezahlt, z.name).toBe(zeile(ALT["2026-10"], z).brutto);   // bereits ausgezahlt = Brutto alt, jede Person
  });
  it("KEIN doppelter 1008 : der im Oktober einbehaltene Aufbau (alt schon bezahlt) wird im November von 1012 genau aufgehoben", () => {
    const d = datevZeilen(NOV, normSd(ROH));
    for (const ma of ALLE) {
      const s1008 = d.filter((x) => x.name === ma.name && x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART);
      const s1012 = d.filter((x) => x.name === ma.name && x.lohnart === AUSGLEICH_AZK_LOHNART);
      const h = (zs) => zs.reduce((s, x) => s + ct(x.stunden), 0), e = (zs) => zs.reduce((s, x) => s + ct(x.betrag), 0);
      expect(h(s1008) + h(s1012), `${ma.name} Stunden`).toBe(0);
      expect(e(s1008) + e(s1012), `${ma.name} Euro`).toBe(0);
    }
    expect(d.find((x) => x.name === BERT.name && x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART)).toMatchObject({ stunden: 44, betrag: 660 });
  });
  it("AUF DEN CENT, je Person : ausgezahlt Sep. alt + Okt. alt + Nov. = geschuldet Sep. + Okt. + Nov. neu + Ausgleich offen", () => {
    let gezahltSumme = 0, geschuldetSumme = 0, offenSumme = 0;
    for (const ma of ALLE) {
      const gezahlt = ct(zeile(ALT["2026-09"], ma).brutto) + ct(zeile(ALT["2026-10"], ma).brutto) + ct(zeile(NOV, ma).brutto);
      const geschuldet = ct(zeile(NEU["2026-09"], ma).brutto) + ct(zeile(NEU["2026-10"], ma).brutto) + ct(zeile(NEU["2026-11"], ma).brutto);
      const offen = ct(zeile(NOV, ma).ausgleichOffen);
      expect(gezahlt, ma.name).toBe(geschuldet + offen);
      gezahltSumme += gezahlt; geschuldetSumme += geschuldet; offenSumme += offen;
    }
    expect(ct(ALT["2026-09"].summe.brutto) + ct(ALT["2026-10"].summe.brutto) + ct(NOV.summe.brutto)).toBe(gezahltSumme);
    expect(gezahltSumme).toBe(geschuldetSumme + offenSumme);
    expect(offenSumme).toBeGreaterThan(0);   // der Banc zeigt wirklich einen offenen Rest
  });
  it("LN-Ole : Ausgleich größer als sein November → Brutto 0, der Rest steht offen (sichtbar), nichts verschluckt", () => {
    const A = zeile(NOV, OLE);
    expect(A.brutto).toBe(0); expect(A.ausgleichOffen).toBeGreaterThan(0);
  });
  it("LN-Pia : ihr September-Rest, den der (schon ausgezahlte) Oktober nicht verrechnen kann, wandert in den November", () => {
    const z = AUS.alle.find((x) => x.name === PIA.name);
    expect(z.offenWeiter).toBeGreaterThan(0);
    expect(ct(zeile(NOV, PIA).ausgleich) - ct(zeile(NOV, PIA).ausgleichOffen)).toBe(ct(z.ausgleich));   // offen = der nicht verrechnete Teil (positiv)
    expect(ct(zeile(ALT["2026-09"], PIA).brutto) + ct(zeile(NOV, PIA).brutto)).toBe(ct(zeile(NEU["2026-09"], PIA).brutto) + ct(zeile(NEU["2026-10"], PIA).brutto) + ct(zeile(NOV, PIA).ausgleichOffen));
  });
  it("Brutto ≥ 0 überall (alt, neu, November mit Ausgleich)", () => {
    for (const res of [...Object.values(ALT), ...Object.values(NEU), NOV]) for (const A of res.rows) expect(A.brutto, `${res.monat} ${A.name}`).toBeGreaterThanOrEqual(0);
  });
  it("August und davor : unverändert, kein Ausgleich (der August ist nicht in der Liste)", () => {
    expect(rechneNeu("2026-08").rows.map((A) => A.brutto)).toEqual(rechneAlt("2026-08").rows.map((A) => A.brutto));
    expect(ausgleichFuer({ monat: "2026-09", abschluesse: {}, rechne: rechneNeu, rechneAlt, bezahltAlt: BEZAHLT })).toBeNull();
    expect(ausgleichFuer({ monat: "2026-08", abschluesse: {}, rechne: rechneNeu, rechneAlt, bezahltAlt: BEZAHLT })).toBeNull();
  });
});

describe("LN-ABGLEICH · « aus » und die Photo", () => {
  it("« aus » (leere Liste) : kein Ausgleich, der November rechnet wie ohne Mechanismus", () => {
    expect(ausgleichFuer({ monat: "2026-11", abschluesse: {}, rechne: rechneNeu, rechneAlt, bezahltAlt: bereitsAusgezahltAltMonate({ bereitsAusgezahltAlt: "aus" }) })).toBeNull();
  });
  it("eine Abschluss-Photo geht vor : geschlossen (nie geöffnet) → nichts ; wieder geöffnet → die Photo, nicht die alte Regel", () => {
    const photoNeu = { monat: "2026-10", status: "geschlossen", schnappschuss: schnappschuss({ monat: "2026-10", lohnRes: NEU["2026-10"] }), verlauf: [{ aktion: "geschlossen" }] };
    expect(auszahlungsStand({ monat: "2026-10", abschluesse: { "2026-10": photoNeu }, rechneAlt, bezahltAlt: BEZAHLT })).toBeNull();
    const auf = { ...photoNeu, status: "offen", wiedergeoeffnetAm: "2026-11-04T10:00:00.000Z" };
    const a = ausgleichFuer({ monat: "2026-11", abschluesse: { "2026-10": auf }, rechne: rechneNeu, rechneAlt, bezahltAlt: ["2026-10"] });
    expect(a.alteRegel).toBe(false);
    for (const z of a.alle) expect(z.bereitsAusgezahlt, z.name).toBe(zeile(NEU["2026-10"], z).brutto);
  });
  it("ein Eintrag ohne Photo (Monat offen, nie geschlossen) zählt nicht als Photo : die Liste gilt", () => {
    const st = auszahlungsStand({ monat: "2026-10", abschluesse: { "2026-10": { monat: "2026-10", status: "offen" } }, rechneAlt, bezahltAlt: BEZAHLT });
    expect(st && st.alteRegel).toBe(true);
  });
});

describe("LN-ABGLEICH · die Tür des Schirms (lohnAusgleichBauer) rechnet dasselbe", () => {
  it("ohne Abschluss, mit der Liste der Stammdaten : derselbe Ausgleich, derselbe November, auf den Cent ; « eigen » zeigt den Oktober", () => {
    const sd = normSd(ROH);
    const kategorienJeMaFuer = kategorienJeMaBauer({ sd, einsaetze: EINS });
    const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze: EINS, kategorienJeMaFuer, ist: {} });
    const arg = { einsaetze: EINS, sd, konfig: KONFIG, ist: {}, statusMap: null, kategorienJeMaFuer, azkAuszahlungFuer };
    const fuer = lohnAusgleichBauer({ abschluesse: {}, altQuellen: {}, ...arg });
    expect(fuer.bezahltAlt).toEqual(["2026-09", "2026-10"]);
    const a = fuer("2026-11");
    expect(a.summe).toEqual(AUS.summe);
    const nov = berechneLohnMonat(lohnMonatArgumente({ ...arg, monat: "2026-11", ausgleichFuer: fuer }));
    for (const ma of ALLE) expect(ct(zeile(nov, ma).brutto), ma.name).toBe(ct(zeile(NOV, ma).brutto));
    const okt = fuer.eigen("2026-10");
    expect(okt.alteRegel).toBe(true); expect(okt.gesamt.bereitsAusgezahlt).toBe(ALT["2026-10"].summe.brutto);
    expect(lohnAusgleichBauer({ abschluesse: null, altQuellen: {}, ...arg })("2026-11")).toBeNull();   // Abschlüsse noch nicht gelesen : keine Zahl
    expect(lohnAusgleichBauer({ abschluesse: {}, altQuellen: {}, ...arg, sd: { ...sd, bereitsAusgezahltAlt: "aus" } })("2026-11")).toBeNull();
  });
});
