// MA-3 (24.12.2026) — Ein vergangener Tag bleibt dieser Tag : die Krankmeldung « seit dem 4. Januar » stand im nächsten Jahr, die Stunden vom 5.1. auf der heutigen Schicht.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const S = vi.hoisted(() => ({ status: [], sakra: [], buch: [], dort: null, antwort: { ok: true } }));
vi.mock("../../modules/antraege/checkinStatus.js", async (o) => ({ ...(await o()), statusMelden: vi.fn(async (a) => { S.status.push(a); return S.antwort; }) }));
vi.mock("../../modules/durchfuehrung/repository.js", () => ({ durchfuehrungRepository: { sakraMeldung: vi.fn(async (a) => { S.sakra.push(a); }) } }));
vi.mock("../../modules/bautagebuch/repository.js", () => ({ ausstehend: () => [], ortSchluessel: (o) => `${o.weekTag}|${o.block}|${o.tag}`, bautagebuchRepository: { schichtLesen: async () => S.dort, speichern: vi.fn(async (x) => { S.buch.push(x); return { gespeichert: true, eintrag: { id: x.id } }; }) } }));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "doku:bautagebuch" }));
vi.mock("../../lib/woche.js", async (o) => { const w = await o(); return { ...w, weekEinsaetze: (x) => (x && x.test ? x.test : w.weekEinsaetze(x)) }; });
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js";
import { maKurz } from "../../modules/assistent/voll1224/ma.js"; import * as ZB from "../../modules/zeitbefund/zeiterfassung.js";

const E = (id, name, maId, funktion, pi) => ({ id, sid: `s-${id}`, tag: 2, pi, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", name, maId, baustelle: "Hanau", block: 0, net: 450, funktion, status: "Bestätigt" });
const TEAM = [E("a", "Max Muster", "m1", "150 SA", 0), E("b", "Eva Probe", "m2", "200 HELFER", 1), E("c", "Udo Test", "m3", "100 SI", 2)];
const JETZT = (h) => new Date(`2027-01-06T${h}:00Z`);   // mercredi, Berlin = +1
let K, anwesen;
const welt = (wer) => ({ ma: { weeks: K.data.weeks, stamm: [{ id: "m1", name: "Max Muster", start: "Weg 1, 12345 Ort", tel: "0151" }, { id: "m2", name: "Eva Probe" }, { id: "m3", name: "Udo Test" }, { id: "m4", name: "Linus Tann" }, { id: "m5", name: "Joris Fern" }, { id: "m6", name: "Dario Beispiel" }], name: wer[0], maId: wer[1], nurLesen: false, antraege: [], ist: {}, anwesen, material: {}, frei: () => true, fehlt: () => false } });
const MAX = ["Max Muster", "m1"];
const karte = (satz, wer = MAX, jetzt = JETZT("08:00")) => { const kontext = { drole: null, person: { name: wer[0], maId: wer[1] } }, b = bueroBefehl(satz, { welt: welt(wer), kontext, jetzt }); return b && bueroLesen(b, { welt: welt(wer), kontext, jetzt, lesen: { maIstRegel: async () => ZB, maMonatZu: async () => false } }); };
const text = (b) => JSON.stringify([b.pruefungen, b.entwurf]);
beforeEach(() => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); S.status.length = 0; S.sakra.length = 0; S.buch.length = 0; S.dort = null; S.antwort = { ok: true }; anwesen = {};
  K = { name: "Max Muster", me: { id: "m1", name: "Max Muster" }, nurLesen: false, mutiereAnwesen: vi.fn(async (id, w) => { anwesen[id] = w; }), data: { stammdaten: {}, weeks: [{ tag: "KW01", monday: "2027-01-04", blocks: [{ titles: ["Hanau"], persons: [] }], test: TEAM }] } }; });
afterAll(() => schalterLeserSetzen(null));
const zeile = async (satz, name) => { const s = maKurz(satz, welt(MAX).ma) || satz, b = await karte(s); return ((b.entwurf || {}).zeilen || []).filter((z) => z[0] === name).map((z) => z[1])[0] || text(b); };
describe("krank, mit einem Tag davor", () => { it.each([
  ["ich bin krank vom 4.1. bis 8.1.", "04.01.2027 bis 08.01.2027"], ["bin seit montag krank bis freitag", "04.01.2027 bis 08.01.2027"], ["ich bin seit dem 4. januar krank", "04.01.2027 bis 06.01.2027"],
  ["ich bin krank vom 22.12. bis 2.1.", "22.12.2026 bis 02.01.2027"], ["ich bin seit gestern krank", "05.01.2027 bis 06.01.2027"], ["ich bin ab 8.1. krank", "08.01.2027"], ["ich bin krank", "06.01.2027"], ["Ich bin ab Freitag krank", "08.01.2027"],
])("%s", async (s, soll) => { expect(await zeile(s, "Zeitraum")).toBe(soll); }); });
it("die Stunden eines vergangenen Tages landen nie auf der heutigen Schicht", async () => { for (const s of ["ich habe am 5.1. von 7 bis 15 uhr gearbeitet", "Melde meine Ist-Zeiten für den 05.01.2027: 7 bis 15 Uhr"]) expect(await zeile(s, "Schicht")).toContain("05.01.2027"); expect(await zeile("heute länger, bis 18 uhr", "Deine Zeit")).toBe("07:00 bis 18:00"); });
it("« Mittwoch brauch ich frei », gesagt an einem Mittwoch : der nächste ; « heute » bleibt heute", async () => { expect(await zeile("mittwoch brauch ich frei", "Zeitraum")).toBe("13.01.2027"); expect(await zeile("freitag brauch ich frei für umzug", "Zeitraum")).toBe("08.01.2027"); expect(await zeile("ich möchte heute urlaub", "Zeitraum")).toBe("06.01.2027"); });
it("« meine Stunden vom 5. » : der letzte 5., nie die Schicht von heute", async () => { expect(await zeile("meine stunden vom 5. bitte ändern auf 6 bis 14", "Schicht")).toContain("05.01.2027"); });
