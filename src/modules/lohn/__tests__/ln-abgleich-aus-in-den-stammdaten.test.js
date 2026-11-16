// ============================================================
//  04.11.2026 · LN-ABGLEICH — « aus » IN DEN STAMMDATEN SCHALTET ALLES AB, WIE DER GLOBALE STANDARD.
//
//  Befund : die vt2609-Welt trug `lnAbgleichAb: "aus"` in ihren Stammdaten, und doch erschienen im
//  Zwischen-Orakel Dezember-Zeilen (bezahlter Feiertag 25.12.). Ursache : die Kategorien wurden ohne
//  `sd` gerechnet (`kategorienAusDaten` ohne sd → Standard 01.09.2026) ; dazu las der berechnete
//  Fronleichnam (lib/lohn.js#deutscheFeiertage) nur den globalen Standard, nie die Stammdaten.
//
//  Banc : dieselbe Welt (Sep.–Dez. 2026 + Mai 2027) einmal mit Standard 01.09.2026 und
//  `sd.lnAbgleichAb = "aus"`, einmal mit dem globalen Standard « aus » — Brutto je Person und Monat,
//  die DATEV-Zeilen (1005 VMA, 1007/1008/1009, 1012/1013), der Ausgleich und der Nachweis : auf den Cent
//  gleich. Ein eigenes Feld (`azkFolgemonatAb: "aus"`) schaltet nur seine Regel ab.
//
//  MONDE INVENTÉ : « LN-Vera » (Vollzeit 168 h, 16 €), « LN-Mino » (Minijob 36 h, 14 €), Sätze erfunden.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, afterAll } from "vitest";
import { normSd, netMinutes, statusWirkung, ZUSCHLAG_DEF, deutscheFeiertage, feiertageFuerJahr } from "../../../lib/lohn.js";
import { setLnAbgleichStandard } from "../../../lib/lnAbgleich.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { lohnAusgleichBauer, kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { nachweisReihe, kategorienAusDaten } from "../nachweis.js";

const VERA = { id: "ln-vera", name: "LN-Vera", vertrag: "vollzeit_168" };
const MINO = { id: "ln-mino", name: "LN-Mino", vertrag: "geringfuegig_36" };
const ALLE = [VERA, MINO];
const ROH = () => ({ mitarbeiter: ALLE.map((m) => ({ ...m })), loehne: { [VERA.id]: { std: 16 }, [MINO.id]: { std: 14 } },
  funktionsZusaetze: {}, zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [...ZUSCHLAG_DEF.feiertage] } });
const MONATE = ["2026-09", "2026-10", "2026-11", "2026-12", "2027-05"];
const KONFIG = { nurBestaetigt: false };

