// ============================================================
//  05.11.2026 · LN-ABGLEICH — DER ABSCHLUSS EINES MONATS « NACH DER ALTEN REGEL AUSGEZAHLT ».
//
//  Vorher : September oder Oktober (in `sd.bereitsAusgezahltAlt`) zu schließen photographierte das neue Brutto ;
//  da die Photo vorgeht, war der Ausgleich alt → neu verloren. Jetzt hält der ERSTE Abschluss eines solchen
//  Monats « bereits ausgezahlt » = Brutto ALT je Person fest (lohnAusgleich.js#abschlussVorher), `lohn` = neu ;
//  ein Wieder-Schließen erbt die erste Photo. Sep. dann Okt. geschlossen, dann November :
//   gezahlt = geschuldet neu + Ausgleich offen, auf den Cent, und GLEICH wie ohne Abschluss.
//
//  MONDE INVENTÉ (wie ln-abgleich-bereits-ausgezahlt-alt-ohne-abschluss) : LN-Bert, LN-Kai, LN-Ole, LN-Pia.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat } from "../logic.js";
import { sdOhneAbgleich, bereitsAusgezahltAltMonate } from "../../../lib/lnAbgleich.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { ausgleichFuer, auszahlungsStand, abschlussVorher, lohnAusgleich } from "../lohnAusgleich.js";

const BERT = { id: "ln-bert", name: "LN-Bert", vertrag: "geringfuegig_36" };
const KAI = { id: "ln-kai", name: "LN-Kai", vertrag: "geringfuegig_36" };
const OLE = { id: "ln-ole", name: "LN-Ole", vertrag: "geringfuegig_36" };
const PIA = { id: "ln-pia", name: "LN-Pia", vertrag: "geringfuegig_36" };
const ALLE = [BERT, KAI, OLE, PIA];
const ROH = { bereitsAusgezahltAlt: ["2026-09", "2026-10"], mitarbeiter: ALLE, loehne: { [BERT.id]: { std: 15 }, [KAI.id]: { std: 15, "100 SI": 5 }, [OLE.id]: { std: 15 }, [PIA.id]: { std: 15 } } };
normSd(ROH);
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

// Die Tür des Schirms, nachgebaut : der Ausgleich, den `monat` trägt, und der Stand DES Monats (`eigen`).
const kette = (monat, abschluesse) => ausgleichFuer({ monat, abschluesse, rechne: rechneNeu, rechneAlt, bezahltAlt: BEZAHLT });
const schirm = (monat, abschluesse) => { const a = kette(monat, abschluesse); return rechneNeu(monat, a ? a.jeMa : null); };
const naechster = (m) => (m === "2026-09" ? "2026-10" : m === "2026-10" ? "2026-11" : "2026-12");
/** Schließen wie MonatsAbschluss.jsx : abschlussVorher → schnappschuss → (Spur) lohnAusgleich. */
function schliessen(monat, abschluesse) {
  const ab = abschluesse[monat] || null;
  const st = abschlussVorher({ monat, abschluss: ab, bezahltAlt: BEZAHLT, eigen: kette(naechster(monat), abschluesse) });
  expect(st.sperre).toBeNull();
  const lohnRes = schirm(monat, abschluesse);
  const spur = lohnAusgleich({ monat, abschluss: st.abschluss, res: lohnRes });
  const neu = { ...(ab || {}), monat, status: "geschlossen", wiedergeoeffnetAm: ab && ab.wiedergeoeffnetAm, schnappschuss: schnappschuss({ monat, lohnRes, vorher: st.vorher }),
    verlauf: [...((ab && ab.verlauf) || []), { aktion: "geschlossen" }] };
  return { abschluesse: { ...abschluesse, [monat]: neu }, spur };
}
const oeffnen = (monat, abschluesse) => ({ ...abschluesse, [monat]: { ...abschluesse[monat], status: "offen", wiedergeoeffnetAm: "2026-11-05T09:00:00.000Z", verlauf: [...abschluesse[monat].verlauf, { aktion: "geoeffnet" }] } });

const OHNE = schirm("2026-11", {});   // Referenz : beide Monate offen, ohne Photo
const ALT = { "2026-09": rechneAlt("2026-09"), "2026-10": rechneAlt("2026-10") };
const NEU = { "2026-09": rechneNeu("2026-09"), "2026-10": rechneNeu("2026-10"), "2026-11": rechneNeu("2026-11") };
const S1 = schliessen("2026-09", {});
const S2 = schliessen("2026-10", S1.abschluesse);
const NOV = schirm("2026-11", S2.abschluesse);

