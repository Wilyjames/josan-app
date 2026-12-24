// A6 (24.12.2026) — lohn:krank_tag_antwort_1224 : krank et Schicht le même jour, une réponse, un seul salaire. Monde inventé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { sGet, sSet } from "../../../lib/storage.js";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { KRANK_TAG_SCHALTER } from "../../../lib/krankTagAntwort1224.js";
import { emptyBlock, setDurchfuehrung, weekEinsaetze } from "../../../lib/woche.js";
import { eKey, zeitbefundAus } from "../../zeitbefund/adapter.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { arbeitsliste } from "../logic.js";
import { kategorienAusDaten } from "../../lohn/nachweis.js";
import { lohnEinsaetzeAus } from "../../lohn/lohnMonatQuelle.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { durchfuehrungRepository } from "../repository.js";
import KrankAmTag, { krankTagFolge, krankTagFrage } from "../components/KrankAmTag.jsx";

const TAG = "16.11-22.11.26", D = 1, NAME = "Nora Erfunden", KEY = `b0:t${D}:p0`, id = eKey(TAG, 0, D, 0);
const woche = (status = "") => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: "08:00-16:00", status, sid: "s-kt" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? "100 SI" : "", gemeldet: d === D ? NAME : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b] }; };
const krank = { id: "k1", typ: "krank", status: "genehmigt", name: NAME, maId: "m0", von: "2026-11-16", bis: "2026-11-18" };
const krankTage = ({ ist = {}, status = "", nichtBezahlt = false } = {}) => kategorienAusDaten({ monat: "2026-11", ma: { id: "m0", name: NAME }, antraege: [krank], ist, heute: "2026-12-01",
  einsaetze: lohnEinsaetzeAus({ weeks: [woche(status)] }).map((e) => (nichtBezahlt ? { ...e, lohnZaehltNicht: true } : e)) }).filter((k) => k.kuerzel === "Krank").map((k) => k.datum);
const ALLE = ["2026-11-16", "2026-11-17", "2026-11-18"], OHNE = ["2026-11-16", "2026-11-18"];
const antworte = async (mehr) => { const r = await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: "m0", schichtKey: KEY, status: "durchgefuehrt", akteur: "Übung", schichtDatum: "2026-11-17", ...mehr }); setDurchfuehrung(await sGet("state:durchfuehrung", {})); return r; };
let gesendet, zurueck;
beforeEach(async () => { _readFromFuerBank({ "zeitbefund:abrechnung_ohne_sid": "an" }); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, true); await sSet("state:durchfuehrung", {}); setDurchfuehrung({}); gesendet = []; zurueck = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); }); vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (x) => { zurueck.push(x); }); });
afterEach(() => { _readFromFuerBank({}); vi.restoreAllMocks(); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, null); setDurchfuehrung({}); });