// Die Einsätze bekommen ihr Netto erst NACH normSd (die Pausenregel und ihr Stichtag sind global).
const schicht = (ma, iso, von, bis) => {
  const d = new Date(iso + "T00:00:00.000Z"); const tag = (d.getUTCDay() + 6) % 7;
  const mo = new Date(d); mo.setUTCDate(d.getUTCDate() - tag);
  return { id: `${ma.id}-${iso}-${von}`, name: ma.name, maId: ma.id, monday: mo.toISOString(), tag, date: d, funktion: "100 SI", von, bis,
    net: netMinutes(von, bis, d), uhrzeit: `${von}-${bis}`, baustelle: "LN Musterbahnhof", anr: "A-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
};
const woche = (ma, montagIso, von, bis, n = 5) => Array.from({ length: n }, (_, i) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + i);
  return schicht(ma, d.toISOString().slice(0, 10), von, bis);
});
const einsaetze = () => [
  // Vera : 9-h-Tage (Pausenregel), Sonntagsnächte (NZ/SZ, Pause aus dem Zuschlagsteil), Arbeit am 03.10. ? (Samstag) nein — Fronleichnam 2027
  ...woche(VERA, "2026-09-07", "07:00", "16:00"), ...woche(VERA, "2026-09-14", "07:00", "16:00"), ...woche(VERA, "2026-09-21", "07:00", "16:00"),
  ...woche(VERA, "2026-10-05", "07:00", "16:00"), ...woche(VERA, "2026-10-12", "07:00", "16:00"),
  ...woche(VERA, "2026-11-02", "07:00", "16:00"), ...woche(VERA, "2026-11-09", "07:00", "16:00"), ...woche(VERA, "2026-11-16", "07:00", "16:00"), ...woche(VERA, "2026-11-23", "07:00", "16:00"),
  ...woche(VERA, "2026-12-07", "07:00", "16:00", 3),
  schicht(VERA, "2026-09-27", "20:00", "06:00"), schicht(VERA, "2026-10-25", "20:00", "06:00"),
  ...woche(VERA, "2027-05-24", "07:00", "16:00"),   // Do. 27.05.2027 = Fronleichnam (gearbeitet → FZ, wenn er Feiertag ist)
  // Mino : Aufbau im September und Oktober (AZK Folgemonat), Abbau im November, 8-h-Tage (VMA)
  ...woche(MINO, "2026-09-07", "08:00", "16:30"), ...woche(MINO, "2026-09-14", "08:00", "16:30"),
  ...woche(MINO, "2026-10-05", "08:00", "16:30"), ...woche(MINO, "2026-10-12", "08:00", "16:30"),
  ...woche(MINO, "2026-11-02", "08:00", "16:30", 2), ...woche(MINO, "2026-12-07", "08:00", "16:30", 4),
];

const ct = (x) => Math.round((+x || 0) * 100);
/** Eine ganze Rechnung über die Türen des Schirms (lohnMonatQuelle) : Brutto, DATEV, Ausgleich, Nachweis. */
function lauf(standard, extra) {
  setLnAbgleichStandard(standard);
  const sd = normSd({ ...ROH(), ...extra });
  const eins = einsaetze();
  const kategorienJeMaFuer = kategorienJeMaBauer({ sd, einsaetze: eins });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze: eins, kategorienJeMaFuer, ist: {} });
  const arg = { einsaetze: eins, sd, konfig: KONFIG, ist: {}, statusMap: null, kategorienJeMaFuer, azkAuszahlungFuer };
  const ausgleichFuer = lohnAusgleichBauer({ abschluesse: {}, altQuellen: {}, ...arg });
  const out = { brutto: {}, datev: {}, ausgleich: {}, nachweis: {}, kategorien: {} };
  for (const monat of MONATE) {
    const res = berechneLohnMonat(lohnMonatArgumente({ ...arg, monat, ausgleichFuer }));
    out.brutto[monat] = Object.fromEntries(ALLE.map((ma) => [ma.id, ct((res.rows.find((A) => A.name === ma.name) || {}).brutto)]));
    out.datev[monat] = datevZeilen(res, sd).map((z) => [z.name, z.lohnart, ct(z.stunden), ct(z.betrag)]).sort((a, b) => String(a).localeCompare(String(b)));
    const a = ausgleichFuer(monat);
    out.ausgleich[monat] = a ? JSON.stringify(a.summe) : null;
    out.kategorien[monat] = ALLE.map((ma) => kategorienAusDaten({ monat, ma, einsaetze: eins, sd, feiertage: sd.zuschlaege.feiertage }).map((k) => `${k.kuerzel}:${k.datum}:${k.stunden}`));
  }
  for (const ma of ALLE) {
    const reihe = nachweisReihe({ name: ma.name, sd, einsaetze: eins, maId: ma.id, monate: MONATE,
      kategorienVon: (m) => kategorienAusDaten({ monat: m, ma, einsaetze: eins, sd, feiertage: sd.zuschlaege.feiertage }) });
    out.nachweis[ma.id] = JSON.stringify(reihe.map((n) => n && { monat: n.monat, azk: n.azk, lohnkosten: n.lohnkosten, stunden: n.stunden, summen: n.summen }));
  }
  setLnAbgleichStandard(null);
  return out;
}

