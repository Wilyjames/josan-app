// 19.11.2026 · HF ist-durch R9 — trois défauts de lohn:ist_durchfuehrung_schreiben_1118 trouvés à l'essai réel (R9, staging).
//  ① la lecture de la semaine (planungRepository.readWeek) tombe : l'écran disait VERT « Ist-Zeit freigegeben — … » ;
//  ② l'écriture de la Durchführung part en FILE (500, coupure) : l'écran disait VERT, comme si elle était faite ;
//  ③ une Durchführung « nicht durchgeführt » posée À LA MAIN : le texte disait « Schicht offen » (faux).
//  AUS (clé absente ou autre valeur) : rien ne change. MONDE INVENTÉ (aucun nom réel, aucun montant).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { emptyBlock, packWeek, weekEinsaetze, schnappschuss } from "../../lib/woche.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { sKey, alleSchichtenVon } from "../../modules/bestaetigung/logic.js";
import { statusVon, dsKey } from "../../modules/durchfuehrung/logic.js";
import { IST_SCHRITTE_SCHALTER } from "../../modules/zeitbefund/istSchritte.js";
import * as ID from "../../modules/zeitbefund/istDurchfuehrung.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

//  La file hors ligne, telle que `lib/nichtGesendet.js` la lit (instantané avant / après le geste). En mode démo la
//  vraie file ne s'arme pas (elle est jouée pour de vrai, en mode équipe, dans `file-hors-ligne.test.js`) : ici, le
//  banc la tient lui-même, et la VRAIE porte `durchfuehrungRepository.setzen` y dépose l'écriture quand le réseau tombe.
const SCHLANGE = vi.hoisted(() => ({ eintraege: [] }));
vi.mock("../../lib/nichtGesendet.js", async (orig) => {
  const o = await orig();
  return { ...o, stempel: (k) => o.stempelAus(SCHLANGE.eintraege, k), nichtGesendet: (k, v = null) => o.nichtGesendetAus(SCHLANGE.eintraege, k, v) };
});

const KEY = ID.IST_DURCHFUEHRUNG_SCHALTER;
const TAG = "02.11-08.11.26", MONTAG = "2026-11-02", NAME = "Testperson Gamma", MA = "ma-r9-g";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-R9";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0009" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "100 SI", gemeldet: NAME, maId: MA, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const W = woche(), E = weekEinsaetze(W)[0], SID = W.blocks[0].days[0].sid;
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const setzen = (extra = {}) => zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG, person: { name: NAME }, ort: { weekTag: TAG, bi: 0, d: 0, pi: 0 }, von: "07:00", bis: "15:30", abgleich: "ok", ...LOHN, ...extra });
const durchfuehrung = async () => statusVon(await durchfuehrungRepository.list(), TAG, NAME, dsKey(E));
const spur = async () => [JSON.stringify(await sGet("state:conf2", {})), JSON.stringify(await durchfuehrungRepository.list())];
const als = (drole, name = LOHN.akteur) => setVerlaufAkteur({ name, drole });
const GRUEN = "Ist-Zeit freigegeben — der Leistungsnachweis nimmt jetzt die Ist-Zeit.";
//  Ce que l'écran affiche (Zeiterfassung.jsx, « freigeben ») : le texte d'avertissement, sinon le vert.
const schirm = (r) => ID.istDurchfuehrungHinweis(r) || GRUEN;

