// ============================================================
//  05.11.2026 · LN-ABGLEICH — STANDARD : KEIN MONAT « NACH DER ALTEN REGEL AUSGEZAHLT ».
//
//  Inhaber (Wort für Wort) : « rien n'a encore été versé... de l'application ». September und Oktober 2026
//  wurden außerhalb der App nach den Lohnnachweisen (= neue Regeln) bezahlt. Ohne `sd.bereitsAusgezahltAlt`
//  rechnen Sep., Okt. und Nov. rein neu : kein Ausgleich (1012/1013), und der im Oktober einbehaltene
//  AZK-Aufbau wird im November GENAU EINMAL ausgezahlt (1008, ohne Gegenzeile 1012).
//
//  MONDE INVENTÉ : « LN-Bert » (Minijob 36 h, 15 €, Tagschichten Aug.–Nov.).
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { azkAuszahlungJeMa, azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { bereitsAusgezahltAltMonate } from "../../../lib/lnAbgleich.js";
import { lohnAusgleichBauer, kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { lnAbgleichVergleich } from "../lnAbgleichVergleich.js";
import { AZK_AUFBAU_VORMONAT_LOHNART, AUSGLEICH_AZK_LOHNART, AUSGLEICH_VORMONAT_LOHNART } from "../../../lib/lohnarten.js";

const BERT = { id: "ln-bert", name: "LN-Bert", vertrag: "geringfuegig_36" };
const ROH = { mitarbeiter: [BERT], loehne: { [BERT.id]: { std: 15 } } };
normSd(ROH);
const schicht = (iso) => {
  const d = new Date(iso + "T00:00:00.000Z"); const tag = (d.getUTCDay() + 6) % 7;
  const mo = new Date(d); mo.setUTCDate(d.getUTCDate() - tag);
  return { id: `b-${iso}`, name: BERT.name, maId: BERT.id, monday: mo.toISOString(), tag, date: d, funktion: "100 SI", von: "08:00", bis: "16:30",
    net: netMinutes("08:00", "16:30", d), uhrzeit: "08:00-16:30", baustelle: "LN Musterbahnhof", anr: "A-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
};
const woche = (montag) => Array.from({ length: 5 }, (_, i) => { const d = new Date(montag + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + i); return schicht(d.toISOString().slice(0, 10)); });
const EINS = [...woche("2026-08-03"), ...woche("2026-09-07"), ...woche("2026-10-05"), ...woche("2026-10-12"), ...woche("2026-11-02")];
const KONFIG = { nurBestaetigt: false };

describe("LN-ABGLEICH · Standard = kein Ausgleich, Sep./Okt./Nov. = rein neu", () => {
  const sd = normSd(ROH);
  const kategorienJeMaFuer = kategorienJeMaBauer({ sd, einsaetze: EINS });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze: EINS, kategorienJeMaFuer, ist: {} });
  const arg = { einsaetze: EINS, sd, konfig: KONFIG, ist: {}, statusMap: null, kategorienJeMaFuer, azkAuszahlungFuer };
  const fuer = lohnAusgleichBauer({ abschluesse: {}, altQuellen: {}, ...arg });
  const pur = (m) => berechneLohnMonat({ einsaetze: EINS, sd, konfig: KONFIG, monat: m, azkAuszahlungJeMa: azkAuszahlungJeMa({ monat: m, sd, einsaetze: EINS, merk: {}, azkKorrekturen: [], personal: [BERT] }) });
  it("keine Liste : bereitsAusgezahltAltMonate = [] ; der Schirm findet keinen Ausgleich", () => {
    expect(bereitsAusgezahltAltMonate(sd)).toEqual([]);
    expect(fuer.bezahltAlt).toEqual([]);
    for (const m of ["2026-09", "2026-10", "2026-11", "2026-12"]) { expect(fuer(m), m).toBeNull(); expect(fuer.eigen(m), m).toBeNull(); }
  });
  it("Sep./Okt./Nov. : das Brutto des Schirms = die reine neue Rechnung, auf den Cent, ohne Ausgleich", () => {
    for (const m of ["2026-09", "2026-10", "2026-11"]) {
      const r = berechneLohnMonat(lohnMonatArgumente({ ...arg, monat: m, ausgleichFuer: fuer }));
      const A = r.rows.find((x) => x.name === BERT.name), P = pur(m).rows.find((x) => x.name === BERT.name);
      expect(A.brutto, m).toBe(P.brutto); expect(+A.ausgleich || 0, m).toBe(0); expect(+A.ausgleichOffen || 0, m).toBe(0);
    }
  });
  it("der Oktober-Aufbau wird im November genau einmal ausgezahlt : 1008 ja, 1012/1013 nein", () => {
    const nov = berechneLohnMonat(lohnMonatArgumente({ ...arg, monat: "2026-11", ausgleichFuer: fuer }));
    const d = datevZeilen(nov, sd).filter((x) => x.name === BERT.name);
    const z1008 = d.filter((x) => x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART);
    expect(z1008.length).toBe(1); expect(z1008[0]).toMatchObject({ stunden: 44, betrag: 660 });
    expect(d.filter((x) => x.lohnart === AUSGLEICH_AZK_LOHNART || x.lohnart === AUSGLEICH_VORMONAT_LOHNART)).toEqual([]);
  });
  it("die Vergleichstafel ohne --bezahlt-alt folgt dem Standard : keine Spalte « bereits ausgezahlt », kein Ausgleich", () => {
    const keys = { "plan:index": [], "app:stammdaten": ROH, "state:lohnkonfig": KONFIG };
    const e = lnAbgleichVergleich({ keys, monate: ["2026-09", "2026-10", "2026-11"] });
    expect(e.bezahltAlt).toEqual([]);
    for (const m of ["2026-09", "2026-10", "2026-11"]) { expect(e.summe[m].bereitsAusgezahlt, m).toBeNull(); expect(e.summe[m].ausgleichAusVormonat, m).toBe(0); }
  });
});