describe("la paie", () => {
  it("sans réponse : comme aujourd'hui, Krank reste payé les trois jours", async () => { expect(krankTage()).toEqual(ALLE); await antworte({}); expect(krankTage()).toEqual(ALLE); });
  it("a travaillé : ce jour-là seulement, Krank ne compte plus", async () => { await antworte({ tagAntwort: "gearbeitet" }); expect(krankTage()).toEqual(OHNE); });
  it("clé éteinte : rien ne change, même avec une réponse écrite", async () => { await antworte({ tagAntwort: "gearbeitet" }); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); expect(krankTage()).toEqual(ALLE); });
  it("Schicht pas payée (pas confirmée, storniert) : Krank reste, jamais zéro des deux", async () => { await antworte({ tagAntwort: "gearbeitet" }); expect(krankTage({ nichtBezahlt: true })).toEqual(ALLE); expect(krankTage({ status: "Storniert" })).toEqual(ALLE); });
  it("partie malade : seulement avec une Ist-Zeit freigegeben", async () => { await antworte({ tagAntwort: "frueher_weg" });
    expect(krankTage()).toEqual(ALLE); expect(krankTage({ ist: { [id]: { von: "08:00", bis: "10:30", st: "offen" } } })).toEqual(ALLE); expect(krankTage({ ist: { [id]: { von: "08:00", bis: "10:30", st: "ok" } } })).toEqual(OHNE); });
  it("n'a pas travaillé, ou réponse retirée : Krank compte de nouveau, la cloche part", async () => { await antworte({ tagAntwort: "gearbeitet" }); expect(gesendet.filter((n) => n.typ === "krank_tag_gearbeitet")).toHaveLength(1);
    await antworte({ status: "nicht_durchgefuehrt", grundId: "krank" }); expect(krankTage()).toEqual(ALLE); expect(zurueck.some((x) => x.startsWith("krank-tag:"))).toBe(true); });
});
describe("le constat", () => {
  it("reposer « durchgeführt » ailleurs garde la réponse ; une autre réponse la remplace ; un mot inconnu n'entre pas", async () => {
    await antworte({ tagAntwort: "gearbeitet" }); await antworte({ notiz: "x" }); const l = async () => (await sGet("state:durchfuehrung", {}))[`${TAG}_nora erfunden`]?.schichten[KEY].tagAntwort ?? Object.values(await sGet("state:durchfuehrung", {}))[0].schichten[KEY].tagAntwort;
    expect(await l()).toBe("gearbeitet"); await antworte({ tagAntwort: "frueher_weg" }); expect(await l()).toBe("frueher_weg"); await antworte({ tagAntwort: "irgendwas" }); expect(await l()).toBe("frueher_weg"); });
  it("clé éteinte : la réponse n'est pas écrite, aucune cloche", async () => { lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); const r = await antworte({ tagAntwort: "gearbeitet" }); expect(r.tagAntwort).toBeUndefined(); expect(gesendet.filter((n) => n.typ === "krank_tag_gearbeitet")).toHaveLength(0); });
});
describe("le jour entier (relecture Z4)", () => {
  const zwei = () => { const w = woche(), b = woche().blocks[0]; b.days[D] = { ...b.days[D], uhrzeit: "17:00-22:00", sid: "s-kt2" }; w.blocks.push(b); return w; }, id2 = eKey(TAG, 1, D, 0);
  const kt = ({ ist = {}, week = zwei(), zusatz = {} } = {}) => kategorienAusDaten({ monat: "2026-11", ma: { id: "m0", name: NAME }, antraege: [krank], ist, befund: befundKarte({ ist, zusatz }), heute: "2026-12-01", einsaetze: lohnEinsaetzeAus({ weeks: [week] }) }).filter((k) => k.kuerzel === "Krank").map((k) => k.datum);
  const folge = async (n, { ist = {}, zusatz = {}, week = zwei() } = {}) => { const s = await sGet("state:durchfuehrung", {}), l = arbeitsliste(week, s, new Date(2026, 11, 1), weekEinsaetze(week)); return krankTagFolge(krankTagFrage(l.find((x) => x.block === n), { state: s, week, antrag: krank, ist, zusatz, liste: l })); };
  it("une Schicht « krank gegangen » attend son Ist : le jour reste comme sans réponse, sur les deux lignes", async () => {
    await antworte({ tagAntwort: "gearbeitet" }); await antworte({ tagAntwort: "frueher_weg", schichtKey: `b1:t${D}:p0` });
    expect(kt()).toEqual(ALLE); expect(await folge(0)).toContain("Bei einer anderen Schicht"); expect(await folge(1)).toContain("Es fehlt die freigegebene Ist-Zeit");
    const ist = { [id2]: { von: "17:00", bis: "19:00", st: "ok" } }; expect(kt({ ist })).toEqual(OHNE); expect(await folge(0, { ist })).toContain("Krank zählt an diesem Tag nicht"); expect(await folge(1, { ist })).toContain("geleisteten Stunden"); });
  it("l'autre Schicht pas encore répondue : sa question dit que Krank ne compte déjà plus", async () => { await antworte({ tagAntwort: "gearbeitet" }); const week = zwei(), s = await sGet("state:durchfuehrung", {}), l = arbeitsliste(week, s, new Date(2026, 11, 1), weekEinsaetze(week)), z = l.find((x) => x.block === 1);
    const h = renderToStaticMarkup(<KrankAmTag z={z} frageStand={krankTagFrage(z, { state: s, week, antrag: krank, ist: {}, liste: l })} fragt setze={() => {}} zeileText={() => ""} />); expect(h).toContain("Krank zählt nicht mehr"); expect(h).not.toContain("zählen beide"); });
  it("décompte à 0 minute : Krank reste payé ; à 120 minutes : la Schicht seule, même sans Ist-Zeit", async () => {
    const week = woche(), z0 = zeitbefundAus({ week, anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {}, zusatz: {} })[0], abr = (minuten) => ({ [z0.id]: { sid: z0.sid, tag: z0.tag, person: z0.person, ort: z0.ort, korrekturen: [{ id: "a", art: "abrechnung", minuten, kategorie: "sonstiges", text: "x", akteur: "L", rolle: "lohn", ts: "2026-11-20T08:00:00Z" }] } });
    for (const tagAntwort of ["gearbeitet", "frueher_weg"]) { await antworte({ tagAntwort });
      expect(kt({ week, zusatz: abr(0) })).toEqual(ALLE); expect(await folge(0, { week, zusatz: abr(0) })).toContain("0 Stunden"); expect(kt({ week, zusatz: abr(120) })).toEqual(OHNE); expect(await folge(0, { week, zusatz: abr(120) })).toContain("Krank zählt an diesem Tag nicht"); } });
});
describe("la ligne", () => {
  const z = { name: NAME, schichtKey: KEY, status: "offen", datum: new Date(2026, 10, 17), id, block: 0, tag: D, pi: 0, weekTag: TAG, net: 450 }, w = { tag: TAG };
  const seite = (state, status, ist) => { const f = krankTagFrage({ ...z, status }, { state, week: w, antrag: krank, ist }); return f && renderToStaticMarkup(<KrankAmTag z={z} frageStand={f} fragt={!f.antwort} setze={() => {}} zeileText={() => ""} />); };
  it("demande, puis dit ce qui est payé", async () => {
    expect(seite({}, "offen")).toContain("Hat nicht gearbeitet"); expect(seite({}, "offen")).toContain("zählt im Lohn nur Krank"); expect(seite({}, "durchgefuehrt")).toContain("zählen beide im Lohn"); expect(seite({}, "offen", { [id]: { von: "08:00", bis: "16:00", st: "ok" } })).toContain("zählen beide im Lohn"); await antworte({ tagAntwort: "gearbeitet" }); const s = await sGet("state:durchfuehrung", {}); expect(seite(s, "durchgefuehrt")).toContain("Bezahlt wird die Schicht");
    await antworte({ tagAntwort: "frueher_weg" }); const s2 = await sGet("state:durchfuehrung", {}); expect(seite(s2, "durchgefuehrt", {})).toContain("Es fehlt die freigegebene Ist-Zeit"); expect(seite(s2, "durchgefuehrt", { [id]: { von: "08:00", bis: "10:30", st: "ok" } })).toContain("geleisteten Stunden"); });
  it("rien pour un Urlaub, un constat « nicht durchgeführt » ou la clé éteinte", () => { expect(krankTagFrage(z, { state: {}, week: w, antrag: { ...krank, typ: "urlaub" } })).toBe(null); expect(krankTagFrage({ ...z, status: "nicht_durchgefuehrt" }, { state: {}, week: w, antrag: krank })).toBe(null); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); expect(krankTagFrage(z, { state: {}, week: w, antrag: krank })).toBe(null); });
});
