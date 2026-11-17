// C3 (17.11.2026) · Stundenzettel : la colonne Pause d'une journée décomptée par le Lohn-Manager n'est ni négative ni
// géante — c'est la pause du plan, au plus la plage moins le net. Les heures payées restent celles du décompte.
// Clé lohn:nachweis_pause_abrechnung_1117 — AUS = la colonne d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER, pauseMinBeiAbrechnung } from "../../modules/lohn/nachweisPauseAbrechnung.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "16.11-22.11.26", NAME = "Testperson Alpha";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-C3";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0001", status: "Erfolgreich" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? NAME : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
}
const sd = { mitarbeiter: [{ id: "m1", name: NAME }], loehne: { m1: { "100 SI": 20 } } };
const w = woche();
const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag), monday: w.monday }));
const zeile = (minuten, ist = {}) => {
  const zusatz = minuten == null ? {} : { "t:2026-11-16|p:testperson alpha": { tag: "2026-11-16", person: { name: NAME }, ort: { weekTag: TAG, bi: 0, d: 0, pi: 0 },
    korrekturen: [{ id: "k", art: "abrechnung", kategorie: "schicht_vor_ort_geaendert", text: "erfunden", minuten, version: 1, ts: "2026-11-17T10:00:00Z" }] } };
  const n = nachweisMonat({ monat: "2026-11", name: NAME, sd, einsaetze, ist, befund: befundKarte({ ist, zusatz }), kategorien: [] });
  const z = n.zeilen.find((x) => x.art === "einsatz");
  return { von: z.von, bis: z.bis, pause: z.pause, std: z.std };
};

afterEach(() => lohnEntscheidSetzen(NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER, null));

describe("C3 · Stundenzettel : Pause d'une journée décomptée", () => {
  it("témoin : sans décompte, 07:00–15:00 · Pause 0,5 h · 7,5 h", () => {
    expect(zeile(null)).toEqual({ von: "07:00", bis: "15:00", pause: 0.5, std: 7.5 });
  });
  it("AN : 570 min décomptées (poste prolongé) → 9,5 h payées, Pause 0 (jamais négative)", () => {
    lohnEntscheidSetzen(NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER, true);
    expect(zeile(570)).toMatchObject({ std: 9.5, pause: 0 });
  });
  it("AN : 240 min décomptées → 4 h payées, Pause 0,5 h (celle du plan, pas « 4 h »)", () => {
    lohnEntscheidSetzen(NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER, true);
    expect(zeile(240)).toMatchObject({ std: 4, pause: 0.5 });
  });
  it("AN : 450 min décomptées (= le plan) et une journée sans décompte ne bougent pas", () => {
    const aus = [zeile(450), zeile(null), zeile(null, { [`${TAG}_0_0_0`]: { von: "07:00", bis: "16:00", st: "ok" } })];
    lohnEntscheidSetzen(NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER, true);
    expect([zeile(450), zeile(null), zeile(null, { [`${TAG}_0_0_0`]: { von: "07:00", bis: "16:00", st: "ok" } })]).toEqual(aus);
  });
  it("AUS (défaut) : comme avant — pause négative à 570 min, « 4 h » à 240 min", () => {
    expect(zeile(570).pause).toBeLessThan(0);
    expect(zeile(240).pause).toBe(4);
    expect(pauseMinBeiAbrechnung(true, -90, 30)).toBe(-90);
  });
});
