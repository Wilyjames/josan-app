// A6 (ABNAHME-2, 24.12.2026) — lohn:krank_tag_antwort_1224 : la réponse est donnée, l'Einsatzleitung ouvre le Wochenplan :
// la Schicht reste confirmée et payée, aucun Planungs-Fall. Données inventées.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const kaputt = vi.hoisted(() => ({ key: null }));
vi.mock("../../../lib/storage.js", async (o) => { const m = await o(); return { ...m, sGet: (k, ...r) => (k === kaputt.key ? Promise.reject(new Error("nicht gelesen")) : m.sGet(k, ...r)) }; });
import * as speicher from "../../../lib/storage.js";
import { emptyBlock, setDurchfuehrung, weekEinsaetze } from "../../../lib/woche.js";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { KRANK_TAG_SCHALTER } from "../../../lib/krankTagAntwort1224.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { DROLE_ORDER } from "../../../lib/roles.js";
import { bestaetigungRepository, rueckRepository } from "../repository.js";
import { sKey, schnappschuss } from "../logic.js";
import { arbeitsliste } from "../../durchfuehrung/logic.js";
import { antwortBestaetigt, mitAntwortBestaetigen } from "../../durchfuehrung/krankBestaetigt1224.js";
import { krankTagFolge, krankTagFrage } from "../../durchfuehrung/components/KrankAmTag.jsx";
const { MEM, setDemo, sGet } = speicher;
const NAME = "Person Eins (erfunden)", ID = "ma-eins", TAG = "02.11-08.11.26", JETZT = new Date("2026-11-20T09:00:00.000Z"), TAGE = [0, 1, 2];
const week = (() => { const b = emptyBlock(); b.titles[0] = "Bst Fiktiv"; const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (const d of TAGE) { b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00" }; p.perDay[d] = { funktion: "100 SI", gemeldet: NAME, maId: ID, abgerechnet: "", auto: "" }; }
  b.pers.push(p); return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] }; })();
const meine = () => weekEinsaetze(week).filter((e) => e.name === NAME), key = (d) => `b0:t${d}:p0`;
const abgleich = () => rueckRepository.abwesenheitAbgleichen({ week, istAbwesend: () => "Krankmeldung", maId: () => ID, jetzt: JETZT });
const stand = async () => { const l = Object.values(await sGet("state:conf2", {}))[0].schichten; return TAGE.map((d) => l[key(d)].st); };
const antworte = async (d, mehr) => { await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: ID, schichtKey: key(d), status: "durchgefuehrt", akteur: "Übung", schichtDatum: `2026-11-0${2 + d}`, ...mehr }); setDurchfuehrung(await sGet("state:durchfuehrung", {})); };
const dreiAntworten = async () => { await antworte(0, { tagAntwort: "gearbeitet" }); await antworte(1, { tagAntwort: "frueher_weg" }); await antworte(2, {}); };
beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setDurchfuehrung({}); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, true);
  for (const e of meine()) await bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: ID, schichtKey: sKey(e), status: "bestaetigt", grund: null, snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: meine().map((x) => ({ schichtKey: sKey(x), snap: schnappschuss(x, week.monday) })) });
  await bestaetigungRepository.list(TAG); });
afterEach(() => { kaputt.key = null; vi.restoreAllMocks(); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, null); setDurchfuehrung({}); setDemo(false); });

