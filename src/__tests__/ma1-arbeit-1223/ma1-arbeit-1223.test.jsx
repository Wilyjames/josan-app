// ============================================================
//  MA-1 · 23.12.2026 — « MEINE ARBEIT » : ce que le Mitarbeiter lit est vrai.
//  Chaque cas a été vu dans l'app montée (360 px, monde inventé) avant d'être écrit ici ; chacun est ROUGE sans sa correction.
//   ① Heute, Team et Plan partagent un seul « Vor Ort » ;  ② une Schicht refusée n'attend plus de réponse ;
//   ③ les semaines suivantes qui attendent sont nommées ;  ④ « Kann nicht » laisse une trace, et elle tombe quand c'est réglé ;
//   ⑤ une pièce valable aujourd'hui n'« ist » pas « abgelaufen » ;  ⑥ « Treffpunkt » une seule fois ;
//   ⑦ « Ich komme? » : une voiture de 07:00 n'attend pas « heute Abend » ;  ⑧ sans document, pas de « Alles unterschrieben » ;
//   ⑨ bautagebuch_liste ne part pas avant que les droits soient connus ;  ⑩ une date de question en TT.MM.JJJJ.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../../modules/ma-design/MaHeute.jsx";
import { heuteSeed } from "../../modules/ma-design/vorschau/heuteSeed.js";
import { tagesStand, anwesenZeile, anwesenDerSchicht, anwesenMerken, anwesenGemerkt, absageOffen } from "../../modules/maHeute/tagesStand.js";
import { offeneAndereWochen } from "../../modules/maDesign2/plan/andereWochen.js";
import { abgelehnteSchichten } from "../../lib/smart/lageMitarbeiter.js";
import { beifahrerMitarbeiter, BEIFAHRER_TEXT } from "../../lib/smart/beifahrerMitarbeiter.js";
import { ABLAUF_STAND } from "../../lib/vorschauAblauf.js";
import { treffpunktOhneWort } from "../../lib/treffpunkt.js";
import { fgFrist } from "../../modules/maHeute/fgAbgefahren.js";
import { setBestaetigungsTor } from "../../lib/woche.js";
import { naechsteSchichtenVon } from "../../lib/homonymRestMaId.js";
import { vorabRuf, REGEL, _refusVorabSetzen } from "../../lib/refusVorab1218.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const heute = (moment, aendern = (p) => p) => {
  const seed = heuteSeed(moment);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: moment === "vor" ? [] : seed.checkins });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  return renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeute {...aendern({ ...seed.props })} /></QueryClientProvider>);
};

describe("① un seul « Vor Ort »", () => {
  afterEach(() => _readFromFuerBank(null));
  const T = (h) => `2026-11-09T${h}:00.000Z`;
  it("le Plan parle quand il n'y a pas de Check-in, et le Check-in l'emporte sur un « unterwegs » d'avant lui", () => {
    expect(tagesStand({})).toBeNull();
    expect(tagesStand({ anw: { st: "vorort", ts: T("06:00") } })).toMatchObject({ st: "vorort", ts: T("06:00") });
    expect(tagesStand({ checkin: { am: T("06:00") } })).toMatchObject({ st: "vorort", ts: T("06:00") });
    expect(tagesStand({ anw: { st: "unterwegs", ts: T("05:00") }, checkin: { am: T("06:00") } }).st).toBe("vorort");
    expect(tagesStand({ anw: { st: "unterwegs", ts: T("07:00") }, checkin: { am: T("06:00") } }).st).toBe("unterwegs");
    expect(tagesStand({ anw: { st: "feierabend", ts: T("15:00") }, checkin: { am: T("06:00") } }).st).toBe("feierabend");
    expect(tagesStand({ anw: { st: "quatsch" } })).toBeNull();
  });
  it("la présence d'un autre ne devient pas la mienne ; un autre compte ne lit pas la copie du précédent (clé an, comme en production)", () => {
    _readFromFuerBank({ "zeitbefund:anwesen_folgt_person_1121": "an" });
    const anw = { "KW46_0_0_1": { st: "vorort", ts: T("06:00"), name: "Anna Probe", maId: "a" } };
    expect(anwesenZeile(anw, { id: "KW46_0_0_1", name: "Anna Probe", maId: "a" })).toBeTruthy();
    expect(anwesenZeile(anw, { id: "KW46_0_0_1", name: "Bodo Muster", maId: "b" })).toBeNull();
    expect(anwesenDerSchicht(anw, { weekTag: "KW46", block: 0, tag: 0, name: "Anna Probe" })).toBeTruthy();
    expect(anwesenDerSchicht({ "KW46_0_0_1": { st: "vorort", name: "Anna Probe", von: "sakra" } }, { weekTag: "KW46", block: 0, tag: 0, name: "Anna Probe" })).toBeNull();
    anwesenMerken("a", anw);
    expect(anwesenGemerkt("a")).toBe(anw); expect(anwesenGemerkt("b")).toBeNull();
  });
  it("Heute ne redemande pas « Ich bin vor Ort » après le « Vor Ort » du Plan", () => {
    const mit = (st) => heute("vor", (p) => ({ ...p, q: { ...p.q, anwesen: { s5: { st, ts: "2026-11-09T05:30:00.000Z", name: p.q.me.name, maId: p.q.me.id } } } }));
    expect(heute("vor")).toContain('data-anker="heute.checkin"');
    expect(mit("vorort")).toContain('data-anker="heute.checkin.plan"'); expect(mit("vorort")).not.toContain("Ich bin vor Ort");
    expect(mit("feierabend")).toContain("Feierabend");
    expect(mit("unterwegs")).toContain('data-anker="heute.checkin"');
  });
});

