// MA-3 (24.12.2026) — Les réponses de la personne dites à Wily : une carte, un « Ja », la même porte que le bouton.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const S = vi.hoisted(() => ({ st: {}, antw: [], glocke: [], fg: [], fgRuf: [], tausch: [] }));
vi.mock("../../modules/bestaetigung/befehle.js", () => ({ schichtBestaetigen: vi.fn(async (a) => { S.antw.push(a); S.st[a.einsatz.id] = a.status; return { auswirkungen: [] }; }), antwortProjektion: () => null }));
vi.mock("../../modules/bestaetigung/repository.js", async (o) => ({ ...(await o()), bestaetigungRepository: { list: async () => ({}) } }));
vi.mock("../../modules/bestaetigung/logic.js", async (o) => ({ ...(await o()), wochenStatus: () => new Map(Object.entries(S.st).map(([k, st]) => [k, { st }])) }));
vi.mock("../../modules/notifications/maMeldung.js", async (o) => ({ ...(await o()), maMeldungSenden: vi.fn(async (_r, art, x) => { S.glocke.push({ art, ...x }); return true; }) }));
vi.mock("../../modules/fahrgemeinschaft/repository.js", async (o) => { const ruf = (n) => vi.fn(async (...a) => { S.fgRuf.push([n, ...a]); }); return { ...(await o()), fahrgemeinschaftenRepository: { liste: async () => S.fg, empfangBestaetigen: ruf("ja"), mitfahrtAbsagen: ruf("nein"), empfangZurueckziehen: ruf("zurueck") }, fgProblemRepository: { melden: ruf("problem") } }; });
vi.mock("../../modules/maTeamB1/teamLeser.js", () => ({ teamLeser: () => ({ antraege: async () => ({ antraege: S.tausch }) }) }));
vi.mock("../../modules/antraege/repository.js", async (o) => ({ ...(await o()), sonstigeAntraegeRepository: { tauschKollegeAntwort: vi.fn(async (a) => { S.fgRuf.push(["tausch", a]); }) } }));
vi.mock("../../lib/woche.js", async (o) => { const w = await o(); return { ...w, weekEinsaetze: (x) => (x && x.test ? x.test : w.weekEinsaetze(x)) }; });
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { bueroBefehl, bueroLesen, mitBueroTueren } from "../../modules/assistent/handelnBuero.js"; import { auftragAusfuehren } from "../../lib/assistent/auftragLauf.js"; import { maGeste } from "../../modules/assistent/voll1224/ma.js"; import { grundAus } from "../../modules/assistent/voll1224/ma4.js"; import { kannWarten } from "../../modules/assistent/jaWarten1224.js"; import { absageOffen, dochGemeldet } from "../../modules/maHeute/tagesStand.js";

const E = (id, tag, ort) => ({ id, sid: `s-${id}`, tag, pi: 0, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", name: "Max Muster", maId: "m1", baustelle: ort, block: 0, net: 450, funktion: "150 SA", status: "Bestätigt" });
const PLAN = [E("mi", 2, "Hanau"), E("do", 3, "Hanau"), E("fr", 4, "Fulda")]; const JETZT = new Date("2027-01-06T17:00:00Z");   // mercredi soir : reste jeudi et vendredi
let K, msgs, frei; const welt = () => ({ ma: { weeks: K.data.weeks, stamm: [], name: "Max Muster", maId: "m1", nurLesen: false, antraege: [], ist: {}, anwesen: {}, material: {}, frei: () => frei, fehlt: () => false } });
const lesen = { maBestaetigung: async () => new Map([["KW01", new Map(Object.entries(S.st).map(([k, st]) => [k, { st }]))]]) };
const karte = (satz) => { const k = { drole: null, person: { name: "Max Muster", maId: "m1" } }, b = bueroBefehl(satz, { welt: welt(), kontext: k, jetzt: JETZT }); return b && bueroLesen(b, { welt: welt(), kontext: k, jetzt: JETZT, lesen }); };
const lauf = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Max Muster" }, tueren: mitBueroTueren({ maKern: K }) }); const text = (b) => JSON.stringify([b.pruefungen, b.entwurf]);
beforeEach(() => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); Object.assign(S, { st: {}, antw: [], glocke: [], fg: [], fgRuf: [], tausch: [] }); msgs = []; frei = true;
  K = { name: "Max Muster", me: { id: "m1", name: "Max Muster" }, nurLesen: false, setConf: () => {}, setMsgs: vi.fn(async (f) => { msgs = f(msgs); return true; }), data: { stammdaten: {}, weeks: [{ tag: "KW01", monday: "2027-01-04", blocks: [{ titles: ["Hanau"], persons: [] }], test: PLAN }] } }; });
