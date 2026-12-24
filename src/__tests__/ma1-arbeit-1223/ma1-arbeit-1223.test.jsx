// ============================================================
//  MA-1 · 23.12.2026 — « MEINE ARBEIT » : ce que le Mitarbeiter lit est vrai.
//  Chaque cas a été vu dans l'app montée (360 px, monde inventé) avant d'être écrit ici ; chacun est ROUGE sans sa correction.
//   ① Heute, Team et Plan partagent un seul « Vor Ort » ;  ② une Schicht refusée n'attend plus de réponse ;
//   ③ les semaines suivantes qui attendent sont nommées ;  ④ « Kann nicht » laisse une trace, et elle tombe quand c'est réglé ;
//   ⑤ une pièce valable aujourd'hui n'« ist » pas « abgelaufen » ;  ⑥ « Treffpunkt » une seule fois ;
//   ⑦ « Ich komme? » : une voiture de 07:00 n'attend pas « heute Abend » ;  ⑧ sans document, pas de « Alles unterschrieben » ;
//   ⑨ un Mitarbeiter ne demande pas bautagebuch_liste ;  ⑩ une date de question en TT.MM.JJJJ.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../../modules/ma-design/MaHeute.jsx";
import { heuteSeed } from "../../modules/ma-design/vorschau/heuteSeed.js";
import { tagesStand, anwesenZeile, anwesenDerSchicht, anwesenMerken, anwesenGemerkt, absageOffen } from "../../modules/maHeute/tagesStand.js";
import { beiDirRechnen } from "../../modules/zwillingMa/beiDir1222.js";
import { nachtLaeuft, laeuftWort, rechtsErste } from "../../modules/maDesign2/plan/vorbei.js"; import { praesenz } from "../../modules/maDesign2/plan/planGesten.js";
import { offeneAndereWochen } from "../../modules/maDesign2/plan/andereWochen.js";
import { abgelehnteSchichten, lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { beifahrerMitarbeiter, BEIFAHRER_TEXT } from "../../lib/smart/beifahrerMitarbeiter.js";
import { ABLAUF_STAND } from "../../lib/vorschauAblauf.js";
import { treffpunktOhneWort } from "../../lib/treffpunkt.js";
import { fgOffen } from "../../modules/maHeute/logic.js";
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
    expect(f(0)).toMatchObject([{ wi: 1, kw: 53, n: 2 }]);
    expect(f(1)).toMatchObject([{ wi: 0, kw: 52, n: 1 }]);
    setBestaetigungsTor({ conf: {}, conf2: nein, ab: "2026-08-04" });
    expect(abgelehnteSchichten(DATA, naechsteSchichtenVon(DATA, "Anna Probe", "a", JETZT)).size).toBe(1);
    expect(f(0)).toMatchObject([{ wi: 1, kw: 53, n: 1 }]);
  });
  it("la liste que lit Josan : une Schicht refusée n'est plus « Deine Zusage fehlt » (Z3, 24.12)", () => {
    const f = (conf2) => { setBestaetigungsTor({ conf: {}, conf2, ab: "2026-08-04" }); return lageMitarbeiter({ data: DATA, person: { name: "Anna Probe", maId: "a" }, jetzt: JETZT }).schichten.map((x) => [x.tag, x.unbestaetigt]); };
    expect(f({})).toContainEqual(["2026-12-28", true]);
    expect(f(nein)).toContainEqual(["2026-12-28", false]); expect(f(nein)).toContainEqual(["2026-12-29", true]);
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
  const phrase = (bis) => beifahrerMitarbeiter({ data: { antraege: [] }, welt: { file: { gelesen: true, eintraege: [] } }, person: { name: "Anna Probe" }, tab: "heute",
    vorschau: { horizont: { von: "2026-12-23" }, dossiers: [{ person: { name: "Anna Probe", maId: "a" }, stueck: { name: "G25", stand: ABLAUF_STAND.ABGELAUFEN, befristet: true, gueltigBis: bis } }] } }).find((x) => x.dimension === "vorschau").text;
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

describe("⑨ un Mitarbeiter ne demande pas la liste du bureau (bautagebuch_liste)", () => {
  afterEach(() => _refusVorabSetzen(null));
  const frage = async (akteur) => { let rufe = 0;
    _refusVorabSetzen({ an: () => true, akteur: () => akteur, karte: () => ({ "doku:bautagebuch": "an" }), rollen: () => null, geladen: () => false });
    const r = await vorabRuf("bautagebuch_liste", REGEL.BAUTAGEBUCH, async () => { rufe += 1; return []; }).then(() => "gelesen", (e) => e.code);
    return [r, rufe]; };
  it("droits jamais chargés chez lui : refusé sans appel, donc sans 403 ; le bureau demande comme avant", async () => {
    expect(await frage({ drole: "mitarbeiter", maId: "a" })).toEqual(["42501", 0]);
    expect(await frage({ drole: "einsatzleiter" })).toEqual(["gelesen", 1]); expect(await frage(null)).toEqual(["gelesen", 1]);
  });
});

describe("⑪ ⑫ la nuit après minuit, et « Feierabend » refusé alors que « Vor Ort » est affiché", () => {
  const W = { monday: "2026-12-21T00:00:00.000Z" }, e = { id: "x", tag: 2, uhrzeit: "22:00-06:00", von: "22:00", bis: "06:00", wirk: { zaehlt: true } };
  it("⑪ jeudi 01:30, la Nachtschicht de mercredi « läuft » ; jeudi 08:00 non ; mercredi 22:30, c'est « heute »", () => {
    expect(nachtLaeuft(e, W, new Date(2026, 11, 24, 1, 30))).toBe(true); expect(nachtLaeuft(e, W, new Date(2026, 11, 24, 8, 0))).toBe(false);
    expect(nachtLaeuft(e, W, new Date(2026, 11, 23, 22, 30))).toBe(false);
    expect(laeuftWort("bestätigt", true)).toBe("läuft · bestätigt"); expect(laeuftWort("bestätigt", false)).toBe("bestätigt"); expect(laeuftWort("offen", true)).toBe("offen");
  });
  it("⑪b grand écran, sans choix : une réponse attendue d'abord, puis la nuit en cours, puis aujourd'hui, puis la première", () => {
    const k = [{ id: "mo" }, { id: "mi" }, { id: "do" }, { id: "fr" }], w = (id) => (x) => x.id === id;
    expect(rechtsErste(k, { wartet: w("fr"), laeuft: w("mi"), heute: w("do") }).id).toBe("fr"); expect(rechtsErste(k, { wartet: w(""), laeuft: w("mi"), heute: w("do") }).id).toBe("mi");
    expect(rechtsErste(k, { wartet: w(""), laeuft: w(""), heute: w("do") }).id).toBe("do"); expect(rechtsErste(k, { wartet: w(""), laeuft: w(""), heute: w("") }).id).toBe("mo");
    expect(rechtsErste([], { wartet: w(""), laeuft: w(""), heute: w("") })).toBe(null);
  });
  it("⑫ le geste qui manque est dit ; sans « Vor Ort » à l'écran, la phrase d'avant ; rien d'autre n'est écrit au serveur", async () => {
    const lauf = async (anw) => { const worte = [], rufe = [];
      await praesenz({ e: { ...e, baustelle: "Baustelle Nord", block: 0, pi: 0 }, s: "feierabend", week: { ...W, tag: "21.12-27.12.26" }, me: { id: "a" }, name: "Anna Probe", mutiereAnwesen: async () => {}, toast: (t) => worte.push(t), anw,
        statusMelden: async (x) => { rufe.push(x.status); return { ok: false, fehler: "Bitte zuerst „vor Ort“ melden." }; } });
      return [worte.join(), rufe]; };
    expect((await lauf({ st: "vorort", ts: "2026-12-23T21:00:00.000Z", von: "sakra" }))).toEqual(["„Vor Ort“ hat dein Team gemeldet. Tippe bitte einmal selbst auf „Vor Ort“, danach auf „Feierabend“.", ["feierabend"]]);
    expect((await lauf(null))[0]).toBe("Bitte zuerst „vor Ort“ melden.");
  });
});

describe("⑬ « Ich komme? » : le conducteur aussi, et il peut répondre (24.12., comme le 22.12.)", () => {
  it("la question part avec sa réponse ; ses passagers gardent la leur jusqu'à leur réponse", () => {
    const f = { id: "f", status: "Bestätigt", datum: "2026-12-24", fahrer: { maId: "a", name: "Anna Probe" }, mitfahrer: [{ maId: "b", name: "Bodo Muster" }] };
    expect(fgOffen([f], { maId: "a", name: "Anna Probe", heuteIso: "2026-12-23" })).toHaveLength(1);
    expect(fgOffen([{ ...f, empfangen: { a: "2026-12-23T08:00:00Z" } }], { maId: "a", name: "Anna Probe", heuteIso: "2026-12-23" })).toEqual([]);
    expect(readFileSync(new URL("../../modules/ma-profil/ProfilMaquette.jsx", import.meta.url), "utf8")).toContain('data-anker="ma-profil-fg-fahrer-komme"');
    expect(fgOffen([f], { maId: "b", name: "Bodo Muster", heuteIso: "2026-12-23" })).toHaveLength(1);
    expect(fgOffen([{ ...f, empfangen: { b: "2026-12-23T08:00:00Z" } }], { maId: "b", name: "Bodo Muster", heuteIso: "2026-12-23" })).toEqual([]);
  });
});

describe("« Ist-Zeit eintragen » dans « Alles, was über dich läuft » ouvre CETTE Schicht", () => {
  const f = { id: "ist:x", bereich: "zeiten", am: "ma", detail: "18.12.2026", geste: { text: "Ist-Zeit eintragen", ziel: { tab: "plan", schicht: { weekTag: "14.12-20.12.26", id: "x" } } } };
  it("Heute dépose la porte d'une Schicht avec sa liste ; sans porte, rien de plus", () => {
    const auf = vi.fn(), r = beiDirRechnen({ aufgaben: [], faeden: [f], tueren: { schicht: auf } });
    r.schicht(f.geste.ziel.schicht); expect(auf).toHaveBeenCalledWith(f.geste.ziel.schicht);
    expect("schicht" in beiDirRechnen({ aufgaben: [], faeden: [f] })).toBe(false);
  });
  it("l'ancienne vue passe par cette porte, et seulement pour la personne à l'écran", () => {
    const q = readFileSync(new URL("../../modules/zwillingMa/ZwillingMaAnsicht.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/da = z && aktiv && person === meId && st \? st : null/); expect(q).toMatch(/if \(auf\) nachRueck\(auf\); else geheZu\(z\)/);
  });
});