const leer = () => Array.from({ length: 7 }, () => ({}));
const woche = (tag, monday, tage) => ({ tag, monday, blocks: [{
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? "Baustelle Nord" : "")),
  days: leer().map((x, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", kunde: "Kunde Erfunden" } : x)),
  pers: [{ perDay: leer().map((x, d) => (tage.includes(d) ? { gemeldet: "Anna Probe", maId: "a", funktion: "100 SI" } : x)) }] }] });
const DATA = { weeks: [woche("21.12-27.12.26", "2026-12-21T00:00:00.000Z", [3]), woche("28.12-03.01.27", "2026-12-28T00:00:00.000Z", [0, 1])],
  stammdaten: { mitarbeiter: [{ id: "a", name: "Anna Probe" }] } };
const JETZT = new Date("2026-12-23T08:00:00.000Z");
const nein = { "28.12-03.01.27_anna probe": { schichten: { "b0:t0:p0": { st: "abgelehnt", ts: "2026-12-22T08:00:00.000Z", v: null } } } };

describe("② ③ refusé n'attend plus ; les semaines suivantes sont nommées", () => {
  afterEach(() => setBestaetigungsTor(null));
  it("KW 53 : 2 Schichten attendent ; un refus en enlève une ; la semaine ouverte n'est pas répétée", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    const f = (wi) => offeneAndereWochen({ data: DATA, name: "Anna Probe", maId: "a", wi, jetzt: JETZT });
    expect(f(0)).toEqual([{ wi: 1, kw: 53, n: 2 }]);
    expect(f(1)).toEqual([{ wi: 0, kw: 52, n: 1 }]);
    setBestaetigungsTor({ conf: {}, conf2: nein, ab: "2026-08-04" });
    expect(abgelehnteSchichten(DATA, naechsteSchichtenVon(DATA, "Anna Probe", "a", JETZT)).size).toBe(1);
    expect(f(0)).toEqual([{ wi: 1, kw: 53, n: 1 }]);
  });
  it("porte non chargée : aucun refus inventé ; plan non lu : aucune ligne", () => {
    setBestaetigungsTor(null);
    expect(abgelehnteSchichten(DATA, [{ wi: 0, id: "x" }]).size).toBe(0);
    expect(offeneAndereWochen({ data: null, name: "Anna Probe" })).toEqual([]);
  });
});

