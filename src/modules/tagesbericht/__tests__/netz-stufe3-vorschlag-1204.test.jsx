// ============================================================
//  NETZ · « Alles auf Stufe 3 außer Lohn und Geld » — CLIENT (M10-A3, 04.12, lot T14 ; clé netz:stufe3_vorschlag_1204).
//  Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES (ids d'Abläufe du catalogue, aucun nom de personne, aucune paie).
//   ① clé et gardes ; ② vue pure (lisible, phrases, motifs, erreurs) ; ③ la carte : 0 lecture avant le clic, UNE lecture,
//      Simulieren = 1 lecture du verlauf + le jumeau + l'annonce (0 écriture), Übernehmen = 1 appel (aucune ligne envoyée),
//      Zurücksetzen = netz_stufe3_vorschlag_zuruecksetzen (la descente exacte) ; Abbrechen et démontage arrêtent le calcul ; ④ AUS à l'octet (md5 de la base)
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import Stufe3VorschlagKarte from "../components/Stufe3VorschlagKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STUFE3_VORSCHLAG_SCHALTER, PAIE_SCHRITT_SCHALTER, stufe3VorschlagAn, stufe3VorschlagDarf, vorschlagLesbar, vorschlagSicht, stufe3Fehler,
  vorschlagEntwurf, gleicheListe, grundGueltig, elementText, stufe3Repository, _bancStufe3ClientSetzen, STUFE3_TEXT, GRUND_TEXT } from "../stufe3Vorschlag.js";
import { KARTE_NETZ } from "./_netz-cockpit-daten.js";

const KARTE_AN = { ...KARTE_NETZ, [STUFE3_VORSCHLAG_SCHALTER]: "an" };
const M = [{ id: "problem_baustelle", name: "Problem auf der Baustelle", schritte: [] }, { id: "abwesenheit_ersatz", name: "Krankmeldung", schritte: [] }];
const P = Object.freeze({
  an: true, version: 7, stand: "a".repeat(32),
  stufen: [{ art: "ablauf", element: "problem_baustelle", aktion: "alle", stufe: 3 }, { art: "schritt", element: "abwesenheit_ersatz#2", aktion: "alle", stufe: 3 }],
  aenderungen: [{ art: "ablauf", element: "problem_baustelle", aktion: "alle", von: 2, auf: 3 }, { art: "schritt", element: "abwesenheit_ersatz#2", aktion: "alle", von: 1, auf: 3 }],
  bleibt: [{ art: "schritt", element: "abwesenheit_ersatz#1", aktion: "alle", stufe: 1, grund: "lohn" }, { art: "ablauf", element: "vorschuss", aktion: "erinnern", stufe: 0, grund: "aus" },
    { art: "signal", element: null, aktion: "alle", stufe: 1, grund: "kennung" }],
  zaehlung: { schritte: 227, lohn: 28, geld: 60, kunde: 10, neu: 0, frei: 129, jetzt_3: 120, frei_unter_3: 2 },
  grundeinstellung: { stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, testmodus: false },
  schalter: { paie_schritt: true, geld_stufe1: true, kunde_stufe3: false }, letzte: null,
});
const VERLAUF = { einstellungen: { version: 7, werte: {} }, stufen: [{ art: "ablauf", element: "problem_baustelle", aktion: "alle", stufe: 2 },
  { art: "schritt", element: "abwesenheit_ersatz#2", aktion: "alle", stufe: 1 }], stand: "b".repeat(32), tage: 28, stichtag: "2026-12-04" };
const teil = (n) => ({ ausgefuehrt: n, vorgeschlagen: 1, mit_einspruch: 0, sofort: n, simuliert: 0, wuerde_vorgeschlagen: 0, gelaeutet: 0, wuerde_laeuten: 0,
  glocken: { gesamt: 0, pro_palier: {}, pro_funktion: {} }, schritte: { auto_geschlossen: n, offen_am_ende: 0, ueberfaellig_am_ende: 0 },
  blockiert: { aus: 0, schutz: 0, einspruch: 0, kein_empfaenger: 0, gekappt: 0, pro_empfaenger: 0 }, dauer: { mittel_stunden: 5, pro_funktion: {} } });
const SIM = { von: "2026-11-06", stichtag: "2026-12-04", alt: teil(1), neu: teil(4), stufen: { hoch: [1, 2], runter: [], geschuetzt: [] }, geaendert: [1, 2] };
const knopf = (r, w) => r.finde((k) => k.tag === "button" && k.props["data-stufe3-geste"] === w)[0];