async function dispoBestaetigt(status = "bestaetigt") {
  als("einsatzleiter", "Dispo (erfunden)");
  await bestaetigungRepository.antwort({ tag: TAG, name: NAME, monday: W.monday, schichtKey: sKey(E), status, stellvertretend: true, quelle: "manuell", grund: "telefonisch (erfunden)",
    gesteTs: "2026-11-02T06:00:00.000Z", erfasstVon: "Dispo (erfunden)", snap: schnappschuss(E, W.monday), alleSchichten: alleSchichtenVon(W, NAME), maId: MA, baustelle: E.baustelle, ziel: { weekTag: TAG, bi: 0, tag: 0 } });
  als("lohn");
}
//  Le Disponent pose À LA MAIN « nicht durchgeführt » (motif « Sonstiges »), avant la saisie du Lohn.
async function vonHandNichtDurchgefuehrt() {
  als("einsatzleiter", "Dispo (erfunden)");
  await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: MA, schichtKey: dsKey(E), status: "nicht_durchgefuehrt", grundId: "sonstiges", notiz: "von Hand (erfunden)",
    akteur: "Dispo (erfunden)", rolle: "einsatzleiter", baustelle: E.baustelle, schichtDatum: MONTAG });
  als("lohn");
}
//  La porte réelle écrit, mais le réseau tombe : l'écriture reste dans la file (sSet se résout, comme en prod).
function schreibenWartet() {
  const echt = durchfuehrungRepository.setzen.bind(durchfuehrungRepository);
  return vi.spyOn(durchfuehrungRepository, "setzen").mockImplementation(async (a) => {
    const r = await echt(a);
    SCHLANGE.eintraege = [...SCHLANGE.eintraege.filter((x) => x.key !== "state:durchfuehrung"), { key: "state:durchfuehrung", ts: Date.now() + Math.random(), grund: "netz" }];
    return r;
  });
}
const lesenFaellt = () => vi.spyOn(planungRepository, "readWeek").mockRejectedValue(new Error("plan_woche_lesen: Lesepanne (erfunden)"));

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  SCHLANGE.eintraege = [];
  setDemo(true); setGlobalDemo(false); als("lohn"); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, packWeek(W)); await sSet("plan:index", [TAG]);
});
afterEach(() => { vi.restoreAllMocks(); lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, null); lohnEntscheidSetzen(KEY, null); _readFromFuerBank(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("① AN — la lecture de la semaine tombe : avertissement clair, rien d'écrit", () => {
  it("Schicht confirmée : le texte exact de la fiche, plus de vert ; aucune écriture", async () => {
    await dispoBestaetigt();
    lohnEntscheidSetzen(KEY, true);
    const vor = await spur();
    const spy = lesenFaellt();
    const r = await setzen();
    expect(spy).toHaveBeenCalled();
    expect(r.ist).toBeTruthy();
    expect(r.schritte).toBeTruthy();
    expect(r.schritte.bestaetigung).toMatch(/^fehler: /);
    expect(r.schritte.durchfuehrung).toBe(r.schritte.bestaetigung);
    expect(schirm(r)).toBe("Ist-Zeit freigegeben. Die Bestätigung konnte nicht gelesen werden — keine Durchführung gesetzt. Bitte neu laden und erneut prüfen.");
    spy.mockRestore();
    expect(await spur()).toEqual(vor);
    expect(await durchfuehrung()).toBe("offen");
  });
  it("Schicht offen : l'avertissement ne disparaît plus (même texte de la fiche), rien d'écrit", async () => {
    lohnEntscheidSetzen(KEY, true);
    const vor = await spur();
    const spy = lesenFaellt();
    const r = await setzen();
    expect(schirm(r)).toBe(ID.IST_BESTAETIGUNG_UNLESBAR_TEXT);
    expect(schirm(r)).not.toBe(GRUEN);
    spy.mockRestore();
    expect(await spur()).toEqual(vor);
  });
});

describe("② AN — l'écriture de la Durchführung part en file (500, coupure) : « en attente », pas « faite »", () => {
  it("le rapport dit « wartet », l'écran le dit en clair, sans vert ; la file garde l'envoi automatique", async () => {
    await dispoBestaetigt();
    lohnEntscheidSetzen(KEY, true);
    schreibenWartet();
    const r = await setzen();
    expect(r.schritte.bestaetigung).toBe("schon");
    expect(r.schritte.durchfuehrung).not.toBe("gesetzt");
    expect(r.schritte.durchfuehrung).toBe(ID.IST_DURCHFUEHRUNG_WARTET);
    expect(schirm(r)).toBe(ID.IST_DURCHFUEHRUNG_WARTET_TEXT);
    expect(schirm(r)).toBe("Ist-Zeit freigegeben. Die Durchführung ist noch nicht gesendet — sie wartet auf diesem Gerät und wird automatisch nachgesendet.");
    expect(schirm(r)).not.toMatch(/konnte nicht gesetzt werden|erneut versuchen/);   // pas un échec : un second geste n'est pas demandé
    expect(SCHLANGE.eintraege.map((x) => x.key)).toEqual(["state:durchfuehrung"]);   // la file reste, rien n'en est retiré
  });
  it("une entrée qui attendait DÉJÀ, inchangée, n'est pas ce geste-ci : l'écriture passée reste « gesetzt »", async () => {
    await dispoBestaetigt();
    lohnEntscheidSetzen(KEY, true);
    SCHLANGE.eintraege = [{ key: "state:durchfuehrung", ts: 1, grund: "netz" }];
    const r = await setzen();
    expect(r.schritte).toEqual({ bestaetigung: "schon", durchfuehrung: "gesetzt" });
    expect(ID.istDurchfuehrungHinweis(r)).toBeNull();
  });
  it("le refus 403 garde son message (inchangé)", async () => {
    await dispoBestaetigt();
    lohnEntscheidSetzen(KEY, true);
    vi.spyOn(durchfuehrungRepository, "setzen").mockRejectedValueOnce(new Error("vom Server abgelehnt (erfunden)"));
    const r = await setzen();
    expect(r.schritte.durchfuehrung).toMatch(/^fehler: /);
    expect(schirm(r)).toBe(ID.IST_DURCHFUEHRUNG_FEHLER_TEXT);
  });
});

describe("③ AN — une Durchführung « nicht durchgeführt » posée à la main : pas écrasée, et le texte le dit", () => {
  it("rien n'est écrasé ; le texte dit « déjà posée à la main, reste telle quelle », jamais « Schicht offen »", async () => {
    await dispoBestaetigt();
    await vonHandNichtDurchgefuehrt();
    expect(await durchfuehrung()).toBe("nicht_durchgefuehrt");
    lohnEntscheidSetzen(KEY, true);
    const vor = await spur();
    const r = await setzen();
    expect(schirm(r)).not.toMatch(/Schicht offen/);
    expect(r.schritte).toEqual({ bestaetigung: ID.IST_DURCHFUEHRUNG_VON_HAND, durchfuehrung: ID.IST_DURCHFUEHRUNG_VON_HAND });
    expect(schirm(r)).toBe(ID.IST_DURCHFUEHRUNG_VON_HAND_TEXT);
    expect(schirm(r)).toBe("Ist-Zeit freigegeben. Die Durchführung wurde schon von Hand gesetzt und bleibt, wie sie ist.");
    expect(await spur()).toEqual(vor);
    expect(await durchfuehrung()).toBe("nicht_durchgefuehrt");
  });
  it("Schicht offen, Durchführung encore « offen » : le texte « Schicht offen » reste juste (inchangé)", async () => {
    lohnEntscheidSetzen(KEY, true);
    const r = await setzen();
    expect(r.schritte).toEqual({ bestaetigung: ID.IST_BESTAETIGUNG_FEHLT, durchfuehrung: ID.IST_BESTAETIGUNG_FEHLT });
    expect(schirm(r)).toBe(ID.IST_BESTAETIGUNG_FEHLT_TEXT);
  });
  it("Schicht confirmée, Durchführung « durchgeführt » posée à la main : rien d'écrit, vert (inchangé)", async () => {
    await dispoBestaetigt();
    als("einsatzleiter", "Dispo (erfunden)");
    await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: MA, schichtKey: dsKey(E), status: "durchgefuehrt", akteur: "Dispo (erfunden)", rolle: "einsatzleiter", baustelle: E.baustelle, schichtDatum: MONTAG });
    als("lohn");
    lohnEntscheidSetzen(KEY, true);
    const vor = await spur();
    const r = await setzen();
    expect(r.schritte).toEqual({ bestaetigung: "schon", durchfuehrung: "schon" });
    expect(schirm(r)).toBe(GRUEN);
    expect(await spur()).toEqual(vor);
  });
});

