// MA-3 · 24.12.2026 — la journée dite au micro : vor Ort, Feierabend, Team, Bautagebuch, les heures en mots. Monde inventé.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const S = vi.hoisted(() => ({ status: [], sakra: [], buch: [], dort: null, antwort: { ok: true } }));
vi.mock("../../modules/antraege/checkinStatus.js", async (o) => ({ ...(await o()), statusMelden: vi.fn(async (a) => { S.status.push(a); return S.antwort; }) }));
vi.mock("../../modules/durchfuehrung/repository.js", () => ({ durchfuehrungRepository: { sakraMeldung: vi.fn(async (a) => { S.sakra.push(a); }) } }));
vi.mock("../../modules/bautagebuch/repository.js", () => ({ ausstehend: () => [], ortSchluessel: (o) => `${o.weekTag}|${o.block}|${o.tag}`, bautagebuchRepository: { schichtLesen: async () => S.dort, speichern: vi.fn(async (x) => { S.buch.push(x); return { gespeichert: true, eintrag: { id: x.id } }; }) } }));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "doku:bautagebuch" }));
vi.mock("../../lib/woche.js", async (o) => { const w = await o(); return { ...w, weekEinsaetze: (x) => (x && x.test ? x.test : w.weekEinsaetze(x)) }; });
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { bueroBefehl, bueroLesen, mitBueroTueren } from "../../modules/assistent/handelnBuero.js"; import { auftragAusfuehren } from "../../lib/assistent/auftragLauf.js";
import { maGeste } from "../../modules/assistent/voll1224/ma.js"; import { buchText } from "../../modules/assistent/voll1224/ma3.js"; import { maStimme } from "../../lib/assistent/maStimme1224.js"; import { uhrWorte, nahAmPlan } from "../../lib/assistent/uhrWorte1224.js"; import * as ZB from "../../modules/zeitbefund/zeiterfassung.js";

const E = (id, name, maId, funktion, pi) => ({ id, sid: `s-${id}`, tag: 2, pi, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", name, maId, baustelle: "Hanau", block: 0, net: 450, funktion, status: "Bestätigt" });
const TEAM = [E("a", "Max Muster", "m1", "150 SA", 0), E("b", "Eva Probe", "m2", "200 HELFER", 1), E("c", "Udo Test", "m3", "100 SI", 2)];
const JETZT = (h) => new Date(`2027-01-06T${h}:00Z`);   // mercredi, Berlin = +1
let K, anwesen;
const welt = (wer) => ({ ma: { weeks: K.data.weeks, stamm: [], name: wer[0], maId: wer[1], nurLesen: false, antraege: [], ist: {}, anwesen, material: {}, frei: () => true, fehlt: () => false } });
const MAX = ["Max Muster", "m1"], EVA = ["Eva Probe", "m2"];
const karte = (satz, wer = MAX, jetzt = JETZT("08:00")) => { const kontext = { drole: null, person: { name: wer[0], maId: wer[1] } }, b = bueroBefehl(satz, { welt: welt(wer), kontext, jetzt }); return b && bueroLesen(b, { welt: welt(wer), kontext, jetzt, lesen: { maIstRegel: async () => ZB, maMonatZu: async () => false } }); };
const ja = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Max Muster" }, tueren: mitBueroTueren({ maKern: K }) });
const text = (b) => JSON.stringify([b.pruefungen, b.entwurf]);
beforeEach(() => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); S.status.length = 0; S.sakra.length = 0; S.buch.length = 0; S.dort = null; S.antwort = { ok: true }; anwesen = {};
  K = { name: "Max Muster", me: { id: "m1", name: "Max Muster" }, nurLesen: false, mutiereAnwesen: vi.fn(async (id, w) => { anwesen[id] = w; }), data: { stammdaten: {}, weeks: [{ tag: "KW01", monday: "2027-01-04", blocks: [{ titles: ["Hanau"], persons: [] }], test: TEAM }] } }; });
afterAll(() => schalterLeserSetzen(null));