function aufbau({ lesen = [P], melden = { simulation_id: "s-1", version: 7 }, ueber = { version: 8, vorher: 7, angehoben: 2 }, zurueck = { version: 9 }, sim } = {}) {
  const rufe = [];
  const folge = [...lesen];
  const repo = {
    lesen: async () => { rufe.push(["lesen"]); return folge.length > 1 ? folge.shift() : folge[0]; },
    uebernehmen: async (a) => { rufe.push(["uebernehmen", a]); return ueber; },
    klassen: async () => { rufe.push(["klassen"]); return {}; },
    zuruecksetzen: async (a) => { rufe.push(["zuruecksetzen", a]); return zurueck; },
  };
  const steuerungRepo = {
    verlauf: async (t) => { rufe.push(["verlauf", t]); return VERLAUF; },
    simulationMelden: async (a) => { rufe.push(["melden", a]); return melden; },
    zurueck: async (a) => { rufe.push(["zurueck", a]); return zurueck; },
  };
  const simulieren = sim || (async (a) => { rufe.push(["jumeau", { alt: a.alt.stufen.length, neu: a.neu.stufen.map((z) => z.stufe) }]); return { ergebnis: SIM }; });
  return { rufe, el: createElement(Stufe3VorschlagKarte, { modelle: M, repo, steuerungRepo, simulieren }) };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); _bancStufe3ClientSetzen(null); });

