// Z4 · 24.12.2026 — lohn:abwesend_sofort_1224 (trouvé par JUMEAU-1) : un jour Krank ne se paie plus comme travail avant l'ouverture du Wochenplan.
// Inventé, montants à la main : 08:00-16:30 = 8 h nettes, 15 €/h ; trois Schichten = 360 €, deux = 240 €.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as speicher from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { emptyBlock, setBestaetigungsTor, setDurchfuehrung, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normSd } from "../../../lib/lohn.js";
import { bestaetigungRepository, rueckRepository } from "../../bestaetigung/repository.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { sKey, schnappschuss } from "../../bestaetigung/logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import { berechneLohnMonat, statusMapAlle } from "../logic.js";
import { statusMapMitIst } from "../istGilt.js";
import { ABWESEND_SOFORT_SCHALTER, monateDerAbwesenheiten, statusMapOhneAbwesende, stundenOhneAbwesende } from "../abwesendSofort1224.js";

const { MEM, setDemo, sGet } = speicher;
const NAME = "Person Eins (erfunden)", ID = "ma-eins", TAG = "02.11-08.11.26", JETZT = new Date("2026-11-20T09:00:00.000Z"), TAGE = [0, 1, 2];
const sd = normSd({ mitarbeiter: [{ id: ID, name: NAME, vertrag: "vollzeit_168", eintritt: "2024-01-01" }], loehne: { [ID]: { std: 15 } } });
const week = (() => { const b = emptyBlock(); b.titles[0] = "Bst Fiktiv"; const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (const d of TAGE) { b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:30" }; p.perDay[d] = { funktion: "100 SI", gemeldet: NAME, maId: ID, abgerechnet: "", auto: "" }; }
  b.pers.push(p); return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] }; })();
const data = { weeks: [week], stammdaten: sd }, id = (d) => weekEinsaetze(week).find((e) => e.tag === d).id;
const krank = (mehr = {}) => ({ id: "a1", typ: "krank", status: "genehmigt", maId: ID, name: NAME, von: "2026-11-04", bis: "2026-11-04", ...mehr });
const karte = async (q = {}) => { const [conf, conf2, durchfuehrung] = await Promise.all([sGet("state:conf", {}), sGet("state:conf2", {}), sGet("state:durchfuehrung", {})]);
  return statusMapMitIst(statusMapOhneAbwesende(statusMapAlle(data, conf, conf2), data, { antraege: [krank()], freigaben: null, abschluesse: {}, durchfuehrung, ...q }), q.ist || {}); };
const st = async (q) => { const m = await karte(q); return TAGE.map((d) => m.get(id(d)).st); };
const B = "bestaetigt", P = "pendeln";

beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setDurchfuehrung({}); lohnEntscheidSetzen(ABWESEND_SOFORT_SCHALTER, true);
  for (const e of weekEinsaetze(week)) await bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: ID, schichtKey: sKey(e), status: B, grund: null, snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: weekEinsaetze(week).map((x) => ({ schichtKey: sKey(x), snap: schnappschuss(x, week.monday) })), akteur: NAME, jetzt: new Date("2026-11-01T09:00:00Z") });
});
afterEach(() => { vi.useRealTimers(); lohnEntscheidSetzen(ABWESEND_SOFORT_SCHALTER, null); lohnEntscheidSetzen("lohn:ist_gilt_bestaetigt_1117", null); schalterLeserSetzen(null); setDurchfuehrung({}); setBestaetigungsTor(null); setDemo(false); });

describe("la paie avant l'ouverture du Wochenplan", () => {
  it("le soir du jour Krank, les deux jours d'avant pointés : 240 €, pas 360 €", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-04T19:00:00Z") }); const ist = Object.fromEntries([0, 1].map((d) => [id(d), { von: "08:00", bis: "16:30", st: "ok" }]));
    expect(await st()).toEqual([B, B, P]);
    const grund = async (an) => { lohnEntscheidSetzen(ABWESEND_SOFORT_SCHALTER, an); const statusMap = await karte({ ist }), einsaetze = weekEinsaetze(week, sd).map((x) => ({ ...x, date: dayDate(week.monday, x.tag) })); return berechneLohnMonat({ einsaetze, ist, sd, konfig: { nurBestaetigt: true }, statusMap, monat: "2026-11" }).rows[0].grund; };
    expect(await grund(true)).toBe(240); expect(await grund(false)).toBe(360);
  });
  it("le même résultat qu'après l'ouverture", async () => { const vorher = await st(); await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend: (n, i, t) => (t === "2026-11-04" ? "Krankmeldung" : null), maId: () => ID, jetzt: JETZT });
    expect((await sGet("state:conf2", {}))).not.toEqual({}); expect(await st()).toEqual(vorher); expect(await st({ antraege: [] })).toEqual(vorher); });
  it("rien n'est écrit", async () => { const a = JSON.stringify(await sGet("state:conf2", {})); await karte(); expect(JSON.stringify(await sGet("state:conf2", {}))).toBe(a); });
});