//  AUS : la clé absente, ou toute autre valeur que « an » (lue comme en prod, par la carte read_from).
const AUS_WEISEN = [
  ["absente", () => {}],
  ["« aus »", () => _readFromFuerBank({ [KEY]: "aus" })],
  ["« ein »", () => _readFromFuerBank({ [KEY]: "ein" })],
  ["« AN »", () => _readFromFuerBank({ [KEY]: "AN" })],
];
describe("AUS (clé absente ou autre valeur) — rien ne change", () => {
  it("témoin : la carte read_from avec « an » allume bien (le chemin de prod est le bon)", () => {
    _readFromFuerBank({ [KEY]: "an" });
    expect(ID.istDurchfuehrungAn()).toBe(true);
  });
  for (const [wie, stellen] of AUS_WEISEN) {
    it(`AUS ${wie} : lecture tombée, file, à la main — aucune étape, aucun texte, rien d'écrit par l'Istzeit`, async () => {
      stellen();
      expect(ID.istDurchfuehrungAn()).toBe(false);
      await dispoBestaetigt();
      // ① lecture tombée
      let spy = lesenFaellt();
      let r = await setzen();
      expect(r.schritte).toBeUndefined();
      expect(schirm(r)).toBe(GRUEN);
      spy.mockRestore();
      // ② file
      spy = schreibenWartet();
      r = await setzen({ bis: "15:45" });
      expect(r.schritte).toBeUndefined();
      expect(schirm(r)).toBe(GRUEN);
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
      // ③ à la main
      await vonHandNichtDurchgefuehrt();
      const vor = await spur();
      r = await setzen({ bis: "16:00" });
      expect(r.schritte).toBeUndefined();
      expect(schirm(r)).toBe(GRUEN);
      expect(await spur()).toEqual(vor);
    });
  }
  it("AUS, ancienne clé 1117 seule AN : la lecture tombée reste avalée comme hier (aucun rapport)", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    const spy = lesenFaellt();
    const r = await setzen();
    expect(r.schritte).toBeUndefined();
    spy.mockRestore();
  });
  it("AUS, ancienne clé 1117 seule AN : une écriture en file reste « gesetzt » comme hier", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    await dispoBestaetigt();
    schreibenWartet();
    const r = await setzen();
    expect(r.schritte.durchfuehrung).toBe("gesetzt");
  });
  it("les textes AUS du hinweis : identiques (pas de nouveau texte hors AN)", () => {
    const h = (bestaetigung, durchfuehrung) => ID.istDurchfuehrungHinweis({ schritte: { bestaetigung, durchfuehrung } });
    lohnEntscheidSetzen(KEY, false);
    expect(h("schon", ID.IST_DURCHFUEHRUNG_WARTET)).toBeNull();
    expect(h(ID.IST_DURCHFUEHRUNG_VON_HAND, ID.IST_DURCHFUEHRUNG_VON_HAND)).toBeNull();
    expect(h("fehler: x", "fehler: x")).toBeNull();
    lohnEntscheidSetzen(KEY, true);
    expect(h("schon", ID.IST_DURCHFUEHRUNG_WARTET)).toBe(ID.IST_DURCHFUEHRUNG_WARTET_TEXT);
    expect(h(ID.IST_DURCHFUEHRUNG_VON_HAND, ID.IST_DURCHFUEHRUNG_VON_HAND)).toBe(ID.IST_DURCHFUEHRUNG_VON_HAND_TEXT);
  });
});
