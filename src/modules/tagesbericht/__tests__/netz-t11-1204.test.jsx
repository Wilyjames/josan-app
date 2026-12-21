// ============================================================
//  NETZ · T11 (M10-A10, 04.12) — le client : « Cockpit für alle » (clé netz:cockpit_alle_1204) et la vraie pause
//  « fragt vorher » (clé netz:pause_fragt_1204). Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES, aucun nom de personne.
//   ① cockpitTeilSicht : phrase d'état, trois nombres, Probleme / Läuft gerade avec n/m, propositions ; illisible → null ;
//      aucun id technique
//   ② Mein Tagesbericht : AUS = 0 appel neuf (le QV-2 d'hier) ; AN : EL / Abteilung — UNE lecture netz_cockpit_teil (+ Stamm),
//      0 bouton, « Wartet auf dich » = mes étapes ; 42501 rien ; 55000 « nicht gelesen » ; Leitung : jamais monté
//   ③ pauseSicht / pauseAntwort
//   ④ la carte de pause : pausable → ⏸ (confirmation, UN appel, relecture, onFertig) ; en pause → ▶ ; Testbetrieb / fragt
//      schon : la raison, 0 bouton ; 42501 / 55000 : rien ; double clic : UN appel
//   ⑤ le Cockpit de la Leitung : AUS (ou sans Steuerung) 0 appel de pause ; AN : la carte, UNE lecture du statut
//   ⑥ clés : seul « an » allume, et jamais sans tagesbericht:netz
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import NetzCockpit from "../components/NetzCockpit.jsx";
import NetzPauseFragtKarte from "../components/NetzPauseFragtKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { _bancClientSetzen } from "../repository.js";
import { cockpitTeilSicht, cockpitAlleAn, cockpitAlleHier, _bancCockpitAlleClientSetzen, COCKPIT_ALLE_SCHALTER, COCKPIT_ALLE_TEXT } from "../cockpitAlle.js";
import { pauseSicht, pauseAntwort, pauseFragtAn, _bancPauseFragtClientSetzen, PAUSE_FRAGT_SCHALTER, PAUSE_FRAGT_TEXT as PT } from "../pauseFragt.js";
import { LEITUNG, VERSIONEN, ECHT, VORSCHLAEGE, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "sicherung", name: "Sicherung" }, { id: "fuhrpark_uebergabe", name: "Fuhrpark" }];
const TEIL = { heute: "2026-12-04", profil: "einsatzleitung", gelesen: { dossiers: true, aufgaben: true }, status: { echt: true, automatisch: true },
  heute_erledigt: 2,
  laeufe: [
    { ablauf_id: "arbeitsunfall", nr: 2, funktion_id: "sicherung", farbe: "rot", motiv: "kein_traeger", frist: "2026-12-04", erledigt: 1, gesamt: 3 },
    { ablauf_id: "schicht_tausch", nr: 1, funktion_id: "einsatzleitung", farbe: "orange", motiv: "verspaetet", frist: "2026-12-01", erledigt: 0, gesamt: 2 },
    { ablauf_id: "schicht_tausch", nr: 2, funktion_id: "fuhrpark_uebergabe", farbe: "gruen", motiv: null, frist: "2026-12-09", erledigt: 1, gesamt: 2 }],
  vorschlaege: [{ tun: "starten", ablauf_id: "urlaub_antrag", nr: null }, { tun: "erinnern", ablauf_id: "arbeitsunfall", nr: 2 }], vorschlaege_anzahl: 2,
  im_soll_anteil: 0.75, fenster_tage: 90 };

