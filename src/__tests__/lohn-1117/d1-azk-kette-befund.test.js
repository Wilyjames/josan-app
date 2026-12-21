// D1 (17.11.2026) · la chaîne AZK (azkVormonatAuto, azkJournalFuer, AZK-Geld du mois suivant) rejoue
// les mois d'avant AVEC le décompte du Lohn-Manager (befund), comme le Nachweis du mois lui-même.
// Clé lohn:azk_kette_befund_1117 — AUS = la chaîne d'avant, au centime. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { statusWirkung } from "../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer } from "../../modules/lohn/nachweis.js";
import { azkAuszahlungJeMa } from "../../modules/lohn/azkAuszahlungMonat.js";
import { namensSchluessel } from "../../lib/format.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1117 } from "../../lib/lohnSchalter1117.js";

const KEY = LOHN_SCHALTER_1117.azkKetteBefund;
const NAME = "P-BANK-AZK";
const SD = { mitarbeiter: [{ id: "a1", name: NAME, vertrag: "vollzeit_168" }], loehne: { a1: { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } };
const montag = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const schichten = (jahr, m0, pre) => { const out = [];
  for (let t = 1; t <= 31; t++) { const d = new Date(jahr, m0, t); if (d.getMonth() !== m0 || d.getDay() === 0 || d.getDay() === 6) continue;
    out.push({ id: `${pre}${t}`, sid: `SID-${pre}-${t}`, weekTag: "KW", block: 0, pi: 0, name: NAME, date: d, monday: montag(d), tag: (d.getDay() + 6) % 7,
      funktion: "100 SI", von: "07:00", bis: "15:30", net: 480, uhrzeit: "07:00-15:30", baustelle: "B-BANK", status: "", wirk: statusWirkung("") }); }
  return out; };
const SEP = schichten(2026, 8, "s");   // 22 jours × 8 h = 176 h, Soll 168 → Aufbau 8 h
const OKT = schichten(2026, 9, "o");
// le Lohn-Manager décompte la Schicht du 08.09 à 10 h (600 min) au lieu de 8 h → Ist 178 h, Aufbau 10 h
const ZID = zeitbefundId({ sid: "SID-s-8", person: { name: NAME } });
const ZUSATZ = { [ZID]: { korrekturen: [{ id: "k1", art: "abrechnung", minuten: 600, kategorie: "schicht_vor_ort_geaendert", text: "länger", akteur: "Lohnbüro", ts: "2026-09-30T10:00:00Z" }] } };
const IST = {};
const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
const kette = () => azkVormonatAuto({ monat: "2026-10", name: NAME, sd: SD, einsaetze: SEP, ist: IST, befund, maId: "a1", bereich: "baustelle" });
const aufbauJournal = () => azkJournalFuer({ name: NAME, sd: SD, einsaetze: SEP, ist: IST, befund, maId: "a1", bisMonat: "2026-09", bereich: "baustelle" })
  .filter((x) => x.art === "aufbau" && x.monat === "2026-09").reduce((s, x) => s + x.stunden, 0);
const geld = (monat) => azkAuszahlungJeMa({ monat, sd: SD, einsaetze: [...SEP, ...OKT], ist: IST, befund }).get(namensSchluessel(NAME));

afterEach(() => lohnEntscheidSetzen(KEY, null));

describe("D1 · chaîne AZK et décompte du Lohn-Manager", () => {
  it("témoin : le Nachweis de septembre compte le décompte (178 h, AZK NEU 10)", () => {
    const sep = nachweisMonat({ monat: "2026-09", name: NAME, sd: SD, einsaetze: SEP, ist: IST, befund });
    expect([sep.azk.ist, sep.azk.neu]).toEqual([178, 10]);
  });
  it("AN : le AZK Vormonat d'octobre = le AZK NEU de septembre", () => {
    lohnEntscheidSetzen(KEY, true);
    expect(kette()).toBe(10);
  });
  it("AN : le journal AZK porte l'Aufbau du Nachweis de septembre", () => {
    lohnEntscheidSetzen(KEY, true);
    expect(aufbauJournal()).toBe(10);
  });
  it("AN : les heures retenues en septembre sont toutes versées en octobre (10 h × 20 € = 200 €)", () => {
    lohnEntscheidSetzen(KEY, true);
    const sep = geld("2026-09"), okt = geld("2026-10");
    expect([sep.aufbauStunden, sep.aufbauEuro]).toEqual([10, 200]);
    expect([okt.vormonatStunden, okt.vormonatEuro]).toEqual([10, 200]);
  });
  it("AUS (défaut) : la chaîne d'avant, inchangée — 8 h, 160 €", () => {
    lohnEntscheidSetzen(KEY, false);
    expect(kette()).toBe(8);
    expect(aufbauJournal()).toBe(8);
    const okt = geld("2026-10");
    expect([okt.vormonatStunden, okt.vormonatEuro]).toEqual([8, 160]);
  });
  it("AN sans aucun décompte : rien ne change (8 h)", () => {
    lohnEntscheidSetzen(KEY, true);
    const leer = befundKarte({ ist: IST, zusatz: {} });
    expect(azkVormonatAuto({ monat: "2026-10", name: NAME, sd: SD, einsaetze: SEP, ist: IST, befund: leer, maId: "a1", bereich: "baustelle" })).toBe(8);
  });
});