describe("① clé et gardes", () => {
  it("seul « an » (avec tagesbericht:netz) allume ; Leitung seule", () => {
    expect(STUFE3_VORSCHLAG_SCHALTER).toBe("netz:stufe3_vorschlag_1204");
    expect(PAIE_SCHRITT_SCHALTER).toBe("netz:paie_schritt_1204");
    schalterLeserSetzen(() => KARTE_AN);
    expect(stufe3VorschlagAn()).toBe(true);
    for (const k of [null, KARTE_NETZ, { ...KARTE_NETZ, [STUFE3_VORSCHLAG_SCHALTER]: "aus" }, { ...KARTE_NETZ, [STUFE3_VORSCHLAG_SCHALTER]: "AN" },
      { ...KARTE_NETZ, [STUFE3_VORSCHLAG_SCHALTER]: "true" }, { ...KARTE_AN, "tagesbericht:netz": "aus" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(stufe3VorschlagAn(), JSON.stringify(k)).toBe(false);
    }
    expect(stufe3VorschlagDarf("chefin")).toBe(true);
    for (const d of ["einsatzleiter", "fuhrpark", "verwaltung", "statistiker", "", null, "x"]) expect(stufe3VorschlagDarf(d), String(d)).toBe(false);
  });
  it("le dépôt : Übernehmen sans simulation = 0 appel ; les noms et paramètres des RPC ; aucune ligne envoyée", async () => {
    const rufe = [];
    _bancStufe3ClientSetzen({ rpc: async (n, a) => { rufe.push([n, a]); return { data: { ok: true }, error: null }; } });
    expect(await stufe3Repository.uebernehmen({ stand: "x", grund: "g", version: 1 })).toMatchObject({ code: "55000" });
    expect(rufe).toEqual([]);
    await stufe3Repository.lesen();
    await stufe3Repository.uebernehmen({ stand: P.stand, grund: "Banc", version: 7, simulation: "s-1" });
    await stufe3Repository.klassen();
    await stufe3Repository.zuruecksetzen({ grund: "Banc", version: 8 });
    expect(rufe).toEqual([["netz_stufe3_vorschlag", {}], ["netz_stufe3_vorschlag_uebernehmen", { p_stand: P.stand, p_grund: "Banc", p_version: 7, p_simulation: "s-1" }],
      ["netz_paie_schritt_klassen", {}], ["netz_stufe3_vorschlag_zuruecksetzen", { p_grund: "Banc", p_version: 8 }]]);
    _bancStufe3ClientSetzen({ rpc: async () => ({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }) });
    const f = await stufe3Repository.lesen();
    expect(stufe3Fehler(f)).toMatchObject({ text: STUFE3_TEXT.kein_recht, gesperrt: true });
  });
});

describe("② vue pure", () => {
  it("lisible ; phrases, lignes, motifs ; illisible → null", () => {
    expect(vorschlagLesbar(P)).toBe(true);
    for (const x of [null, {}, { ...P, an: false }, { ...P, stand: "x" }, { ...P, stufen: [{ ...P.stufen[0], stufe: 2 }] }, { ...P, aenderungen: [] }]) expect(vorschlagLesbar(x)).toBe(false);
    const s = vorschlagSicht(P, { modelle: M });
    expect(s.satz).toBe("2 Zeilen können auf Stufe 3 steigen.");
    expect(s.hoch.map((z) => z.text)).toEqual(["Problem auf der Baustelle · alle Gesten", "Krankmeldung · Schritt 2 · alle Gesten"]);
    expect(s.bleibt.map((z) => [z.art, z.grund])).toEqual([["lohn", GRUND_TEXT.lohn], ["aus", GRUND_TEXT.aus], ["kennung", GRUND_TEXT.kennung]]);
    expect(s.zaehlung).toContain("Lohn (Stufe 1): 28");
    expect(s.zaehlung).toContain("Geld (Stufe 1): 70");
    expect(s).toMatchObject({ grundUnter3: false, paieJeSchritt: true, zurueck: null });
    expect(vorschlagSicht({ ...P, grundeinstellung: { ...P.grundeinstellung, testmodus: true } }).grundUnter3).toBe(true);
    expect(vorschlagSicht({ ...P, letzte: { version: 8, vorher: 7, gilt: true } }).zurueck).toEqual({ version: 7, von: 8 });
    expect(vorschlagSicht({ ...P, letzte: { version: 8, vorher: 7, gilt: false } }).zurueck).toBe(null);
    expect(vorschlagSicht({ ...P, stufen: [], aenderungen: [] }).satz).toBe(STUFE3_TEXT.nichts);
    expect(vorschlagSicht({ ...P, schalter: {} }).paieJeSchritt).toBe(false);
    expect(elementText("signal", "regel:x")).toBe("Signal regel:x");
    expect(vorschlagEntwurf(P)).toEqual({ werte: {}, stufen: { "ablauf|problem_baustelle|alle": 3, "schritt|abwesenheit_ersatz#2|alle": 3 } });
    expect(gleicheListe(P.stufen, [...P.stufen].reverse())).toBe(true);
    expect(gleicheListe(P.stufen, P.stufen.slice(1))).toBe(false);
    expect(grundGueltig("")).toBe(true);
    expect(grundGueltig("abc")).toBe(true);
    expect(grundGueltig("x".repeat(281))).toBe(false);
  });
  it("erreurs du serveur en mots", () => {
    expect(stufe3Fehler({ sql: "PT409" })).toMatchObject({ text: STUFE3_TEXT.konflikt, neuLaden: true });
    expect(stufe3Fehler({ sql: "55000", roh: "Ohne Simulation" })).toMatchObject({ text: STUFE3_TEXT.ohne_simulation });
    expect(stufe3Fehler({ sql: "55000", roh: "Erst die Entscheidung" })).toMatchObject({ text: STUFE3_TEXT.entscheidung_fehlt, gesperrt: true });
    expect(stufe3Fehler({ sql: "55000", roh: "ausgeschaltet" })).toMatchObject({ text: STUFE3_TEXT.aus, gesperrt: true });
    expect(stufe3Fehler({ sql: "22023", roh: "Grund fehlt" })).toMatchObject({ text: STUFE3_TEXT.grund_fehlt });
    expect(stufe3Fehler({ sql: "22023", roh: "Keine Änderung" })).toMatchObject({ text: STUFE3_TEXT.nichts, neuLaden: true });
    expect(stufe3Fehler({ sql: "22023", roh: "Nichts zurückzusetzen" })).toMatchObject({ text: STUFE3_TEXT.zurueck_nichts, neuLaden: true });
  });
});

describe("③ la carte", () => {
  it("fermée : 0 appel ; « Vorschlag laden » : UNE lecture ; Simulieren : verlauf + jumeau + annonce ; Übernehmen : 1 appel sans ligne", async () => {
    const { rufe, el } = aufbau({ lesen: [P, { ...P, stufen: [], aenderungen: [], version: 8, stand: "c".repeat(32), letzte: { version: 8, vorher: 7, gilt: true } }] });
    let r = zeichnen(el);
    expect(rufe).toEqual([]);
    expect(knopf(r, "simulieren")).toBeUndefined();
    await knopf(r, "laden").props.onClick(); r = zeichnen(el);
    expect(rufe).toEqual([["lesen"]]);
    expect(r.allesText()).toContain("2 Zeilen können auf Stufe 3 steigen.");
    expect(r.finde((k) => k.props["data-stufe3-zeile"] === "bleibt").map((k) => k.props["data-grund"])).toEqual(["lohn", "aus", "kennung"]);
    expect(knopf(r, "simulieren").props.disabled).toBe(false);   // motif facultatif (24.12)
    expect(knopf(r, "uebernehmen").props.disabled).toBe(true);  // simulation obligatoire
    r.finde((k) => k.tag === "input" && k.props["data-stufe3"] === "grund")[0].props.onChange({ target: { value: "Entscheidung 04.12" } }); r = zeichnen(el);
    expect(knopf(r, "simulieren").props.disabled).toBe(false);
    await knopf(r, "simulieren").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(rufe.map(([n]) => n)).toEqual(["lesen", "verlauf", "jumeau", "melden"]);
    expect(rufe[2][1]).toEqual({ alt: 2, neu: [3, 3] });
    expect(rufe[3][1]).toMatchObject({ werte: {}, stufen: P.stufen, version: 7, ergebnis: { verlauf_stand: "b".repeat(32), verlauf_tage: 28 } });
    expect(r.allesText()).toContain(STUFE3_TEXT.simuliert);
    expect(r.finde((k) => k.props["data-stufe3"] === "simulation")[0].kinder.filter((k) => k.tag === "li").map((k) => r.text(k)))
      .toEqual(["Ausgeführte Gesten: 1 → 4", "Sofort automatisch: 1 → 4", "Schritte automatisch geschlossen: 1 → 4"]);   // seules les lignes qui changent
    expect(knopf(r, "uebernehmen").props.disabled).toBe(false);
    await knopf(r, "uebernehmen").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(rufe[4]).toEqual(["uebernehmen", { stand: P.stand, grund: "Entscheidung 04.12", version: 7, simulation: "s-1" }]);
    expect(rufe[5]).toEqual(["lesen"]);
    expect(r.allesText()).toContain("Übernommen — neue Version 8.");
    expect(r.allesText()).toContain(STUFE3_TEXT.nichts);
    // Zurücksetzen : la descente exacte des lignes reprises (netz_stufe3_vorschlag_zuruecksetzen)
    r.finde((k) => k.tag === "input" && k.props["data-stufe3"] === "grund")[0].props.onChange({ target: { value: "doch nicht" } }); r = zeichnen(el);
    knopf(r, "zurueck").props.onClick(); r = zeichnen(el);
    await knopf(r, "zurueck-ja").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(rufe[6]).toEqual(["zuruecksetzen", { grund: "doch nicht", version: 8 }]);
    expect(r.allesText()).toContain("Zurückgesetzt — neue Version 9.");
  });
  it("le verlauf a changé de version → konflikt, relu, rien annoncé ; illisible → « nicht gelesen » ; Abbrechen", async () => {
    let a = aufbau({ lesen: [{ ...P, version: 6 }] });
    let r = zeichnen(a.el);
    await knopf(r, "laden").props.onClick(); r = zeichnen(a.el);
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc" } }); r = zeichnen(a.el);
    await knopf(r, "simulieren").props.onClick(); await ruhe(); r = zeichnen(a.el);
    expect(a.rufe.map(([n]) => n)).toEqual(["lesen", "verlauf", "lesen"]);
    expect(r.allesText()).toContain(STUFE3_TEXT.konflikt);
    abbauen();
    a = aufbau({ lesen: [{ fehler: "x", code: "55000", sql: "55000", roh: "ausgeschaltet" }] });
    r = zeichnen(a.el);
    await knopf(r, "laden").props.onClick(); r = zeichnen(a.el);
    expect(r.finde((k) => k.props["data-stufe3-nicht-gelesen"] !== undefined)).toHaveLength(1);
    expect(r.allesText()).toContain(STUFE3_TEXT.aus);
    abbauen();
    let signal;
    a = aufbau({ sim: (x) => { signal = x.signal; return new Promise((res) => x.signal.addEventListener("abort", () => res({ abgebrochen: true }))); } });
    r = zeichnen(a.el);
    await knopf(r, "laden").props.onClick(); r = zeichnen(a.el);
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc" } }); r = zeichnen(a.el);
    const lauf = knopf(r, "simulieren").props.onClick(); await ruhe(); r = zeichnen(a.el);
    expect(knopf(r, "abbrechen")).toBeDefined();
    knopf(r, "abbrechen").props.onClick();
    await lauf; r = zeichnen(a.el);
    expect(signal.aborted).toBe(true);
    expect(r.allesText()).toContain(STUFE3_TEXT.abgebrochen);
    expect(a.rufe.map(([n]) => n)).toEqual(["lesen", "verlauf"]);   // rien annoncé, rien écrit
  });
});