describe("LN-ABGLEICH · Sep. dann Okt. geschlossen (Liste « alte Regel »), dann November", () => {
  it("die Photo des September : bereits ausgezahlt = Brutto ALT je Person, lohn = Brutto neu", () => {
    const p = S2.abschluesse["2026-09"].schnappschuss;
    expect(p.bereitsAusgezahlt.alteRegel).toBe(true);
    for (const ma of ALLE) expect(ct((p.bereitsAusgezahlt.jeMitarbeiter.find((j) => j.name === ma.name) || {}).brutto), ma.name).toBe(ct(zeile(ALT["2026-09"], ma).brutto));
    expect(ct(p.lohn.brutto)).toBe(ct(NEU["2026-09"].summe.brutto));
    expect(auszahlungsStand({ monat: "2026-09", abschluesse: S2.abschluesse, rechneAlt, bezahltAlt: BEZAHLT })).toBe(S2.abschluesse["2026-09"]);   // geschlossen, nie geöffnet — und doch ausgeglichen
  });
  it("die Spur im Verlauf (lohn_ausgleich_vorgemerkt) nennt bereits ausgezahlt (alt) und neu", () => {
    expect(S1.spur).not.toBeNull(); expect(S1.spur.alteRegel).toBe(true);
    expect(S1.spur.gesamt.bereitsAusgezahlt).toBe(ALT["2026-09"].summe.brutto);
    expect(S2.spur.gesamt.bereitsAusgezahlt).toBe(ALT["2026-10"].summe.brutto);
  });
  it("November : derselbe Ausgleich wie ohne Abschluss, je Person auf den Cent", () => {
    for (const ma of ALLE) {
      expect(ct(zeile(NOV, ma).brutto), ma.name).toBe(ct(zeile(OHNE, ma).brutto));
      expect(ct(zeile(NOV, ma).ausgleichOffen), ma.name).toBe(ct(zeile(OHNE, ma).ausgleichOffen));
    }
  });
  it("gezahlt (Sep. alt + Okt. alt + Nov.) = geschuldet neu + Ausgleich offen, je Person und gesamt", () => {
    let g = 0, s = 0, o = 0;
    for (const ma of ALLE) {
      const gezahlt = ct(zeile(ALT["2026-09"], ma).brutto) + ct(zeile(ALT["2026-10"], ma).brutto) + ct(zeile(NOV, ma).brutto);
      const geschuldet = ct(zeile(NEU["2026-09"], ma).brutto) + ct(zeile(NEU["2026-10"], ma).brutto) + ct(zeile(NEU["2026-11"], ma).brutto);
      const offen = ct(zeile(NOV, ma).ausgleichOffen);
      expect(gezahlt, ma.name).toBe(geschuldet + offen); g += gezahlt; s += geschuldet; o += offen;
    }
    expect(g).toBe(s + o); expect(g).not.toBe(s);   // der Banc hat wirklich einen Ausgleich
  });
  it("öffnen, wieder schließen (beide Monate) : « bereits ausgezahlt » nie überschrieben, November ohne Drift", () => {
    let ab = oeffnen("2026-10", S2.abschluesse);
    for (const ma of ALLE) expect(ct(zeile(schirm("2026-11", ab), ma).brutto), `offen ${ma.name}`).toBe(ct(zeile(NOV, ma).brutto));
    ab = schliessen("2026-10", ab).abschluesse;
    ab = schliessen("2026-09", oeffnen("2026-09", ab)).abschluesse;
    ab = schliessen("2026-09", oeffnen("2026-09", ab)).abschluesse;   // zweimal
    expect(ab["2026-09"].schnappschuss.bereitsAusgezahlt).toEqual(S2.abschluesse["2026-09"].schnappschuss.bereitsAusgezahlt);
    expect(ab["2026-10"].schnappschuss.bereitsAusgezahlt).toEqual(S2.abschluesse["2026-10"].schnappschuss.bereitsAusgezahlt);
    for (const ma of ALLE) expect(ct(zeile(schirm("2026-11", ab), ma).brutto), ma.name).toBe(ct(zeile(NOV, ma).brutto));
  });
  it("August : unverändert, kein Ausgleich", () => {
    expect(kette("2026-09", S2.abschluesse)).toBeNull();
    expect(schirm("2026-08", S2.abschluesse).rows.map((A) => A.brutto)).toEqual(rechneAlt("2026-08").rows.map((A) => A.brutto));
  });
  it("ohne berechneten Stand « alte Regel » : der Abschluss wird verweigert (mit Grund) ; ein Monat außerhalb der Liste : wie bisher", () => {
    expect(abschlussVorher({ monat: "2026-09", abschluss: null, bezahltAlt: BEZAHLT, eigen: null }).sperre).toMatch(/alten Regel/);
    expect(abschlussVorher({ monat: "2026-08", abschluss: null, bezahltAlt: BEZAHLT, eigen: null })).toMatchObject({ vorher: null, sperre: null });
  });
});
