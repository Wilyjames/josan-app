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
import { einTagEineKategorie, kategorienAusDaten, nachweisMonat } from "../../lohn/nachweis.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { lohnAnomalien, lohnZeilenAus } from "../../lohn/pruefassistent.js";
import { lohnEinsaetzeAus } from "../../lohn/lohnMonatQuelle.js";
import { abwesenheitsTage, stundenkontoGutschrift } from "../../lohn/stundenkontoGutschrift.js";
import { maTagesBoden } from "../../zeitbefund/maTagesBoden.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { durchfuehrungRepository } from "../repository.js";
import { ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { abwesenheitsPruefer } from "../../abwesenheit/deckung.js";
import { readFileSync } from "node:fs";
import KrankAmTag, { krankFolgetag, krankFrageOffen, krankTagFolge, krankTagFrage } from "../components/KrankAmTag.jsx";

const TAG = "16.11-22.11.26", D = 1, NAME = "Nora Erfunden", KEY = `b0:t${D}:p0`, id = eKey(TAG, 0, D, 0);
const woche = (status = "") => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: "08:00-16:00", status, sid: "s-kt" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? "100 SI" : "", gemeldet: d === D ? NAME : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b] }; };
const krank = { id: "k1", typ: "krank", status: "genehmigt", name: NAME, maId: "m0", von: "2026-11-16", bis: "2026-11-18" };
const krankTage = ({ ist = {}, status = "", nichtBezahlt = false } = {}) => kategorienAusDaten({ monat: "2026-11", ma: { id: "m0", name: NAME }, antraege: [krank], ist, heute: "2026-12-01",
  einsaetze: lohnEinsaetzeAus({ weeks: [woche(status)] }).map((e) => (nichtBezahlt ? { ...e, lohnZaehltNicht: true } : e)) }).filter((k) => k.kuerzel === "Krank" && !k.krankRest && k.stunden > 0).map((k) => k.datum);
const ALLE = ["2026-11-16", "2026-11-17", "2026-11-18"], OHNE = ["2026-11-16", "2026-11-18"];
const antworte = async (mehr) => { const r = await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: "m0", schichtKey: KEY, status: "durchgefuehrt", akteur: "Übung", schichtDatum: "2026-11-17", ...mehr }); setDurchfuehrung(await sGet("state:durchfuehrung", {})); return r; };
let gesendet, zurueck;
beforeEach(async () => { _readFromFuerBank({ "zeitbefund:abrechnung_ohne_sid": "an" }); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, true); await sSet("state:durchfuehrung", {}); setDurchfuehrung({}); gesendet = []; zurueck = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); }); vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (x) => { zurueck.push(x); }); });
afterEach(() => { _readFromFuerBank({}); vi.restoreAllMocks(); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, null); setDurchfuehrung({}); });