afterAll(() => { schalterLeserSetzen(null); vi.restoreAllMocks(); });

describe("la phrase devient le bon geste", () => {
  it.each([["Ich bin nicht krank und komme nicht", "ma_absage"], ["Ich möchte die Schicht absagen", "ma_absage"], ["Ich kann morgen nicht, mein Kind ist krank", "ma_absage"], ["Ich muss morgen absagen, weil ich zum Arzt muss", "ma_absage"], ["Ich lehne die Schicht am Freitag ab: zu weit", "ma_absage"], ["Sorry, ich schaffe es morgen nicht: Termin", "ma_absage"],
    ["Ich weiß noch nicht, ob ich morgen kommen kann", "ma_unsicher"], ["Ich bin mir noch nicht sicher, ob ich komme", "ma_unsicher"], ["Vielleicht komme ich morgen", "ma_unsicher"], ["Ich komme morgen doch", "ma_doch"], ["Ich kann morgen doch arbeiten", "ma_doch"],
    ["Ich fahre morgen mit", "ma_fahrt_ja"], ["Ich fahre morgen nicht mit", "ma_fahrt_nein"], ["Ich fahre morgen selbst", "ma_fahrt_nein"], ["Problem mit der Fahrt morgen: Treffpunkt gesperrt", "ma_fahrt_problem"], ["Der Fahrer kommt nicht", "ma_fahrt_problem"], ["Ich nehme den Tausch an", "ma_tausch_ja"], ["Ich lehne den Tausch ab, weil ich arbeite", "ma_tausch_nein"], ["Ich bestätige die ganze Woche", "ma_ja"]])("%s", (s, id) => expect((maGeste(s) || {}).id).toBe(id));
  it.each([["Ich kann nicht kommen, ich bin krank", "ma_krank"], ["Ich möchte die Schicht am Montag mit Eva Probe tauschen, weil ich zum Arzt muss", "ma_tausch"], ["Ich komme eine Stunde später", "ma_spaeter"], ["Ich möchte Urlaub vom 1. bis 5. Februar", "ma_urlaub"], ["Ich komme morgen", "ma_ja"]])("l'autre geste reste : %s", (s, id) => expect((maGeste(s) || {}).id).toBe(id));
  it.each(["Ich komme morgen nicht", "Ich kann morgen nicht kommen", "Kann ich morgen nicht kommen?", "Ich kann meine Stunden nicht sehen", "Ich kann die App nicht öffnen", "Fahre ich morgen mit?", "Wer fährt morgen mit?"])("pas un ordre : %s", (s) => expect(maGeste(s)).toBeNull());
  it.each([["Ich kann morgen nicht, mein Kind ist krank", "Mein Kind ist krank"], ["Ich kann morgen nicht kommen weil ich zum Arzt muss.", "Weil ich zum Arzt muss"], ["Ich weiß nicht, ob ich komme", ""], ["Ich komme morgen nicht", ""]])("le motif de « %s »", (s, g) => expect(grundAus(s)).toBe(g));
});