describe("ce que l'on dit devient le bon geste", () => {
  it.each([["Ich bin vor Ort", "ma_vorort"], ["Bin jetzt angekommen", "ma_vorort"], ["ich bin auf der Baustelle", "ma_vorort"], ["Wily, ich bin da", "ma_vorort"], ["Ich fange jetzt an", "ma_vorort"], ["Guten Morgen, ich bin vor Ort", "ma_vorort"],
    ["Ich mache jetzt Feierabend", "ma_feierabend"], ["Feierabend", "ma_feierabend"], ["Die Schicht ist zu Ende", "ma_feierabend"], ["Mein Team ist da", "ma_team"], ["Alle sind da", "ma_team"], ["Die Kollegen sind schon vor Ort", "ma_team"],
    ["Schreib ins Bautagebuch: Gleis 3 gesperrt", "ma_buch"], ["Trag das ins Bautagebuch ein: Regen", "ma_buch"], ["Ich habe von sieben bis halb vier gearbeitet", "ma_ist"], ["Gestern habe ich von 7 bis 15 Uhr gearbeitet", "ma_ist"]])("%s", (s, id) => expect(maGeste(s) && maGeste(s).id).toBe(id));
  it.each(["Wann habe ich Feierabend?", "Ich bin nicht vor Ort", "Ich bin gleich da", "Mein Team ist nicht da", "Alle sind da außer Udo", "Ist mein Team da?", "Wie viel habe ich von Montag bis Freitag gearbeitet?", "Ich bin krank", "da"])("pas un geste de la journée : %s", (s) => expect(["ma_vorort", "ma_feierabend", "ma_team", "ma_ist"]).not.toContain(maGeste(s) && maGeste(s).id));
  it("« ich bin morgen da » reste la réponse à la Schicht", () => expect(maGeste("Ich bin morgen da")).not.toMatchObject({ id: "ma_vorort" }));
  it("le texte du Bautagebuch", () => { expect(buchText("Schreib ins Bautagebuch, dass Gleis 3 gesperrt ist.")).toBe("Gleis 3 gesperrt ist"); expect(buchText("Bautagebuch: es regnet")).toBe("Es regnet"); expect(buchText("Schreib ins Bautagebuch")).toBe(""); });
});

describe("en six langues", () => {
  it.each([["Je suis arrivé", "ma_vorort"], ["I'm on site now", "ma_vorort"], ["Geldim", "ma_vorort"], ["Jestem na miejscu", "ma_vorort"], ["Am ajuns", "ma_vorort"], ["Ich da", "ma_vorort"], ["J'ai fini", "ma_feierabend"], ["İşim bitti", "ma_feierabend"], ["Skończyłem", "ma_feierabend"], ["Am terminat", "ma_feierabend"], ["Everyone is here", "ma_team"], ["Wszyscy są", "ma_team"]])("%s", (s, id) => { const d = maStimme(s); expect(maGeste(d) && maGeste(d).id).toBe(id); });
  it.each(["Je suis arrivé en retard", "Is everyone here?", "I'm done with this company"])("un mot de plus, une question : pas une annonce : %s", (s) => expect(["Ich bin vor Ort", "Ich mache Feierabend", "Mein Team ist da"]).not.toContain(maStimme(s)));
});

describe("les heures en mots", () => {
  it.each([["von sieben bis halb vier", "von 7 bis 3:30"], ["von sechs uhr dreißig bis viertel nach drei", "von 6:30 bis 3:15"], ["von sieben bis viertel vor vier", "von 7 bis 3:45"], ["von zweiundzwanzig uhr bis sechs uhr", "von 22 uhr bis 6 uhr"], ["bis dreiviertel fünf", "bis 4:45"], ["von 7:00 bis 15:30", "von 7:00 bis 15:30"], ["ich brauche zwei Helme", "ich brauche zwei Helme"]])("%s", (a, b) => expect(uhrWorte(a)).toBe(b));
  it("douze heures plus tard seulement si c'est plus près du plan", () => {
    expect(nahAmPlan("03:30", "15:00", "3")).toBe("15:30"); expect(nahAmPlan("03:30", "15:00", "03")).toBe("03:30"); expect(nahAmPlan("06:00", "06:00", "6")).toBe("06:00"); expect(nahAmPlan("10:00", "15:00", "10")).toBe("10:00"); expect(nahAmPlan("10:00", "22:00", "10")).toBe("22:00"); expect(nahAmPlan("12:00", "15:00", "12")).toBe("12:00"); expect(nahAmPlan("04:00", "", "4")).toBe("04:00");
  });
  it("la carte : 07:00 bis 15:30", async () => { const b = await karte("Ich habe heute von sieben bis halb vier gearbeitet", MAX, JETZT("15:00")); expect(b.auftrag.schritte[0].args).toMatchObject({ sid: "a", ab: "07:00", bis: "15:30" }); });
});