describe("la paie", () => {
  it("sans réponse : rien de constaté, Krank est payé les trois jours ; Schicht constatée, elle seule est payée ce jour-là, jamais les deux (décision COORD4, 24.12)", async () => { expect(krankTage()).toEqual(ALLE); await antworte({}); expect(krankTage()).toEqual(OHNE); });
  it("a travaillé : ce jour-là seulement, Krank ne compte plus", async () => { await antworte({ tagAntwort: "gearbeitet" }); expect(krankTage()).toEqual(OHNE); });
  it("clé éteinte : rien ne change, même avec une réponse écrite", async () => { await antworte({ tagAntwort: "gearbeitet" }); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); expect(krankTage()).toEqual(ALLE); });
  it("Schicht pas payée (pas confirmée, storniert) : Krank reste, jamais zéro des deux", async () => { await antworte({ tagAntwort: "gearbeitet" }); expect(krankTage({ nichtBezahlt: true })).toEqual(ALLE); expect(krankTage({ status: "Storniert" })).toEqual(ALLE); });
  it("partie malade, avec ou sans Ist-Zeit freigegeben : jamais un jour Krank entier en plus", async () => { await antworte({ tagAntwort: "frueher_weg" });
    expect(krankTage()).toEqual(OHNE); expect(krankTage({ ist: { [id]: { von: "08:00", bis: "10:30", st: "offen" } } })).toEqual(OHNE); expect(krankTage({ ist: { [id]: { von: "08:00", bis: "10:30", st: "ok" } } })).toEqual(OHNE); });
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
  const kt = ({ ist = {}, week = zwei(), zusatz = {} } = {}) => kategorienAusDaten({ monat: "2026-11", ma: { id: "m0", name: NAME }, antraege: [krank], ist, befund: befundKarte({ ist, zusatz }), heute: "2026-12-01", einsaetze: lohnEinsaetzeAus({ weeks: [week] }) }).filter((k) => k.kuerzel === "Krank" && !k.krankRest && k.stunden > 0).map((k) => k.datum);
  const folge = async (n, { ist = {}, zusatz = {}, week = zwei() } = {}) => { const s = await sGet("state:durchfuehrung", {}), l = arbeitsliste(week, s, new Date(2026, 11, 1), weekEinsaetze(week)); return krankTagFolge(krankTagFrage(l.find((x) => x.block === n), { state: s, week, antrag: krank, ist, zusatz, liste: l })); };
  it("une Schicht « krank gegangen » attend son Ist : elle compte entière, Krank non, et c'est dit sur les deux lignes", async () => {
    await antworte({ tagAntwort: "gearbeitet" }); await antworte({ tagAntwort: "frueher_weg", schichtKey: `b1:t${D}:p0` });
    expect(kt()).toEqual(OHNE); expect(await folge(0)).toContain("Bei einer anderen Schicht"); expect(await folge(1)).toContain("Es fehlt die freigegebene Ist-Zeit");
    const ist = { [id2]: { von: "17:00", bis: "19:00", st: "ok" } }; expect(kt({ ist })).toEqual(OHNE); expect(await folge(0, { ist })).toContain("Std. als Krank"); expect(await folge(1, { ist })).toContain("geleisteten Stunden"); });
  it("l'autre Schicht pas encore répondue : sa question dit que Krank ne compte déjà plus", async () => { await antworte({ tagAntwort: "gearbeitet" }); const week = zwei(), s = await sGet("state:durchfuehrung", {}), l = arbeitsliste(week, s, new Date(2026, 11, 1), weekEinsaetze(week)), z = l.find((x) => x.block === 1);
    const h = renderToStaticMarkup(<KrankAmTag z={z} frageStand={krankTagFrage(z, { state: s, week, antrag: krank, ist: {}, liste: l })} fragt setze={() => {}} zeileText={() => ""} />); expect(h).toContain("der ganze Tag Krank zählt nicht mehr"); expect(h).not.toContain("zählen beide"); });
  it("décompte à 0 minute : Krank reste payé ; à 120 minutes : la Schicht seule, même sans Ist-Zeit", async () => {
    const week = woche(), z0 = zeitbefundAus({ week, anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {}, zusatz: {} })[0], abr = (minuten) => ({ [z0.id]: { sid: z0.sid, tag: z0.tag, person: z0.person, ort: z0.ort, korrekturen: [{ id: "a", art: "abrechnung", minuten, kategorie: "sonstiges", text: "x", akteur: "L", rolle: "lohn", ts: "2026-11-20T08:00:00Z" }] } });
    for (const tagAntwort of ["gearbeitet", "frueher_weg"]) { await antworte({ tagAntwort });
      expect(kt({ week, zusatz: abr(0) })).toEqual(ALLE); expect(await folge(0, { week, zusatz: abr(0) })).toContain("0 Stunden"); expect(kt({ week, zusatz: abr(120) })).toEqual(OHNE); expect(await folge(0, { week, zusatz: abr(120) })).toContain(tagAntwort === "gearbeitet" ? "Krank zählt an diesem Tag nicht" : "6:00 Std. als Krank"); } });
});
describe("la ligne", () => {
  const z = { name: NAME, schichtKey: KEY, status: "offen", datum: new Date(2026, 10, 17), id, block: 0, tag: D, pi: 0, weekTag: TAG, net: 450 }, w = { tag: TAG };
  const seite = (state, status, ist) => { const f = krankTagFrage({ ...z, status }, { state, week: w, antrag: krank, ist }); return f && renderToStaticMarkup(<KrankAmTag z={z} frageStand={f} fragt={!f.antwort} setze={() => {}} zeileText={() => ""} />); };
  it("demande, puis dit ce qui est payé", async () => {
    expect(seite({}, "offen")).toContain("Hat nicht gearbeitet"); expect(seite({}, "offen")).toContain("zählt im Lohn nur Krank"); expect(seite({}, "durchgefuehrt")).toContain("zählt im Lohn nur die Schicht"); expect(seite({}, "offen", { [id]: { von: "08:00", bis: "16:00", st: "ok" } })).toContain("zählt im Lohn nur die Schicht"); await antworte({ tagAntwort: "gearbeitet" }); const s = await sGet("state:durchfuehrung", {}); expect(seite(s, "durchgefuehrt")).toContain("Bezahlt wird die Schicht");
    await antworte({ tagAntwort: "frueher_weg" }); const s2 = await sGet("state:durchfuehrung", {}); expect(seite(s2, "durchgefuehrt", {})).toContain("Es fehlt die freigegebene Ist-Zeit"); expect(seite(s2, "durchgefuehrt", { [id]: { von: "08:00", bis: "10:30", st: "ok" } })).toContain("geleisteten Stunden"); });
  it("rien pour un Urlaub, un constat « nicht durchgeführt » ou la clé éteinte", () => { expect(krankTagFrage(z, { state: {}, week: w, antrag: { ...krank, typ: "urlaub" } })).toBe(null); expect(krankTagFrage({ ...z, status: "nicht_durchgefuehrt" }, { state: {}, week: w, antrag: krank })).toBe(null); lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); expect(krankTagFrage(z, { state: {}, week: w, antrag: krank })).toBe(null); });
});
describe("krank gegangen : le reste de la Schicht prévue est payé en Krank (décision COORD4, 24.12)", () => {
  // 08:00-16:00 : 450 min nettes prévues (30 min de pause)
  const sd = { mitarbeiter: [{ id: "m0", name: NAME, vertrag: "vollzeit" }], loehne: { m0: { std: 20, zusaetze: {} } } };
  const wo = (uhrzeit, tag = D) => { const w = woche(), b = w.blocks[0]; if (tag !== D) { b.titles[tag] = "Probe"; b.pers[0].perDay[tag] = { ...b.pers[0].perDay[D] }; b.pers[0].perDay[D] = { funktion: "", gemeldet: "", maId: "", abgerechnet: "", auto: "" }; } b.days[tag] = { ...b.days[tag], uhrzeit, status: "", sid: "s-kt" }; return w; };
  const monat = ({ uhrzeit = "08:00-16:00", ist = null, tag = D, antraege = [krank], week = wo(uhrzeit, tag), istAlle = null, zusatz = {}, stamm = sd } = {}) => {
    const einsaetze = lohnEinsaetzeAus({ weeks: [week] }), karte = istAlle || (ist ? { [eKey(TAG, 0, tag, 0)]: { ...ist, st: "ok" } } : {}), befund = befundKarte({ ist: karte, zusatz }), ma = stamm.mitarbeiter[0];
    const kats = kategorienAusDaten({ monat: "2026-11", ma, antraege, ist: karte, befund, heute: "2026-12-01", einsaetze, sd: stamm });
    const lm = berechneLohnMonat({ einsaetze, sd: stamm, konfig: { nurBestaetigte: false }, monat: "2026-11", ist: karte, befund, kategorienJeMa: new Map([[NAME, kats]]) }), z = lm.rows[0];
    const n = nachweisMonat({ monat: "2026-11", name: NAME, sd: stamm, einsaetze, kategorien: kats, ist: karte, befund });
    return { kats, z, n, rest: kats.filter((k) => k.krankRest), ganz: kats.filter((k) => k.kuerzel === "Krank" && !k.krankRest && k.stunden > 0).map((k) => k.datum), funde: lohnAnomalien(lohnZeilenAus({ res: lm, sd: stamm }), null, "2026-12-01"), get anomalien() { return this.funde.map((a) => a.typ); } };
  };
  it("après 2 h : 2 h de travail et le reste en Krank jusqu'au jour fait en entier, aucune Aufstockung en plus", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); const m = monat({ ist: { von: "08:00", bis: "10:00" } });
    expect(m.rest).toEqual([{ datum: "2026-11-17", kuerzel: "Krank", stunden: 6, azkStunden: 5.5, krankRest: true }]); expect(m.ganz).toEqual(OHNE);
    expect(m.z.netMin).toBe(120); expect(m.z.mindest || 0).toBe(0); expect(m.z.katStunden).toBe(8 + 6 + 8); expect(m.z.brutto).toBe((2 + 6 + 16) * 20);
  });
  it("la fiche du mois montre deux lignes ce jour-là, chacune avec son origine, et dit la même somme que la paie", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); const m = monat({ ist: { von: "08:00", bis: "10:00" } }), l = m.n.zeilen.filter((z) => z.datum === "2026-11-17");
    expect(l.map((z) => [z.art, z.std, z.baustelle])).toEqual([["einsatz", 2, "Probe"], ["kategorie", 6, "Krank, Rest der Schicht"]]); expect(m.n.lohnkosten.gesamt).toBe(m.z.brutto);
  });
  it("le jour réparti ne sonne plus « abwesend und trotzdem Stunden » ; sans Krankmeldung, l'app dit que le reste n'est pas payé", async () => {
    await antworte({}); const vor = { von: "08:00", bis: "10:00" }; expect(monat({ ist: vor }).anomalien).toContain("abwesend_mit_stunden");
    await antworte({ tagAntwort: "frueher_weg" }); expect(monat({ ist: vor }).anomalien).not.toContain("abwesend_mit_stunden"); expect(monat({ ist: vor }).anomalien).not.toContain("krank_rest_offen");
    expect(monat({ ist: vor, antraege: [] }).anomalien).toContain("krank_rest_offen");
  });
  it("jamais payé deux fois (ABNAHME-2, 24.12.) : sans réponse ou sans Ist-Zeit, le mois vaut le mois avec la réponse ; l'alerte bloque toujours, la fiche le dit", async () => {
    await antworte({ tagAntwort: "gearbeitet" }); const soll = monat().z.brutto; expect(monat().anomalien).not.toContain("abwesend_mit_stunden");
    await sSet("state:durchfuehrung", {}); await antworte({}); const m = monat(); expect(m.z.brutto).toBe(soll); expect(m.n.lohnkosten.gesamt).toBe(soll); expect(m.anomalien).toContain("abwesend_mit_stunden");
    expect(m.n.zeilen.filter((z) => z.datum === "2026-11-17").map((z) => [z.art, z.baustelle])).toEqual([["einsatz", "Probe"], ["kategorie", "Krank, noch nicht geklärt"]]);
    const frueh = monat({ ist: { von: "08:00", bis: "10:00" } }); expect(frueh.z.brutto).toBe(soll); expect(frueh.anomalien).toContain("abwesend_mit_stunden");
    await antworte({ tagAntwort: "frueher_weg" }); const w = monat(); expect(w.z.brutto).toBe(soll); expect(w.anomalien).toContain("abwesend_mit_stunden");
    await sSet("state:durchfuehrung", {}); setDurchfuehrung({}); expect(monat({ ist: { von: "08:00", bis: "16:00" } }).z.brutto).toBe(soll);   // seulement une Ist-Zeit freigegeben, aucun constat
    lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); await antworte({}); expect(monat().z.brutto).toBe(soll + 160);   // clé éteinte : la paie d'hier
  });
  it("deux « krank gegangen », une seule avec son Ist-Zeit : le reste de celle-là est payé, l'alerte reste ; la ligne à 0 heure ne prend la place d'aucun autre jour", async () => {
    const week = woche(), b = woche().blocks[0]; b.days[D] = { ...b.days[D], uhrzeit: "17:00-20:00", sid: "s-kt2" }; week.blocks.push(b);
    await antworte({ tagAntwort: "frueher_weg" }); await antworte({ tagAntwort: "frueher_weg", schichtKey: `b1:t${D}:p0` }); const m = monat({ week, istAlle: { [id]: { von: "08:00", bis: "10:00", st: "ok" } } });
    expect(m.rest.map((x) => [x.stunden, x.krankFrage])).toEqual([[5.5, true]]); expect(m.ganz).toEqual(OHNE); expect(m.anomalien).toContain("abwesend_mit_stunden");
    const frage0 = { datum: "2026-11-17", kuerzel: "Krank", stunden: 0, krankFrage: true }, up = { datum: "2026-11-17", kuerzel: "UP", stunden: 8 };
    for (const l of [[frage0, up], [up, frage0]]) expect(einTagEineKategorie(l)).toEqual([{ ...up, verdraengt: "Krank" }]);
  });
  it("sans réponse : samedi prévu et Schicht de nuit ne sonnent pas pour rien ; une deuxième Schicht « krank » n'ajoute rien avant la réponse", async () => {
    await antworte({ schichtKey: "b0:t5:p0", schichtDatum: "2026-11-21" }); const sa = monat({ tag: 5, antraege: [{ ...krank, bis: "2026-11-22" }] }); expect(sa.kats.some((x) => x.datum === "2026-11-21")).toBe(false);
    await sSet("state:durchfuehrung", {}); const week = woche(), b = woche().blocks[0]; b.days[D] = { ...b.days[D], uhrzeit: "17:00-20:00", sid: "s-kt2" }; week.blocks.push(b);
    await antworte({}); await antworte({ status: "nicht_durchgefuehrt", grundId: "krank", schichtKey: `b1:t${D}:p0` }); const m = monat({ week, istAlle: {} }); expect(m.rest).toEqual([]); expect(m.ganz).toEqual(OHNE); expect(m.anomalien).toContain("abwesend_mit_stunden");
  });
  it("le chemin vers la question (ABNAHME-2, 24.12.) : la semaine du jour Krank, et la ligne reste dans « Nur offene » jusqu'à la réponse", async () => {
    await antworte({}); const m = monat({ ist: { von: "08:00", bis: "10:00" } }); expect(m.funde.find((a) => a.typ === "abwesend_mit_stunden").ziel).toEqual({ view: "durchfuehrung", weekTag: TAG });
    const urlaub = monat({ ist: { von: "08:00", bis: "10:00" }, antraege: [{ ...krank, typ: "urlaub" }] }).funde.find((a) => a.typ === "abwesend_mit_stunden"); if (urlaub) expect(urlaub.ziel).toEqual({ view: "abwesenheiten" });
    const offen = async (ist = {}) => { const s = await sGet("state:durchfuehrung", {}), week = woche(), l = arbeitsliste(week, s, new Date(2026, 11, 1), weekEinsaetze(week)); return krankFrageOffen(krankTagFrage(l[0], { state: s, week, antrag: krank, ist, liste: l })); };
    expect(await offen()).toBe(true); await antworte({ tagAntwort: "frueher_weg" }); expect(await offen()).toBe(true); expect(await offen({ [id]: { von: "08:00", bis: "10:00", st: "ok" } })).toBe(false);
    await antworte({ tagAntwort: "gearbeitet" }); expect(await offen()).toBe(false); expect(krankFrageOffen(null)).toBe(false);
    expect(readFileSync(new URL("../components/DurchfuehrungBoard.jsx", import.meta.url), "utf8")).toContain('z.status === "offen" || krankFrageOffen(krankFrageVon(z))');
  });
  it("malade avant le début : pas travaillé, le jour entier est Krank, la Schicht 0", async () => { await antworte({ status: "nicht_durchgefuehrt", grundId: "krank" }); const m = monat(); expect(m.ganz).toEqual(ALLE); expect(m.rest).toEqual([]); expect(m.z.netMin).toBe(0); });
  it("à la dernière minute : une minute reste ; au plan exact ou plus longtemps : aucun Krank, et la règle des 8 h comme pour tout le monde", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); expect(monat({ ist: { von: "08:00", bis: "15:59" } }).rest.map((k) => k.stunden)).toEqual([0.52]);
    for (const bis of ["16:00", "17:00"]) { const m = monat({ ist: { von: "08:00", bis } }); expect(m.rest).toEqual([]); expect(m.ganz).toEqual(OHNE); expect(m.anomalien).not.toContain("krank_rest_offen"); expect(m.z.mindestMin || 0).toBe(bis === "16:00" ? 30 : 0); }
  });
  it("Nachtschicht sur deux jours : le reste compte au jour du début ; le lendemain malade reste un jour Krank entier", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); const m = monat({ uhrzeit: "22:00-06:00", ist: { von: "22:00", bis: "01:00" } });
    expect(m.z.netMin).toBe(180); expect(m.rest).toEqual([{ datum: "2026-11-17", kuerzel: "Krank", stunden: 5, azkStunden: 4.5, krankRest: true }]); expect(m.ganz).toEqual(OHNE);
  });
  it("sans Schicht prévue ce jour-là : Krank comme aujourd'hui", async () => { await antworte({ tagAntwort: "frueher_weg" }); const leer = wo("08:00-16:00", 4); expect(monat({ week: leer }).ganz).toEqual(ALLE); expect(monat({ week: leer }).rest).toEqual([]); });
  it("Schicht d'un samedi : le reste se paie aussi", async () => { const k = `b0:t5:p0`; await antworte({ tagAntwort: "frueher_weg", schichtKey: k, schichtDatum: "2026-11-21" });
    expect(monat({ tag: 5, ist: { von: "08:00", bis: "10:00" }, antraege: [{ ...krank, bis: "2026-11-22" }] }).rest).toEqual([{ datum: "2026-11-21", kuerzel: "Krank", stunden: 6, azkStunden: 5.5, krankRest: true }]); });
  it("deux Schichten : la première faite, la seconde « nicht gearbeitet, krank » : la seconde est en Krank, sans Aufstockung en plus", async () => {
    const week = woche(), b = woche().blocks[0]; b.days[D] = { ...b.days[D], uhrzeit: "17:00-20:00", sid: "s-kt2" }; week.blocks.push(b);
    await antworte({ tagAntwort: "gearbeitet" }); await antworte({ status: "nicht_durchgefuehrt", grundId: "krank", schichtKey: `b1:t${D}:p0` }); const m = monat({ week, istAlle: {} });
    expect(m.rest.map((k) => k.stunden)).toEqual([3]); expect(m.z.netMin).toBe(450); expect(m.z.mindest || 0).toBe(0);
  });
  it("le Lohn-Manager corrige : son décompte change les deux parts, la somme reste le jour entier ; 7:30 décomptées sont sa dernière parole", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); const week = wo("08:00-16:00"), z0 = zeitbefundAus({ week, anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {}, zusatz: {} })[0];
    const zusatz = (minuten) => ({ [z0.id]: { sid: z0.sid, tag: z0.tag, person: z0.person, ort: z0.ort, korrekturen: [{ id: "a", art: "abrechnung", minuten, kategorie: "sonstiges", text: "x", akteur: "L", rolle: "lohn", ts: "2026-11-20T08:00:00Z" }] } });
    for (const [minuten, summe] of [[120, 480], [300, 480], [450, 450]]) { const m = monat({ week, zusatz: zusatz(minuten) }); expect(m.z.netMin + Math.round(m.rest.reduce((n, k) => n + k.stunden * 60, 0))).toBe(summe); }
  });
  it("le même jour fait en entier et interrompu : mêmes heures payées, même argent, même Stundenkonto (avec et sans minimum de 8 h)", async () => {
    const summe = (m) => m.z.netMin / 60 + (m.z.mindestMin || 0) / 60 + m.rest.reduce((n, k) => n + k.stunden, 0);
    for (const vertrag of ["vollzeit", "geringfuegig"]) for (const [uhrzeit, bis, plan] of [["08:00-14:00", "10:00", 6], ["08:00-16:00", "11:00", 7.5], ["07:00-18:00", "09:00", 10], ["22:00-04:00", "00:00", 6]]) {
      const stamm = { ...sd, mitarbeiter: [{ ...sd.mitarbeiter[0], vertrag }], absenzRegeln: { geringfuegig: { krank: true } } }, von = uhrzeit.slice(0, 5), wo2 = `${vertrag} ${uhrzeit}`;
      await sSet("state:durchfuehrung", {}); await antworte({ tagAntwort: "gearbeitet" }); const ganz = monat({ uhrzeit, stamm, ist: { von, bis: uhrzeit.slice(6) } });
      await antworte({ tagAntwort: "frueher_weg" }); const ab = monat({ uhrzeit, stamm, ist: { von, bis } });
      expect(summe(ganz), wo2).toBe(vertrag === "vollzeit" ? Math.max(8, plan) : plan); expect(summe(ab), wo2).toBeCloseTo(summe(ganz), 2);
      expect(ab.rest, wo2).toHaveLength(1); expect(ab.z.mindestMin || 0, wo2).toBe(0); expect(ab.n.azk.ist, wo2).toBeCloseTo(ganz.n.azk.ist, 2);
      const zuschlag = (m) => m.z.zuschlagSum; expect(ab.z.brutto - zuschlag(ab), wo2).toBeCloseTo(ganz.z.brutto - zuschlag(ganz), 1);
    }
  });
  it("Nachtschicht quittée, Krankmeldung à partir du lendemain : la question se pose, le reste est payé au jour de la Schicht ; finie comme prévu : aucune question", async () => {
    const week = wo("22:00-06:00"), danach = { ...krank, von: "2026-11-18", bis: "2026-11-19" }, abwesend = abwesenheitsPruefer({ antraege: [danach], monday: week.monday }), ist = (bis, st = "offen") => ({ [id]: { von: "22:00", bis, st } });
    const zeile = async (karte) => { const s = await sGet("state:durchfuehrung", {}), l = arbeitsliste(week, s, new Date(2026, 11, 1), weekEinsaetze(week)), z = l[0], a = krankFolgetag(z, { abwesend, state: s, week, ist: karte });
      return a && renderToStaticMarkup(<KrankAmTag z={z} frageStand={krankTagFrage(z, { state: s, week, antrag: a, folgetag: true, ist: karte, liste: l, sd })} fragt={!Object.values(s).length} setze={() => {}} zeileText={() => ""} />); };
    expect(await zeile({})).toBe(null); expect(await zeile(ist("06:00"))).toBe(null); expect(await zeile(ist("01:00"))).toContain("Ist krank gegangen");
    expect(monat({ week, antraege: [danach], ist: { von: "22:00", bis: "01:00" } }).rest).toEqual([]);
    await antworte({ tagAntwort: "frueher_weg" }); expect(await zeile(ist("01:00"))).toContain("bis dahin zählt die ganze Schicht"); expect(await zeile(ist("01:00", "ok"))).toContain("5:00 Std. als Krank");
    const m = monat({ week, antraege: [danach], ist: { von: "22:00", bis: "01:00" } }); expect(m.rest).toEqual([{ datum: "2026-11-17", kuerzel: "Krank", stunden: 5, azkStunden: 4.5, krankRest: true }]); expect(m.ganz).toEqual(["2026-11-18", "2026-11-19"]); expect(m.anomalien).not.toContain("krank_rest_offen");
    await sSet("state:durchfuehrung", {}); gesendet.length = 0; await antworte({ tagAntwort: "gearbeitet", tagOhneGlocke: true }); expect(gesendet.filter((n) => n.typ === "krank_tag_gearbeitet")).toHaveLength(0); expect(await zeile(ist("01:00", "ok"))).toContain("Die Schicht war früher zu Ende");
  });
  // Constat, pas une règle neuve : aujourd'hui l'app ne paie aucun Zuschlag sur un jour Krank entier ; le reste d'une Schicht interrompue fait pareil.
  it("Zuschläge (nuit, dimanche, Feiertag) : payés pour le travail, jamais sur un jour Krank entier ni sur le reste", async () => {
    const stamm = { ...sd, zuschlaege: { ...ZUSCHLAG_DEF, feiertage: ["2026-11-17"] } }, voll = { ...krank, von: "2026-11-16", bis: "2026-11-22" };
    for (const [spalte, uhrzeit, tag, bis] of [["nz", "22:00-06:00", D, "01:00"], ["fz", "08:00-16:00", D, "10:00"], ["sz", "08:00-16:00", 6, "10:00"]]) {
      const datum = `2026-11-${16 + tag}`, wahl = { schichtKey: `b0:t${tag}:p0`, schichtDatum: datum }, lauf = (ist) => monat({ uhrzeit, tag, stamm, antraege: [voll], ist: ist && { von: uhrzeit.slice(0, 5), bis: ist } });
      const krankStunden = (m) => m.n.zeilen.filter((z) => z.art === "kategorie").map((z) => z.nz + z.sz + z.fz).reduce((a, b) => a + b, 0);
      await sSet("state:durchfuehrung", {}); await antworte({ tagAntwort: "gearbeitet", ...wahl }); const ganz = lauf(uhrzeit.slice(6)); expect(ganz.z.zuschlagSum, spalte).toBeGreaterThan(0);
      await antworte({ tagAntwort: "frueher_weg", ...wahl }); const ab = lauf(bis); expect(ab.rest, spalte).toHaveLength(1); expect(krankStunden(ab), spalte).toBe(0); expect(ab.z.zuschlagSum, spalte).toBeGreaterThan(0); expect(ab.z.zuschlagSum, spalte).toBeLessThan(ganz.z.zuschlagSum);
      await sSet("state:durchfuehrung", {}); await antworte({ status: "nicht_durchgefuehrt", grundId: "krank", ...wahl }); const krankGanz = lauf(null); expect(krankStunden(krankGanz), spalte).toBe(0); expect(krankGanz.z.zuschlagSum || 0, spalte).toBe(0);
    }
  });
  it("contrat sans Krank payé : le reste est écrit, sans argent ; clé éteinte : la paie d'hier, Aufstockung comprise", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); const ist = { von: "08:00", bis: "10:00" }, mini = { ...sd, mitarbeiter: [{ ...sd.mitarbeiter[0], vertrag: "teilzeit_80" }] };
    const m = monat({ ist, stamm: mini }); expect(m.rest).toHaveLength(1); expect(m.z.katBetrag).toBe(0);
    lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); const aus = monat({ ist }); expect(aus.ganz).toEqual(ALLE); expect(aus.rest).toEqual([]); expect(aus.z.mindestMin).toBe(360);
  });
  it("le Stundenkonto et l'écran du Mitarbeiter suivent : le reste est crédité, aucune Aufstockung annoncée", async () => {
    await antworte({ tagAntwort: "frueher_weg" }); const e = { ...lohnEinsaetzeAus({ weeks: [woche()] })[0], sp: { echt: 120 } }, ma = sd.mitarbeiter[0], tage = abwesenheitsTage({ ma, antraege: [krank] });
    const konto = () => stundenkontoGutschrift(sd, ma, [e], tage, new Date(2026, 10, 30)).tage.find((x) => x.tag === "2026-11-17"), boden = () => maTagesBoden([{ id: "z", e, net: 120 }], { name: NAME, sd }).get("z");
    expect(konto()).toEqual({ tag: "2026-11-17", art: "Krank", minuten: 330 }); expect(boden()).toBeUndefined();
    lohnEntscheidSetzen(KRANK_TAG_SCHALTER, false); expect(konto()).toBeUndefined(); expect(boden()).toBe(360);
  });
});
describe("un seul jour Krank (ABNAHME-2, 24.12.)", () => {
  const ma = { id: "m0", name: NAME, stundensatz: 20, vertragsart: "Vollzeit", vertragStunden: 160 }, sd = { mitarbeiter: [ma], zuschlaege: {} };
  const eins = { ...krank, id: "k9", von: "2026-11-17", bis: "2026-11-17" };
  const lauf = (konfig = {}) => { const einsaetze = lohnEinsaetzeAus({ weeks: [woche()] }), kats = kategorienAusDaten({ monat: "2026-11", ma, antraege: [eins], heute: "2026-12-01", einsaetze, sd });
    const res = berechneLohnMonat({ einsaetze, sd, konfig: { nurBestaetigte: false, ...konfig }, monat: "2026-11", kategorienJeMa: new Map([[NAME, kats]]) }); return { res, typen: lohnAnomalien(lohnZeilenAus({ res, sd }), null, "2026-12-01").map((a) => a.typ) }; };
  it("sans réponse : l'alerte reste et bloque ; avec « Hat gearbeitet » elle part ; le montant est le même", async () => {
    await antworte({}); const m = lauf(); expect(m.typen).toContain("abwesend_mit_stunden"); expect(m.res.rows[0].katStunden || 0).toBe(0);
    await antworte({ tagAntwort: "gearbeitet" }); const n = lauf(); expect(n.typen).not.toContain("abwesend_mit_stunden"); expect(n.res.rows[0].brutto).toBe(m.res.rows[0].brutto); });
  it("« Ist krank gegangen » sans Ist-Zeit : l'alerte reste", async () => { await antworte({ tagAntwort: "frueher_weg" }); expect(lauf().typen).toContain("abwesend_mit_stunden"); });
});