describe("absagen", () => {
  it("sans motif : demandé, rien ne part", async () => { const b = await karte("Ich möchte die Schicht morgen absagen"); expect(b.blockiert).toBe(true); expect(text(b)).toContain("Warum kannst du nicht?"); });
  it("sans réponse encore : la Schicht passe sur « abgelehnt » avec le motif", async () => { const b = await karte("Ich kann morgen nicht kommen, weil ich zum Arzt muss"); expect(text(b)).toContain("Hanau"); expect(kannWarten(b.auftrag)).toBe(true); expect((await lauf(b)).ok).toBe(true); expect(S.antw[0]).toMatchObject({ status: "abgelehnt", grund: "Weil ich zum Arzt muss", einsatz: { id: "do" } }); expect(msgs).toEqual([]); });
  it("déjà confirmée : le mot « ✋ ABSAGE » que Heute et Plan relisent, une cloche, une seule fois", async () => {
    S.st.do = "bestaetigt"; const b = await karte("Ich kann morgen nicht: Arzttermin"); expect((await lauf(b)).ok).toBe(true); expect(S.antw).toEqual([]); expect(msgs).toHaveLength(1); expect(msgs[0].text).toMatch(/^✋ ABSAGE · Hanau · Donnerstag 07\.01\..*: Arzttermin$/u); expect(S.glocke[0].art).toBe("absage");
    const tagText = msgs[0].text.split(":")[0].split(" ").at(-1); expect(absageOffen({ msgs, maId: "m1", baustelle: "Hanau", tagText })).toBeTruthy(); await lauf(b); expect(msgs).toHaveLength(1);
    expect((await lauf(await karte("Ich komme morgen doch"))).ok).toBe(true); expect(dochGemeldet({ msgs, maId: "m1", baustelle: "Hanau", tagText })).toBeTruthy(); expect(absageOffen({ msgs, maId: "m1", baustelle: "Hanau", tagText })).toBeNull();
  });
  it("deux jours dits : deux Schichten ; un jour sans Schicht : dit ; déjà abgelehnt : dit", async () => {
    expect((await karte("Ich kann diese Woche nicht arbeiten, weil ich umziehe")).auftrag.schritte).toHaveLength(2); expect(text(await karte("Ich kann am Samstag nicht arbeiten, weil ich umziehe"))).toContain("steht keine Schicht von dir"); S.st.do = "abgelehnt"; expect(text(await karte("Ich kann morgen nicht: Arzt"))).toContain("schon abgelehnt");
  });
  it("noch unsicher", async () => { const b = await karte("Ich weiß noch nicht, ob ich morgen kommen kann"); expect((await lauf(b)).ok).toBe(true); expect(S.antw[0].status).toBe("pendeln"); expect(text(await karte("Ich weiß noch nicht, ob ich morgen kommen kann"))).toContain("schon so"); });
});

describe("la Mitfahrt et le Tausch", () => {
  const FG = { id: "f1", datum: "2027-01-07", baustelle: "Hanau", status: "Bestätigt", fahrer: { maId: "m2", name: "Eva Probe" }, mitfahrer: [{ maId: "m1", name: "Max Muster" }] };
  it("je viens, je ne viens pas, un problème ; sans Fahrt : dit", async () => {
    expect(text(await karte("Ich fahre morgen mit"))).toContain("keine Fahrgemeinschaft"); S.fg = [FG]; const b = await karte("Ich fahre morgen mit"); expect(text(b)).toContain("Eva Probe"); expect((await lauf(b)).ok).toBe(true); expect(S.fgRuf[0].slice(0, 3)).toEqual(["ja", "f1", { maId: "m1", name: "Max Muster" }]);
    expect(text(await karte("Ich fahre morgen nicht mit"))).toContain("Warum fährst du nicht mit?"); expect((await lauf(await karte("Ich fahre morgen nicht mit, weil ich selbst fahre"))).ok).toBe(true); expect(S.fgRuf[1][3]).toBe("Weil ich selbst fahre");
    expect((await lauf(await karte("Problem mit der Fahrt morgen: Treffpunkt gesperrt"))).ok).toBe(true); expect(S.fgRuf[2][1].text).toContain("Treffpunkt gesperrt"); S.fg = [{ ...FG, empfangen: { m1: "x" } }]; expect(text(await karte("Ich fahre morgen mit"))).toContain("schon bestätigt");
  });
  it("sans Fahrt, le chauffeur en panne : le mot part à la Disposition", async () => { const b = await karte("Ich kann morgen nicht fahren, mein Auto ist kaputt"); expect((await lauf(b)).ok).toBe(true); expect(msgs[0].text).toContain("mein Auto ist kaputt"); });
  it("Tausch : oui, non avec un motif", async () => {
    expect(text(await karte("Ich nehme den Tausch an"))).toContain("Kein Kollege wartet"); S.tausch = [{ id: "t1", typ: "tausch", status: "kollege", zielMitarbeiterId: "m1", name: "Eva Probe", schichtRef: { label: "Fr Fulda" }, grund: "Arzt" }];
    const b = await karte("Ich nehme den Tausch an"); expect(text(b)).toContain("Fulda"); expect((await lauf(b)).ok).toBe(true); expect(S.fgRuf[0][1]).toMatchObject({ id: "t1", antwort: "ja", mitarbeiterId: "m1" }); expect(text(await karte("Ich lehne den Tausch ab"))).toContain("Warum geht es nicht?");
    expect((await lauf(await karte("Ich lehne den Tausch ab, weil ich selbst arbeite"))).ok).toBe(true); expect(S.fgRuf[1][1]).toMatchObject({ antwort: "nein", grund: "Weil ich selbst arbeite" });
  });
  it("dans l'app d'une autre personne, rien n'est écrit", async () => { K.nurLesen = true; S.fg = [FG]; const b = await karte("Ich fahre morgen mit"); expect((await lauf(b)).ok).toBe(false); expect(S.fgRuf).toEqual([]); });
});