describe("les cartes et leur « Ja »", () => {
  it("vor Ort : la case de la personne et l'état du serveur, puis « schon gemeldet »", async () => {
    const b = await karte("Ich bin vor Ort"); expect(b.blockiert).toBe(false); expect((await ja(b)).ok).toBe(true); expect(anwesen.a).toMatchObject({ st: "vorort", name: "Max Muster" }); expect(S.status[0]).toMatchObject({ ref: "KW01:0:2:m1", status: "vorort" });
    expect(text(await karte("Ich bin vor Ort"))).toContain("schon gemeldet");
  });
  it("trop tôt, ou sans Schicht : dit, rien ne part", async () => { expect(text(await karte("Ich bin vor Ort", MAX, JETZT("01:00")))).toContain("Das geht ab 04:00 Uhr"); expect(text(await karte("Ich bin vor Ort", MAX, new Date("2027-01-08T08:00:00Z")))).toContain("Heute hast du keine Schicht"); });
  it("Feierabend : d'abord vor Ort ; l'heure d'arrivée voyage avec ; un refus du serveur se dit", async () => {
    expect(text(await karte("Feierabend"))).toContain("Melde dich zuerst vor Ort"); anwesen.a = { st: "vorort", ts: "2027-01-06T06:00:00.000Z", name: "Max Muster" };
    S.antwort = { ok: false, fehler: "Diese Schicht steht nicht im Plan." }; expect((await ja(await karte("Feierabend"))).ok).toBe(false); S.antwort = { ok: true }; anwesen.a = { st: "vorort", ts: "2027-01-06T06:00:00.000Z", name: "Max Muster" };
    expect((await ja(await karte("Ich mache jetzt Feierabend"))).ok).toBe(true); expect(S.status.at(-1)).toMatchObject({ status: "feierabend", vorOrtAm: "2027-01-06T06:00:00.000Z" });
  });
  it("avant le début, pas de Feierabend", async () => { anwesen.a = { st: "vorort", ts: "2027-01-06T04:00:00.000Z", name: "Max Muster" }; expect(text(await karte("Feierabend", MAX, JETZT("04:30")))).toContain("Deine Schicht beginnt erst um 07:00 Uhr"); });
  it("le team : seulement le Sakra, seulement ceux qui manquent encore", async () => {
    expect(text(await karte("Alle sind da", EVA))).toContain("Das macht der Sakra"); anwesen.c = { st: "abwesend", ts: "x", name: "Max Muster", von: "sakra" };
    const b = await karte("Mein Team ist da"); expect(b.auftrag.schritte[0].args.leute).toEqual(["b"]); expect(text(b)).toContain("Udo Test: abwesend"); expect((await ja(b)).ok).toBe(true); expect(anwesen.b).toMatchObject({ st: "anwesend", von: "sakra" }); expect(anwesen.c.st).toBe("abwesend"); expect(S.sakra).toHaveLength(1);
  });
  it("Bautagebuch : la ligne s'ajoute, rien ne disparaît ; pas pour un collègue", async () => {
    expect(text(await karte("Schreib ins Bautagebuch: Regen", EVA))).toContain("Das macht der Sakra"); S.dort = { id: "e1", wetter: "sonnig", leistung: "Gleis 1", behinderungen: [], maengel: [{ id: "m", text: "x" }], fotos: [], personal: [] };
    expect((await ja(await karte("Schreib ins Bautagebuch: Gleis 3 gesperrt"))).ok).toBe(true); expect(S.buch[0]).toMatchObject({ id: "e1", eintrag: { wetter: "sonnig", leistung: "Gleis 1\nGleis 3 gesperrt", maengel: [{ id: "m", text: "x" }] } });
    S.dort = null; await ja(await karte("Schreib ins Bautagebuch: Regen")); expect(S.buch[1].eintrag.personal.map((p) => p.name)).toEqual(["Max Muster", "Eva Probe", "Udo Test"]);
  });
});