describe("ce qui reste payé", () => {
  it("demande pas accordée, retirée, ou d'une autre personne", async () => { for (const a of [krank({ status: "beantragt" }), krank({ status: "abgelehnt" }), krank({ deletedAt: "2026-11-05" }), krank({ maId: "ma-zwei" })]) expect(await st({ antraege: [a] })).toEqual([B, B, B]); });
  it("Urlaub : seulement une fois libéré par l'Einsatzleitung", async () => { const u = [krank({ typ: "urlaub" })]; expect(await st({ antraege: u, freigaben: [{ antragId: "a1", status: "offen" }] })).toEqual([B, B, B]);
    expect(await st({ antraege: u, freigaben: { x: { antragId: "a1", status: "freigegeben" } } })).toEqual([B, B, P]); });
  it("un mois clos ; les clôtures pas lues", async () => { expect(await st({ abschluesse: { "2026-11": { status: "geschlossen" } } })).toEqual([B, B, B]); expect(await st({ abschluesse: { "2026-11": { status: "offen" } } })).toEqual([B, B, P]); expect(await st({ abschluesse: null })).toEqual([B, B, B]); });
  it("le travail est prouvé : « durchgeführt » ou Istzeit freigegeben, avant et après l'ouverture", async () => {
    expect(await st({ ist: { [id(2)]: { von: "08:00", bis: "16:30", st: "ok" } } })).toEqual([B, B, B]); expect(await st({ ist: { [id(2)]: { von: "08:00", bis: "16:30", st: "offen" } } })).toEqual([B, B, P]);
    await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: ID, schichtKey: "b0:t2:p0", status: "durchgefuehrt", akteur: "Übung", schichtDatum: "2026-11-04" }); expect(await st()).toEqual([B, B, B]);
    const r = await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend: (n, i, t) => (t === "2026-11-04" ? "Krankmeldung" : null), maId: () => ID, jetzt: JETZT }); expect(r.faelle).toEqual([]); expect(await st()).toEqual([B, B, B]); });
  it("clé éteinte : la même carte, sans copie", async () => { lohnEntscheidSetzen(ABWESEND_SOFORT_SCHALTER, false); const m = new Map([[id(2), { st: B }]]); expect(statusMapOhneAbwesende(m, data, { antraege: [krank()], abschluesse: {} })).toBe(m); });
});

describe("« Stunden » du Mitarbeiter", () => {
  const alle = () => weekEinsaetze(week).map((e) => ({ ...e, weekTag: TAG, monday: week.monday, date: dayDate(week.monday, e.tag) })), tage = (o) => stundenOhneAbwesende(alle(), { antraege: [krank()], zu: { "2026-11": false }, geleistet: () => true, ...o }).map((e) => e.tag);
  it("le jour Krank passé sort des heures ; à venir, il reste « geplant »", () => { expect(tage()).toEqual([0, 1]); expect(tage({ geleistet: (e) => e.tag < 2 })).toEqual([0, 1, 2]); });
  it("mois clos, clôture inconnue, Istzeit freigegeben : rien ne change", () => { expect(tage({ zu: { "2026-11": true } })).toEqual([0, 1, 2]); expect(tage({ zu: {} })).toEqual([0, 1, 2]); expect(tage({ istFuer: () => ({ von: "08:00", bis: "16:30", st: "ok" }) })).toEqual([0, 1, 2]); });
  it("les mois à demander : ceux des absences, jusqu'à aujourd'hui", () => { expect(monateDerAbwesenheiten([krank({ von: "2026-10-30", bis: "2027-02-02" })], "2026-12-24")).toEqual(["2026-10", "2026-11", "2026-12"]); expect(monateDerAbwesenheiten([krank({ von: "1900-01-01", bis: "9999-12-31" })], "2026-12-24")).toHaveLength(25); expect(monateDerAbwesenheiten(null, "")).toEqual([]); });
});
