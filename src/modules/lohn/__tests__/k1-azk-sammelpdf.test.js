// ============================================================
//  30.10.2026 · K1-AZK, fix/azk-sammelpdf — DAS SAMMEL-PDF RECHNET MIT DEN
//  AZK-EINSTELLUNGEN WIE DAS EINZEL-PDF.
//  `NachweisTab` lädt `state:azkeinstellungen` in seine `quellen` und reicht
//  sie dem Einzel-Nachweis durch ; das Sammel-PDF (15-M4, monatsende.js#
//  nachweisBaustelleFuer) bekam dieselben `quellen`, ließ die Einstellungen
//  aber liegen : dasselbe Blatt hatte im Sammel-PDF das Vertrags-Soll, im
//  Einzel-PDF das eingestellte Soll (R1 : nichts geht verloren).
//   ① ohne Einstellung : das Sammel-PDF bleibt, wie es war ;
//   ② Soll aus der MA-Einstellung, gleich dem Einzel-Nachweis ; ein anderer
//     MA bleibt unberührt ;
//   ③ der Startsaldo ist der Vormonat seines Monats, wie im Einzel-Nachweis ;
//   ④ Rangfolge (FEHLER 6) : ein Standard-Soll übersteuert keinen Vertrag.
//  Auf dem Merge allein (029abb523) rot (② ③), mit der Durchreichung grün.
//  DATEN ERFUNDEN : « Test Eins », « Test Zwei ».
// ============================================================
import { describe, it, expect } from "vitest";
import { statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto } from "../nachweis.js";
import { FREIGEGEBEN, freigabeSchluessel } from "../repository.js";
import { sammelNachweise } from "../monatsende.js";
import { ZIEL_STANDARD, azkEinstellungenFuer } from "../azkEinstellungenRegel.js";

const schicht = (name, tag) => ({ id: `s-${name}-${tag}`, name, date: new Date(2026, 9, tag),
  monday: new Date(2026, 9, tag - 1), tag: 1, funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
  uhrzeit: "07:00-15:00", baustelle: "B", status: "", wirk: statusWirkung(""), durchgefuehrt: true, konstatOffen: false });
const SD = { mitarbeiter: [{ id: "u1", name: "Test Eins", vertrag: "vollzeit_168" }, { id: "u2", name: "Test Zwei", vertrag: "vollzeit_168" }],
  loehne: { u1: { std: 15 }, u2: { std: 16 } } };
const EIN = [schicht("Test Eins", 13), schicht("Test Eins", 14), schicht("Test Zwei", 14)];
const MONAT = "2026-10";
const FREI = { [freigabeSchluessel(MONAT, "u1")]: { status: FREIGEGEBEN }, [freigabeSchluessel(MONAT, "u2")]: { status: FREIGEGEBEN } };
const zeile = (ziel, ab, werte) => ({ id: `t-${ziel}-${ab}`, ziel, ab, werte, akteur: "Lora Lohn", ts: `${ab}-02T00:00:00Z`, zurueckgenommen: null });
const sammel = (azkEinstellungen) => Object.fromEntries(sammelNachweise({ sd: SD, monat: MONAT, einsaetze: EIN, freigaben: FREI,
  quellen: azkEinstellungen === undefined ? {} : { azkEinstellungen } }).map((x) => [x.ma.id, x.n]));
/** Das Einzel-Rezept (NachweisTab, Baustelle) : dieselben Einstellungen, gefiltert wie dort. */
const einzeln = (maId, name, alle) => {
  const azkEinstellungen = azkEinstellungenFuer(alle, { maId, bereich: "baustelle" });
  const azkVormonat = azkVormonatAuto({ monat: MONAT, name, sd: SD, einsaetze: EIN, maId, bereich: "baustelle", azkEinstellungen }) || 0;
  return nachweisMonat({ monat: MONAT, name, sd: SD, einsaetze: EIN, kategorien: [], azkVormonat, azkKorrekturen: [], azkEinstellungen });
};

describe("K1-AZK · das Sammel-PDF liest die AZK-Einstellungen", () => {
  it("① ohne Einstellung : wie bisher", () => {
    const ohne = sammel(undefined);
    expect(ohne.u1.azk.soll).toBe(168);
    expect(sammel([])).toEqual(ohne);
  });

  it("② Soll aus der MA-Einstellung, gleich dem Einzel-Nachweis ; der andere MA unberührt", () => {
    const L = [zeile("u1", MONAT, { wochenstunden: 20 })];
    const s = sammel(L);
    expect(s.u1.azk).toMatchObject({ soll: 86.67, ist: 15, sollQuelle: "azk-einstellung" });
    expect(s.u1.azk).toEqual(einzeln("u1", "Test Eins", L).azk);
    expect(s.u2.azk.soll).toBe(168);
    expect(s.u2).toEqual(sammel([]).u2);
  });

  it("③ Startsaldo = Vormonat seines Monats, wie im Einzel-Nachweis", () => {
    const L = [zeile("u1", MONAT, { startSaldo: 50 })];
    const s = sammel(L);
    expect(s.u1.azk.vormonat).toBe(50);
    expect(s.u1.azk).toEqual(einzeln("u1", "Test Eins", L).azk);
  });

  it("④ Rangfolge MA > Vertrag > Standard : ein Standard-Soll übersteuert den Vertrag nicht", () => {
    const L = [zeile(ZIEL_STANDARD, MONAT, { wochenstunden: 40 })];
    expect(sammel(L).u1.azk.soll).toBe(168);
    expect(sammel(L)).toEqual(sammel([]));
  });
});