describe("ouvrir le Wochenplan après la réponse", () => {
  it("« Hat gearbeitet » et « Ist krank gegangen » restent confirmées, sans Fall ; la Schicht sans réponse remonte comme avant", async () => {
    await dreiAntworten(); const r = await abgleich(); expect(await stand()).toEqual(["bestaetigt", "bestaetigt", "pendeln"]);
    expect(r.faelle.map((f) => f.schichtKey)).toEqual([key(2)]); expect((await abgleich()).faelle).toEqual([]); });
  it("la mémoire de l'app ne connaît pas encore la réponse : elle est relue, la Schicht reste", async () => { await dreiAntworten(); setDurchfuehrung({}); await abgleich(); expect(await stand()).toEqual(["bestaetigt", "bestaetigt", "pendeln"]); });
  it("les réponses ne se lisent pas : rien n'est touché", async () => { await dreiAntworten(); kaputt.key = "state:durchfuehrung"; expect((await abgleich()).faelle).toEqual([]); expect(await stand()).toEqual(["bestaetigt", "bestaetigt", "bestaetigt"]); });
  it("la réponse est retirée (« nicht durchgeführt ») : la Schicht n'est plus protégée, elle ne compte plus dans la paie", async () => { await antworte(0, { tagAntwort: "gearbeitet" }); await antworte(0, { status: "nicht_durchgefuehrt", grundId: "krank" });
    expect(meine().find((e) => e.tag === 0).wirk.lohn).toBe(false); });
  it("le Wochenplan d'abord, la réponse ensuite : la ligne dit que la Schicht est payée dès qu'elle est confirmée", async () => {
    const folge = async () => { const state = await sGet("state:durchfuehrung", {}), l = arbeitsliste(week, state, JETZT, meine()), z = l.find((x) => x.schichtKey === key(0)); return krankTagFolge(krankTagFrage(z, { state, week, antrag: { typ: "krank" }, ist: {}, liste: l })); };
    await abgleich(); await bestaetigungRepository.list(TAG); await antworte(0, { tagAntwort: "gearbeitet" }); expect(await folge()).toContain("Wird bezahlt, sobald die Einsatzleitung die Schicht bestätigt");
    const e = meine().find((x) => sKey(x) === key(0)); await bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: ID, schichtKey: key(0), status: "bestaetigt", grund: null, snap: schnappschuss(e, week.monday), quelle: "app" });
    await bestaetigungRepository.list(TAG); expect(await folge()).toContain("Bezahlt wird die Schicht"); });
  it("clé éteinte : comme hier, les trois basculent", async () => { await dreiAntworten(); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); await abgleich(); expect(await stand()).toEqual(["pendeln", "pendeln", "pendeln"]); });
});

describe("la réponse confirme aussi la Schicht (ABNAHME-2)", () => {
  const vorher = async () => { await abgleich(); await bestaetigungRepository.list(TAG); }, zeile = (d) => meine().find((x) => sKey(x) === key(d));
  const sag = async (d, tagAntwort, mehr = {}) => { const z = zeile(d); await antworte(d, { tagAntwort }); const r = await mitAntwortBestaetigen({ week, z, tagAntwort, st: "pendeln", drole: "einsatzleiter", akteur: "Eva Leitung", ...mehr }); await bestaetigungRepository.list(TAG); return r; };
  const eintrag = async (d) => Object.values(await sGet("state:conf2", {}))[0].schichten[key(d)];
  it("l'Einsatzleitung répond : la Schicht est confirmée à son nom, payée, et le reste au Wochenplan suivant", async () => { await vorher(); expect(zeile(0).unbestaetigt).toBe(true);
    expect(await sag(0, "gearbeitet")).toBe(true); expect(await sag(1, "frueher_weg")).toBe(true); expect(zeile(0).unbestaetigt).toBeFalsy(); expect(zeile(0).wirk.lohn).toBe(true);
    expect(await eintrag(0)).toMatchObject({ st: "bestaetigt", stellvertretend: true, erfasst_von: "Eva Leitung", quelle: "manuell", grund: "Krankmeldung am selben Tag: hat gearbeitet" }); await abgleich(); expect(await stand()).toEqual(["bestaetigt", "bestaetigt", "pendeln"]); });
  it("sans le droit de confirmer : rien, la phrase reste ; avec le droit réglé dans Stammdaten : confirmée", async () => { await vorher(); const ohne = DROLE_ORDER.find((d) => !rechteDienst.darf("bestaetigung", d, null)); expect(ohne).toBeTruthy();
    expect(await sag(0, "gearbeitet", { drole: ohne })).toBe(false); expect((await stand())[0]).toBe("pendeln"); expect(await sag(0, "gearbeitet", { drole: ohne, schreibRechte: { bestaetigung: [ohne] } })).toBe(true); });
  it("rien à confirmer : déjà confirmée, refusée par la personne, réponse retirée, clé éteinte", async () => { expect(await sag(0, "gearbeitet")).toBe(false); await vorher(); expect(await sag(1, "gearbeitet", { st: "abgelehnt" })).toBe(false); expect(await sag(1, "")).toBe(false);
    lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); expect(antwortBestaetigt(zeile(1), { st: "pendeln", drole: "einsatzleiter" })).toBe(false); });
  it("mois clos : la commande refuse, comme dans Bestätigungen", async () => { await vorher(); await speicher.sSet("state:monatsabschluss", { "2026-11": { status: "geschlossen" } }); const z = zeile(2); await expect(mitAntwortBestaetigen({ week, z, tagAntwort: "gearbeitet", st: "pendeln", drole: "einsatzleiter", akteur: "Eva Leitung" })).rejects.toThrow(/abgeschlossen/); expect((await stand())[2]).toBe("pendeln"); });
});