describe("① cockpitTeilSicht", () => {
  it("phrase, nombres, problèmes et Läuft gerade avec n/m, propositions ; aucun id technique", () => {
    const v = cockpitTeilSicht(TEIL, { funktionen: F, meineOffen: 1 });
    expect(v.status).toBe("auto"); expect(v.satz).toBe("Das Netz arbeitet automatisch");
    expect(v.zahlen).toEqual({ erledigt: 2, wartet: 1, probleme: 2 });
    expect(v.probleme.map((x) => x.text)).toEqual(["Arbeitsunfall · Schritt 2 · Sicherung — heute ohne Träger · Frist 04.12.",
      "Schicht Tausch · Schritt 1 · Einsatzleitung — verspätet · Frist 01.12."]);
    expect(v.laufen.map((x) => [x.text, x.fortschritt, x.anteil])).toEqual([["Schicht Tausch · Schritt 2 · Fuhrpark · Frist 09.12.", "1 von 2 Schritten erledigt", 50]]);
    expect(v.vorschlaege.anzahl).toBe(2);
    expect(v.vorschlaege.zeilen.map((x) => x.text)).toEqual(["Starten: Urlaub Antrag", "Erinnern: Arbeitsunfall · Schritt 2"]);
    expect(v.imSoll).toBe("In der Frist erledigt (90 Tage): 75 %");
    expect(JSON.stringify(v)).not.toMatch(/funktion_folge|_uebergabe"|schicht_tausch ·/);
  });
  it("états : fragt / ruht / unbekannt ; wartet non lu → null ; propositions non lues → null ; illisible → null", () => {
    expect(cockpitTeilSicht({ ...TEIL, status: { echt: true, automatisch: false } }).status).toBe("fragt");
    expect(cockpitTeilSicht({ ...TEIL, status: { echt: false, automatisch: false } }).status).toBe("ruht");
    expect(cockpitTeilSicht({ ...TEIL, status: null }).status).toBe("unbekannt");
    expect(cockpitTeilSicht(TEIL).zahlen.wartet).toBeNull();
    expect(cockpitTeilSicht({ ...TEIL, vorschlaege: null }).vorschlaege).toBeNull();
    expect(cockpitTeilSicht({ ...TEIL, gelesen: { dossiers: false, aufgaben: true } }).gelesen).toBe(false);
    for (const x of [null, {}, { fehler: "x" }, { laeufe: {} }, [], "x"]) expect(cockpitTeilSicht(x), JSON.stringify(x)).toBeNull();
  });
});

function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (typeof a === "function") return a();
    if (a && a.error) return { data: null, error: a.error };
    return { data: a === undefined ? {} : a, error: null }; } };
}
const setzeClient = (c) => { _bancNetzClientSetzen(c); _bancClientSetzen(c); _bancCockpitAlleClientSetzen(c); _bancPauseFragtClientSetzen(c); };
const SCHRITT = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Urlaubsantrag", nr: 2, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };
const gesten = (schritte = [SCHRITT]) => ({ meine: vi.fn(async () => ({ schritte })), weitergeben: vi.fn() });
const COCKPIT = (r) => r.finde((k) => k.props && k.props["data-anker"] === "tagesbericht.netz.cockpit_alle");
const KARTE_A = { ...KARTE_NETZ, [COCKPIT_ALLE_SCHALTER]: "an" };
const KARTE_P = { ...KARTE_NETZ, [PAUSE_FRAGT_SCHALTER]: "an" };
const fehler = (code) => ({ error: { code, message: "x" } });
beforeEach(() => { zuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); setzeClient(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("② « Cockpit für alle » dans Mein Tagesbericht", () => {
  const zwei = async (karte, drole, antworten = {}, schritte = [SCHRITT]) => {
    schalterLeserSetzen(() => karte);
    const c = client({ netz_cockpit_teil: TEIL, tagesbericht_stamm_lesen: { funktionen: F }, netz_leitstand: {}, ...antworten });
    setzeClient(c);
    const g = gesten(schritte);
    const el = createElement(MeineAblaufSchritte, { heute: "2026-12-04", ich: { kontoId: "k-1", name: "Büro", drole }, gesten: g });
    zeichnen(el); await ruhe(); await ruhe();
    return { c, g, r: zeichnen(el) };
  };
  it("AUS (absente, « aus », « AN », « true ») : 0 appel neuf, rien de monté", async () => {
    for (const aus of [{}, { [COCKPIT_ALLE_SCHALTER]: "aus" }, { [COCKPIT_ALLE_SCHALTER]: "AN" }, { [COCKPIT_ALLE_SCHALTER]: "true" }]) {
      zuruecksetzen();
      const { c, r } = await zwei({ ...KARTE_NETZ, ...aus }, "einsatzleiter");
      expect(c.rufe, JSON.stringify(aus)).toEqual([]);
      expect(COCKPIT(r)).toHaveLength(0);
    }
  });
  it("AN : EL — UNE lecture netz_cockpit_teil (+ Stamm), en lecture, 0 bouton, « Wartet auf dich » = mes étapes", async () => {
    const { c, g, r } = await zwei(KARTE_A, "einsatzleiter");
    expect(c.rufe.map(([n]) => n).sort()).toEqual(["netz_cockpit_teil", "tagesbericht_stamm_lesen"]);
    expect(COCKPIT(r)).toHaveLength(1);
    const sektion = COCKPIT(r)[0];
    const innen = (k) => [k, ...(k.kinder || []).flatMap(innen)].filter((x) => x.tag);
    expect(innen(sektion).filter((k) => k.tag === "button")).toHaveLength(0);
    const text = r.text(sektion);
    expect(text).toContain("Das Netz arbeitet automatisch");
    expect(text).toContain(COCKPIT_ALLE_TEXT.nur_lesen);
    expect(text).toContain("1 von 2 Schritten erledigt");
    const wartet = r.finde((k) => k.props && k.props["data-cockpit-alle-zahl"] === "wartet")[0];
    expect(r.text(wartet)).toBe(`1${COCKPIT_ALLE_TEXT.wartet}`);
    expect(g.weitergeben).not.toHaveBeenCalled();
    expect(text).not.toMatch(/funktion_folge|[0-9a-f]{8}-[0-9a-f]{4}/);
  });
  it("AN : Abteilung (Fuhrpark) — monté ; 42501 (Büro sans fonction) : rien ; 55000 : « nicht gelesen » ; Leitung : jamais", async () => {
    let x = await zwei(KARTE_A, "fuhrpark");
    expect(COCKPIT(x.r)).toHaveLength(1);
    zuruecksetzen();
    x = await zwei(KARTE_A, "statistiker", { netz_cockpit_teil: fehler("42501") });
    expect(COCKPIT(x.r)).toHaveLength(0);
    zuruecksetzen();
    x = await zwei(KARTE_A, "einsatzleiter", { netz_cockpit_teil: fehler("55000") });
    expect(x.r.allesText()).toContain(COCKPIT_ALLE_TEXT.nicht_gelesen);
    zuruecksetzen();
    x = await zwei(KARTE_A, "chefin");
    expect(x.c.rufe).toEqual([]);
    expect(COCKPIT(x.r)).toHaveLength(0);
  });
});

describe("③ pauseSicht / pauseAntwort", () => {
  it("états et réponses", () => {
    expect(pauseSicht({ aktiv: true, seit: "2026-12-04T08:30:00Z" })).toMatchObject({ art: "pausiert", seit: "seit 04.12. 09:30" });
    expect(pauseSicht({ aktiv: false, pausierbar: true }).art).toBe("pausierbar");
    expect(pauseSicht({ aktiv: false, pausierbar: false, grund: "testbetrieb", testmodus: true }).art).toBe("testbetrieb");
    expect(pauseSicht({ aktiv: false, pausierbar: false, grund: "fragt_schon" }).art).toBe("fragt_schon");
    for (const x of [null, {}, { fehler: "x" }, [], "x"]) expect(pauseSicht(x)).toBeNull();
    expect(pauseAntwort("pause", { pausiert: true, schon: false })).toEqual({ text: PT.pause_fertig, fehler: false });
    expect(pauseAntwort("pause", { pausiert: false, grund: "testbetrieb" }).text).toBe(PT.testbetrieb);
    expect(pauseAntwort("weiter", { fortgesetzt: true, identisch: true }).text).toBe(PT.weiter_fertig);
    expect(pauseAntwort("weiter", { fortgesetzt: true, identisch: false }).text).toBe(PT.weiter_anders);
    expect(pauseAntwort("weiter", { fortgesetzt: false, extern: true }).text).toBe(PT.weiter_extern);
    expect(pauseAntwort("weiter", { fehler: "x", code: "42501" })).toEqual({ text: PT.kein_recht, fehler: true });
    expect(pauseAntwort("pause", { fehler: "x", code: null })).toEqual({ text: PT.fehler, fehler: true });
  });
});

describe("④ la carte de pause", () => {
  const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k).includes(text))[0];
  const geste = (r, w) => r.finde((k) => k.tag === "button" && k.props["data-pause-fragt-geste"] === w)[0];
  const karte = async (antworten) => {
    const c = client(antworten); setzeClient(c);
    const onFertig = vi.fn(async () => {});
    const el = createElement(NetzPauseFragtKarte, { onFertig });
    zeichnen(el); await ruhe(); await ruhe();
    return { c, onFertig, el, r: zeichnen(el) };
  };
  it("pausable → ⏸ : confirmation, UN appel setzen, relecture, onFertig ; double clic : UN appel", async () => {
    let n = 0;
    const { c, onFertig, el, r } = await karte({ netz_pause_fragt_status: () => ({ data: n++ ? { aktiv: true, seit: "2026-12-04T08:30:00Z" } : { aktiv: false, pausierbar: true }, error: null }),
      netz_pause_fragt_setzen: { pausiert: true, schon: false, version: 8 } });
    expect(c.rufe.map(([x]) => x)).toEqual(["netz_pause_fragt_status"]);
    expect(geste(r, "weiter")).toBeUndefined();
    geste(r, "pause").props.onClick();
    const r2 = zeichnen(el);
    const ok = knopf(r2, PT.frage_pause_ok);
    ok.props.onClick(); ok.props.onClick();
    await ruhe(); await ruhe();
    const r3 = zeichnen(el);
    expect(c.rufe.map(([x]) => x)).toEqual(["netz_pause_fragt_status", "netz_pause_fragt_setzen", "netz_pause_fragt_status"]);
    expect(onFertig).toHaveBeenCalledTimes(1);
    expect(r3.allesText()).toContain(PT.pause_fertig);
    expect(r3.allesText()).toContain(PT.pausiert);
    expect(geste(r3, "weiter")).toBeDefined();
  });
  it("en pause → ▶ : UN appel fortsetzen ; « identisch »", async () => {
    const { c, el, r } = await karte({ netz_pause_fragt_status: { aktiv: true, seit: "2026-12-04T08:30:00Z" }, netz_pause_fragt_fortsetzen: { fortgesetzt: true, identisch: true } });
    expect(geste(r, "pause")).toBeUndefined();
    geste(r, "weiter").props.onClick();
    knopf(zeichnen(el), PT.frage_weiter_ok).props.onClick();
    await ruhe(); await ruhe();
    expect(c.rufe.filter(([x]) => x === "netz_pause_fragt_fortsetzen")).toHaveLength(1);
    expect(zeichnen(el).allesText()).toContain(PT.weiter_fertig);
  });
  it("Testbetrieb / fragt schon : la raison, 0 bouton ; 42501 / 55000 : rien ; autre erreur : « nicht gelesen »", async () => {
    let x = await karte({ netz_pause_fragt_status: { aktiv: false, pausierbar: false, grund: "testbetrieb", testmodus: true } });
    expect(x.r.allesText()).toContain(PT.testbetrieb); expect(x.r.finde((k) => k.tag === "button")).toHaveLength(0);
    zuruecksetzen();
    x = await karte({ netz_pause_fragt_status: { aktiv: false, pausierbar: false, grund: "fragt_schon" } });
    expect(x.r.allesText()).toContain(PT.fragt_schon);
    for (const code of ["42501", "55000"]) {
      zuruecksetzen();
      x = await karte({ netz_pause_fragt_status: fehler(code) });
      expect(x.r.alle, code).toHaveLength(0);
    }
    zuruecksetzen();
    x = await karte({ netz_pause_fragt_status: fehler("XX000") });
    expect(x.r.allesText()).toContain(PT.nicht_gelesen);
  });
});