describe("④ « Kann nicht » laisse une trace", () => {
  const m = { from: "ma", maId: "a", text: "✋ ABSAGE · Baustelle Nord · Donnerstag 24.12.: krank", ts: "2026-12-23T08:00:00.000Z" };
  const f = (x) => absageOffen({ msgs: [m], maId: "a", baustelle: "Baustelle Nord", tagText: "24.12.", ...x });
  it("visible tant que rien n'a suivi ; tombe quand la Schicht est confirmée après ; ni l'autre jour ni l'autre personne", () => {
    expect(f()).toBe(m);
    expect(f({ bst: { st: "bestaetigt", ts: "2026-12-22T08:00:00.000Z" } })).toBe(m);
    expect(f({ bst: { st: "bestaetigt", ts: "2026-12-23T09:00:00.000Z" } })).toBeNull();
    expect(f({ tagText: "25.12." })).toBeNull(); expect(f({ maId: "b" })).toBeNull(); expect(f({ msgs: null })).toBeNull();
  });
  it("MaPlan reçoit les messages et les passe au Plan (sinon la trace n'a pas de source)", () => {
    const q = lies("../../modules/ma/MaPlan.jsx");
    expect(q).toMatch(/export function MaPlan\(\{[^}]*\bmsgs=null,setMsgs/); expect(q).toContain("sendProblem,msgs,setMsgs");
  });
});

describe("⑤ une pièce encore valable « läuft bald ab »", () => {
  const phrase = (bis) => beifahrerMitarbeiter({ data: { antraege: [] }, welt: { file: { gelesen: true, eintraege: [] } }, person: { name: "Anna Probe" }, tab: "heute", jetzt: JETZT,
    vorschau: { dossiers: [{ person: { name: "Anna Probe", maId: "a" }, stueck: { name: "G25", stand: ABLAUF_STAND.ABGELAUFEN, befristet: true, gueltigBis: bis } }] } }).find((x) => x.dimension === "vorschau").text;
  it("jusqu'à aujourd'hui compris : bald ; hier, ou date inconnue : abgelaufen", () => {
    expect(phrase("2026-12-29")).toBe(BEIFAHRER_TEXT.VORSCHAU_BALD); expect(phrase("2026-12-23")).toBe(BEIFAHRER_TEXT.VORSCHAU_BALD);
    expect(phrase("2026-12-22")).toBe(BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN); expect(phrase("")).toBe(BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN);
  });
});

describe("⑥ ⑦ ⑧ ⑩ les mots de Heute et des questions", () => {
  it("⑥ « Treffpunkt » une fois", () => {
    expect(treffpunktOhneWort("Treffpunkt Bahnhof")).toBe("Bahnhof"); expect(treffpunktOhneWort("Treffpunkt: Tor 2")).toBe("Tor 2");
    expect(treffpunktOhneWort("Parkplatz")).toBe("Parkplatz"); expect(treffpunktOhneWort("Treffpunkt")).toBe("Treffpunkt"); expect(treffpunktOhneWort(null)).toBe("");
  });
  it("⑦ la Frist de « Ich komme? »", () => {
    const z = new Date(2026, 11, 23, 5, 40);
    expect(fgFrist({ datum: "2026-12-23", abfahrtZeit: "07:00" }, z)).toBe("bis 07:00");
    expect(fgFrist({ datum: "2026-12-24", abfahrtZeit: "07:00" }, z)).toBe("bis heute Abend");
    expect(fgFrist({ datum: "2026-12-23" }, z)).toBe("bis heute Abend"); expect(fgFrist({ datum: "2026-12-23", abfahrtZeit: "05:00" }, z)).toBe("bis heute Abend");
  });
  it("⑧ aucun document : « Alles unterschrieben » n'est pas dit", () => {
    const h = heute("nach", (p) => ({ ...p, zurUnterschrift: { gemessen: true, liste: [] } }));
    expect(h).not.toContain("Alles unterschrieben");
  });
  it("⑩ plus de date 2026-12-23 dans les questions de la Fahrgemeinschaft", () => {
    const q = lies("../../modules/maDesign2/plan/planGesten.js");
    expect(q).not.toMatch(/\$\{f\.fg\.datum \|\| ""\}/); expect(q.match(/tagDeutsch\(f\.fg\.datum\)/g)).toHaveLength(2);
  });
});

describe("⑨ bautagebuch_liste attend les droits", () => {
  afterEach(() => _refusVorabSetzen(null));
  it("droits pas encore lus : aucun appel ; droits lus et « non » : refusé sans appel, donc sans 403", async () => {
    let gelesen = false, rufe = 0; const pausen = [];
    _refusVorabSetzen({ an: () => true, akteur: () => ({ drole: "mitarbeiter", maId: "a" }), karte: () => ({ "doku:bautagebuch": "an" }), rollen: () => ["einsatzleiter"], geladen: () => gelesen,
      schlafen: async (ms) => { pausen.push(ms); if (pausen.length === 2) gelesen = true; } });
    await expect(vorabRuf("bautagebuch_liste", REGEL.BAUTAGEBUCH, async () => { rufe += 1; return []; }, { warten: true })).rejects.toMatchObject({ code: "42501" });
    expect(rufe).toBe(0); expect(pausen.length).toBe(2);
    expect(lies("../../modules/bautagebuch/repository.js")).toMatch(/vorabRuf\("bautagebuch_liste"[^\n]*\{ warten: true \}\)/);
  });
});
