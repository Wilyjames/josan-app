// JOSAN HANDELN 12 (24.12.2026) — les ordres du Mitarbeiter : la phrase, la carte, le « Ja », le retour. Noms inventés ; rien n'est écrit dans une vraie base.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const S = vi.hoisted(() => ({ bst: [], sende: [], log: [], nk: [], zurueck: [], beleg: [] }));
vi.mock("../../modules/bestaetigung/befehle.js", () => ({ schichtBestaetigen: async (a) => { S.bst.push([a.einsatz.id, a.status, a.grund]); return { auswirkungen: [] }; }, antwortProjektion: (_, e) => [true, e.name] }));
vi.mock("../../modules/bestaetigung/repository.js", () => ({ bestaetigungRepository: { list: async () => ({ conf: {}, conf2: {} }) } }));   // MA-1 24.12 : la porte relit la réponse avant « Ausgeführt »
vi.mock("../../modules/bestaetigung/logic.js", async (o) => ({ ...(await o()), wochenStatus: () => new Map(S.bst.map(([id, st]) => [id, { st }])) }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async (m) => S.sende.push(m) } }));
vi.mock("../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async (x) => S.log.push(x) }));
vi.mock("../../lib/audit/nichtkonformitaeten.js", async (o) => ({ ...(await o()), nichtkonformitaetenRepository: { erfassen: async (a) => { S.nk.push(a); return { art: "erfasst", nichtkonformitaet: { id: "NK-1" } }; } } }));
vi.mock("../../modules/abwesenheit/repository.js", () => ({ zeilenSchreiber: () => () => true, abwesenheitTor: { zurueckziehen: async (a) => { S.zurueck.push(a); return { ok: true, antrag: { id: a.id } }; } } }));
vi.mock("../../modules/abwesenheit/rueckzugGlocke.js", () => ({ rueckzugMelden: () => {} }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { bueroBefehl, bueroLesen, mitBueroTueren } from "../../modules/assistent/handelnBuero.js"; import { auftragAusfuehren, rueckgaengigAusfuehren } from "../../lib/assistent/auftragLauf.js";
import { vorleseSatz, VORLESEN, MA_LESEN } from "../../modules/assistent/voll1224/ma.js"; import { maSatzAufDeutsch } from "../../lib/assistent/handelnSprachen.js"; import { weekEinsaetze } from "../../lib/woche.js"; import { maFrageArt } from "../../modules/assistent/maHeute.js";
import { SMART_KATALOG } from "../../lib/smart/katalog.js"; import * as ABW from "../../modules/abwesenheit/logic.js"; import * as ZB from "../../modules/zeitbefund/zeiterfassung.js";

const JETZT = new Date("2027-01-06T10:00:00Z");   // mercredi
const WOCHE = { tag: "KW01", monday: "2027-01-04", blocks: [{ titles: ["Hanau"], persons: [] }] };
const AN = { "josan:zwilling_eins_1223": "an" };
let ist, K;
const E = (id, tag, von, bis, ort = "Hanau", block = 0) => ({ id, sid: `s-${id}`, tag, von, bis, uhrzeit: `${von}-${bis}`, name: "Max Muster", maId: "m1", baustelle: ort, block, net: 450, funktion: "Sipo", status: "Bestätigt" });
vi.mock("../../lib/woche.js", async (o) => { const w = await o(); return { ...w, weekEinsaetze: (x) => (x && x.test ? x.test : w.weekEinsaetze(x)) }; });
const welt = (p = {}) => ({ ma: { weeks: K.data.weeks, name: "Max Muster", maId: "m1", nurLesen: false, antraege: [], ist, material: { "KW01|0": [{ name: "Signalhorn", artikelId: "a1", menge: 1 }, { name: "Warnweste", artikelId: "a2", menge: 1 }] }, frei: () => true, fehlt: () => false, ...p } });
const lesen = (st = {}) => ({ maBestaetigung: async (l) => new Map(l.map((w) => [w.tag, new Map(Object.entries(st).map(([k, v]) => [k, { st: v }]))])), maIstRegel: async () => ZB, maMonatZu: async () => false, maAbwesenheit: async () => ABW, maTankoffen: async () => [{ transaktionId: "t1", datum: "2027-01-05", ort: "Hanau", baustellen: [] }] });
const kontext = { drole: null, person: { name: "Max Muster", maId: "m1" } };
const karte = async (satz, { w = welt(), l = lesen() } = {}) => { const b = bueroBefehl(satz, { welt: w, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt: w, kontext, jetzt: JETZT, lesen: l }); };
const ja = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Max Muster" }, tueren: mitBueroTueren({ maKern: K }) });
const zurueck = (l) => rueckgaengigAusfuehren(l, { akteur: { name: "Max Muster" }, tueren: mitBueroTueren({ maKern: K }) });
beforeEach(() => {
  schalterLeserSetzen(() => AN); for (const k of Object.keys(S)) S[k].length = 0; ist = {};
  K = { name: "Max Muster", me: { id: "m1", name: "Max Muster" }, nurLesen: false, data: { stammdaten: {}, weeks: [{ ...WOCHE, test: [E("mo", 0, "07:00", "15:00"), E("mi", 2, "06:00", "08:00"), E("do", 3, "07:00", "15:00"), E("fr", 4, "07:00", "15:00", "Fulda", 1), { ...E("x", 3, "07:00", "15:00"), name: "Eva Fremd", maId: "m2" }] }] },
    submit: vi.fn(async () => ({ ok: true })), setIst: vi.fn((f) => { ist = f(ist); return Promise.resolve(true); }), setConf: vi.fn(), material: { nichtErhaltenMelden: vi.fn(async () => ({ id: "ne1" })), nichtErhaltenZuruecknehmen: vi.fn(async () => ({})) }, dateiWaehlen: async () => [] };
});
afterAll(() => schalterLeserSetzen(null));

describe("les ordres du Mitarbeiter", () => {
  it("clé éteinte, ou sans l'app du Mitarbeiter : rien", () => { expect(bueroBefehl("Bestätige meine Schicht", { welt: {}, kontext, jetzt: JETZT })).toBe(null); schalterLeserSetzen(() => ({})); expect(bueroBefehl("Bestätige meine Schicht", { welt: welt(), kontext, jetzt: JETZT })).toBe(null); });
  it("chaque ordre du catalogue a son geste ; aucun n'est lu comme une question", () => {
    const l = SMART_KATALOG.filter((e) => /^ma-a[1-7]$/.test(e.id)); expect(l).toHaveLength(7);
    expect(l.map((e) => { const b = bueroBefehl(e.satz, { welt: welt(), kontext, jetzt: JETZT }); return [e.id, b && b.buero.id, maFrageArt(e.satz)]; })).toEqual([["ma-a1", "ma_ja", null], ["ma-a2", "ma_ist", null], ["ma-a3", "ma_beleg", null], ["ma-a4", "ma_urlaub", null], ["ma-a5", "ma_material", null], ["ma-a6", "ma_abweichung", null], ["ma-a7", "ma_krank", null]]);
    expect(maFrageArt("Lies mir meine Schicht vor.")).toBe("vorlesen"); expect(maFrageArt("Bestätige meine Woche")).toBe(null);
  });
  it("confirmer : la prochaine, un jour, la semaine ; jamais celle d'un autre ; et le retour", async () => {
    const b = await karte("Bestätige meine Schicht."); expect(b.blockiert).toBe(false); expect(b.auftrag.schritte.map((s) => s.args.sid)).toEqual(["do"]); expect(b.pruefungen.map((p) => p.text).join()).toContain("wartet noch 1 Schicht");
    expect((await karte("Bestätige meine Woche")).auftrag.schritte.map((s) => s.args.sid)).toEqual(["do", "fr"]); expect((await karte("Bestätige meine Schicht am Freitag")).auftrag.schritte.map((s) => s.args.sid)).toEqual(["fr"]);
    const l = await ja(b); expect(l.ok).toBe(true); expect(S.bst).toEqual([["do", "bestaetigt", null]]); expect(K.setConf).toHaveBeenCalled(); expect((await zurueck(l)).ok).toBe(true); expect(S.bst[1]).toEqual(["do", "pendeln", "Über Wily zurückgenommen"]);
    expect((await karte("Bestätige meine Schicht", { l: lesen({ do: "bestaetigt", fr: "bestaetigt" }) })).pruefungen.at(-1).text).toBe("Alles ist schon bestätigt."); expect((await karte("Bestätige meine Schicht", { w: welt({ frei: () => false }) })).pruefungen.at(-1).text).toContain("noch nicht an dich gesendet");
    expect((await karte("Bestätige meine Schicht", { l: { ...lesen(), maBestaetigung: async () => null } })).blockiert).toBe(true);
  });
  it("les heures : l'heure manque, le futur, puis le « Ja » et le retour", async () => {
    { const n = await karte("Ich habe heute von 22 bis 6 gearbeitet mit 45 Minuten Pause"); expect(n.entwurf.zeilen).toContainEqual(["Deine Zeit", "22:00 bis 06:00"]); expect(n.entwurf.zeilen).toContainEqual(["Pause", "zieht die App selbst ab"]); }   // MA-1 24.12 : die Nacht war « 22:00 bis 18:00 »
    expect((await karte("Melde meine Ist-Zeiten für heute.")).pruefungen.at(-1).text).toContain("Von wann bis wann"); expect((await karte("Melde meine Ist-Zeiten am Freitag: 7 bis 15 Uhr")).pruefungen.at(-1).text).toContain("noch vor dir");
    { const x = await karte("Melde meine Ist-Zeiten für heute: 6:00 bis 9:30, in Anderswo"); expect(x.pruefungen.at(-1).text).toMatch(/^Du sagst Anderswo, im Plan steht an diesem Tag Hanau\. Wo hast du gearbeitet\?$/u); expect(x.blockiert).toBe(true); expect(x.wahl.map((w) => w.text)).toEqual(["In Anderswo", "In Hanau, wie im Plan"]); expect((await karte(x.wahl[1].frage)).blockiert).toBe(false); _readFromFuerBank({ "zeit:nachmeldung_reklamation": "an" }); const y = await karte(x.wahl[0].frage); expect(y.buero.id).toBe("ma_tag_fehlt"); expect(y.blockiert, JSON.stringify(y.pruefungen)).toBe(false); _readFromFuerBank({}); expect(y.entwurf.zeilen).toContainEqual(["Baustelle", "Anderswo"]); expect(y.entwurf.zeilen).toContainEqual(["Stunden", "3:30"]); expect(y.pruefungen.map((p) => p.text).join()).toMatch(/Im Plan steht an diesem Tag .*Hanau/u); }   // Z0 26.12
    const b = await karte("Melde meine Ist-Zeiten für heute: 6:00 bis 9:30"); expect(b.entwurf.zeilen).toContainEqual(["Deine Zeit", "06:00 bis 09:30"]); const l = await ja(b); expect(l.ok).toBe(true); expect(ist.mi).toMatchObject({ von: "06:00", bis: "09:30", st: "offen", maId: "m1" });
    await vi.waitFor(() => expect(S.log.map((x) => x.aktion)).toContain("ist_gemeldet")); expect((await zurueck(l)).ok).toBe(true); expect(ist.mi).toBe(undefined);
    const l2 = await ja(await karte("Melde meine Ist-Zeiten für heute: 6:00 bis 9:30")); ist.mi.st = "ok"; const z = await zurueck(l2); expect(z.ok).toBe(false); expect(z.bericht[0].refus.text).toContain("schon geprüft"); expect(ist.mi.st).toBe("ok");
  });
  it("congé et maladie : `submit` de l'app, le même identifiant, puis le retrait", async () => {
    expect((await karte("Beantrage Urlaub für mehrere Tage.")).pruefungen.at(-1).text).toContain("Von wann bis wann"); const b = await karte("Beantrage Urlaub vom 11.01.2027 bis 15.01.2027"); const l = await ja(b); expect(l.ok).toBe(true);
    const [typ, p] = K.submit.mock.calls[0]; expect(typ).toBe("urlaub"); expect(p).toMatchObject({ von: "2027-01-11", bis: "2027-01-15", art: "Urlaub", detail: "Urlaub" }); expect((await zurueck(l)).ok).toBe(true); expect(S.zurueck[0]).toMatchObject({ id: p.entwurfId, wer: "Max Muster", maId: "m1" });
    const k = await karte("Sag der Dispo, dass ich krank bin."); expect(k.auftrag.schritte[0].args).toMatchObject({ typ: "krank", ab: "2027-01-06", bis: "2027-01-06" }); for (const [s, ab, bis] of [["Ich bin krank bis 30.1.", "2027-01-06", "2027-01-30"], ["Ich bin krank von 7.1. bis 9.1.", "2027-01-07", "2027-01-09"], ["Ich bin krank von Donnerstag bis Freitag", "2027-01-07", "2027-01-08"]]) expect((await karte(s)).auftrag.schritte[0].args).toMatchObject({ ab, bis }); expect((await karte("Ich bin krank bis Freitag")).auftrag.schritte[0].args).toMatchObject({ ab: "2027-01-06", bis: "2027-01-08" });
    expect((await karte("Melde mich krank", { w: welt({ antraege: [{ id: "a", typ: "krank", name: "Max Muster", von: "2027-01-05", bis: "2027-01-07", status: "eingereicht" }] }) })).blockiert).toBe(true);
    K.submit = async () => ({ ok: false, fehler: "Nicht gespeichert" }); const f = await ja(await karte("Melde mich krank")); expect(f.ok).toBe(false); expect(f.bericht[0].refus.text).toBe("Nicht gespeichert");
  });
  it("matériel et écart : la carte, la porte, le retour", async () => {
    expect((await karte("Melde Material als nicht erhalten.")).pruefungen.at(-1).text).toContain("Welches Material"); const b = await karte("Melde Material als nicht erhalten: Signalhorn"); const l = await ja(b); expect(l.ok).toBe(true); expect(K.material.nichtErhaltenMelden.mock.calls[0][0]).toMatchObject({ artikelId: "a1", person: "Max Muster", baustelle: "Hanau" });
    expect((await zurueck(l)).ok).toBe(true); expect(K.material.nichtErhaltenZuruecknehmen).toHaveBeenCalledWith("ne1", "Über Wily zurückgenommen", "Max Muster", { rolle: "mitarbeiter", nurOffen: true });
    expect((await karte("Melde eine Abweichung.")).pruefungen.at(-1).text).toContain("Was ist passiert"); const a = await ja(await karte("Melde eine Abweichung in Hanau: Die Absperrung fehlt. Zug kam sehr nah.")); expect(a.ok).toBe(true); expect(S.nk[0]).toMatchObject({ herkunft: "meldung", titel: "Die Absperrung fehlt", drole: "mitarbeiter", von: "Max Muster" });
    expect((await zurueck(a)).ok).toBe(true); expect(S.nk[1]).toMatchObject({ titel: "Die Absperrung fehlt" }); expect(S.nk[1].beschreibung).toContain("nimmt ihre Meldung zurück");
  });
  it("ticket : le montant d'abord, la carte dit qu'il ne revient pas", async () => { expect((await karte("Lade meinen Tankbeleg hoch.")).pruefungen.at(-1).text).toContain("Wie viel"); const b = await karte("Lade meinen Tankbeleg hoch: 62,40 €"); expect(b.auftrag.schritte[0].args).toMatchObject({ transaktionId: "t1", betrag: 62.4 }); expect(b.pruefungen.map((p) => p.text).join()).toContain("nicht zurückholen"); });
  it("la vue empruntée ne prépare rien et n'écrit rien", async () => { const w = welt({ nurLesen: true }); expect((await karte("Bestätige meine Schicht", { w })).blockiert).toBe(true); const b = await karte("Bestätige meine Schicht"); K.nurLesen = true; expect((await ja(b)).ok).toBe(false); expect(S.bst).toEqual([]); });
  it("lire à voix haute : la Schicht d'aujourd'hui si elle court, sinon la suivante", () => { expect(VORLESEN.test("Lies mir meine Schicht vor.")).toBe(true); expect(vorleseSatz(welt().ma, JETZT)).toContain("07:00 bis 15:00 Uhr, Baustelle Hanau, als Sipo"); expect(vorleseSatz(welt().ma, new Date("2027-01-06T05:30:00Z"))).toMatch(/^Heute, 06:00/); });
  it("les cinq autres langues", () => {
    const f = [["Je suis malade aujourd'hui", "Melde mich krank heute"], ["Je demande un congé du 11.01.2027 au 15.01.2027", null], ["Demande des congés du 11.01.2027 au 15.01.2027", "Beantrage Urlaub von 11.01.2027 bis 15.01.2027"], ["Confirme ma semaine", "Bestätige meine Woche"], ["Confirm my shift tomorrow", "Bestätige meine Schicht morgen"], ["Report my working hours today: 7:00 to 15:30", "Melde meine Ist-Zeiten heute: 7:00 bis 15:30"], ["Upload my fuel receipt: 62,40 €", "Lade meinen Tankbeleg hoch: 62,40 €"], ["Yarınki vardiyamı onayla", "Bestätige meine Schicht"], ["Bugün hastayım", "Melde mich krank heute"], ["Jestem chory", "Melde mich krank"], ["Potwierdź moją zmianę jutro", "Bestätige meine Schicht morgen"], ["Sunt bolnav astăzi", "Melde mich krank heute"], ["Confirmă tura mea mâine", "Bestätige meine Schicht morgen"]].filter(([, d]) => d);
    expect(f.map(([s]) => [s, maSatzAufDeutsch(s)])).toEqual(f); for (const s of ["Bestätige meine Schicht", "Melde mich krank", "Wann ist meine nächste Schicht?", "Qui est malade ?"]) expect(maSatzAufDeutsch(s)).toBe(null);
  });
  it("les lecteurs vrais existent tous", () => { expect(Object.keys(MA_LESEN).sort()).toEqual(["maAbend", "maAbwesenheit", "maAntragFrisch", "maAushaenge", "maBestaetigung", "maFahrten", "maFahrzeuge", "maFuerDich", "maHaus", "maIstRegel", "maMaterialWelt", "maMonatZu", "maPsaDa", "maTankWelt", "maTankoffen", "maTauschAnMich", "maTauschSchichten"]); expect(typeof weekEinsaetze).toBe("function"); });
});