describe("⑤ le Cockpit de la Leitung", () => {
  const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
    netz_pause_fragt_status: { aktiv: false, pausierbar: true } };
  const AN = { netz: true, leitung: true, steuerung: true, echt: true };
  const KARTE = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "pause_fragt");
  it("AUS ou sans Steuerung : 0 appel de pause ; AN : la carte, UNE lecture du statut", async () => {
    for (const [karte, an, mit] of [[KARTE_NETZ, AN, false], [{ ...KARTE_NETZ, [PAUSE_FRAGT_SCHALTER]: "AN" }, AN, false], [KARTE_P, { ...AN, steuerung: false }, false], [KARTE_P, AN, true]]) {
      zuruecksetzen();
      const c = client(LESEN); setzeClient(c); schalterLeserSetzen(() => karte);
      const e = createElement(NetzCockpit, { modelle: [], funktionen: F, laufend: [], an, ich: { drole: "chefin" }, jetzt: JETZT });
      zeichnen(e); await ruhe(); await ruhe();
      const r = zeichnen(e);
      expect(c.rufe.filter(([n]) => n === "netz_pause_fragt_status"), JSON.stringify(an)).toHaveLength(mit ? 1 : 0);
      expect(KARTE(r)).toHaveLength(mit ? 1 : 0);
    }
  });
});