const GLOBAL_AUS = lauf("aus", {});
const SD_AUS = lauf(null, { lnAbgleichAb: "aus" });
const NEU = lauf(null, {});
const FELD_AZK_AUS = lauf(null, { azkFolgemonatAb: "aus" });
afterAll(() => setLnAbgleichStandard(null));

describe("LN-ABGLEICH · « aus » in den Stammdaten = der globale Standard « aus », auf den Cent", () => {
  it("die Welt ist nicht leer : die neue Rechnung unterscheidet sich wirklich (sonst bewiese der Banc nichts)", () => {
    expect(NEU.brutto).not.toEqual(GLOBAL_AUS.brutto);
    expect(NEU.datev["2026-10"].some((z) => z[1] === 1008)).toBe(true);
    expect(NEU.datev["2026-09"].some((z) => z[1] === 1005)).toBe(true);
    expect(NEU.kategorien["2026-12"][0].some((k) => k.startsWith("Feiertag:2026-12-25"))).toBe(true);
  });
  it("Brutto je Person und Monat", () => { expect(SD_AUS.brutto).toEqual(GLOBAL_AUS.brutto); });
  it("die DATEV-Zeilen (VMA 1005, AZK 1007/1008/1009, Ausgleich 1012/1013)", () => {
    for (const m of MONATE) expect(SD_AUS.datev[m], m).toEqual(GLOBAL_AUS.datev[m]);
    for (const m of MONATE) for (const la of [1007, 1008, 1009, 1012, 1013]) expect(SD_AUS.datev[m].filter((z) => z[1] === la), `${m} ${la}`).toEqual([]);
  });
  it("kein Ausgleich (bereitsAusgezahltAlt leer, weil alt = neu)", () => {
    expect(SD_AUS.ausgleich).toEqual(GLOBAL_AUS.ausgleich);
    for (const m of MONATE) expect(SD_AUS.ausgleich[m]).toBeNull();
  });
  it("die Kategorien (kein bezahlter Feiertag am 25.12., kein Fronleichnam 2027)", () => {
    expect(SD_AUS.kategorien).toEqual(GLOBAL_AUS.kategorien);
  });
  it("der Nachweis", () => { expect(SD_AUS.nachweis).toEqual(GLOBAL_AUS.nachweis); });
});

describe("LN-ABGLEICH · ein eigenes Feld schaltet nur seine Regel ab", () => {
  it("azkFolgemonatAb « aus » : keine AZK-Zeile (1007/1008/1009/1012) ; jede andere Zeile (Grundlohn, VMA 1005, Feiertag 1004, Zuschläge, 1013) wie in der neuen Rechnung", () => {
    const AZK = new Set([1007, 1008, 1009, 1012]);
    for (const m of MONATE) {
      expect(FELD_AZK_AUS.datev[m].filter((z) => AZK.has(z[1])), m).toEqual([]);
      expect(FELD_AZK_AUS.datev[m], m).toEqual(NEU.datev[m].filter((z) => !AZK.has(z[1])));
    }
    expect(FELD_AZK_AUS.kategorien).toEqual(NEU.kategorien);
    expect(FELD_AZK_AUS.datev["2026-12"].some((z) => z[0] === VERA.name && z[1] === 1004)).toBe(true);   // der bezahlte Feiertag 25.12. bleibt
  });
});

describe("LN-ABGLEICH · der berechnete Fronleichnam liest die Stammdaten", () => {
  it("2027 : Feiertag mit Standard 01.09.2026 ; nie mit sd.lnAbgleichAb « aus » ; ohne sd der Standard", () => {
    setLnAbgleichStandard(null);
    expect(deutscheFeiertage(2027)).toContain("2027-05-27");
    expect(deutscheFeiertage(2027, { lnAbgleichAb: "aus" })).not.toContain("2027-05-27");
    expect(feiertageFuerJahr([], 2027, { lnAbgleichAb: "aus" })).not.toContain("2027-05-27");
    expect(feiertageFuerJahr([], 2027, {})).toContain("2027-05-27");
  });
});