describe("⑥ clés", () => {
  it("seul « an » allume, jamais sans tagesbericht:netz ; Leitung hors du cockpit en lecture", () => {
    const k = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
    expect(k(KARTE_A, cockpitAlleAn)).toBe(true);
    expect(k(KARTE_P, pauseFragtAn)).toBe(true);
    for (const v of [undefined, "aus", "AN", "true", "", "ein"]) {
      expect(k({ ...KARTE_NETZ, [COCKPIT_ALLE_SCHALTER]: v }, cockpitAlleAn), String(v)).toBe(false);
      expect(k({ ...KARTE_NETZ, [PAUSE_FRAGT_SCHALTER]: v }, pauseFragtAn), String(v)).toBe(false);
    }
    expect(k({ ...KARTE_A, "tagesbericht:netz": "aus" }, cockpitAlleAn)).toBe(false);
    expect(k({ ...KARTE_P, "tagesbericht:netz": "aus" }, pauseFragtAn)).toBe(false);
    expect(k(KARTE_A, () => [cockpitAlleHier("einsatzleiter"), cockpitAlleHier("fuhrpark"), cockpitAlleHier("chefin"), cockpitAlleHier("master"), cockpitAlleHier("mitarbeiter")]))
      .toEqual([true, true, false, false, false]);
  });
});
