// ============================================================
//  NETZ · COCKPIT r2 (M9, 02.12, lot netz-cockpit-1202 r2). Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES.
//   ▶ « Automatik fortsetzen » : clé netz:echt_fortsetzen_1202 AN → confirmation puis netz_echt_fortsetzen ; AUS → l'ancien
//     geste (explication, Steuerung ouverte, aucun RPC) ;
//   fehlerAus : les deux 55000 (Probelauf / Steuerung aus) en mots simples, tout le reste à l'identique ;
//   B1 (« Ja » sur melden / beenden : la décision est vermerkt), B2 (double clic : UN seul départ, Cockpit ET Vorschläge),
//   M1 (sous-textes), L2 (le message suit la réponse du serveur), L3 (raison d'un ⏸ gris), L4 (« Alles prüfen » sans la
//   Steuerung : absent), L5 (la Steuerung rouverte sans remontage), L6 (ohneTechnik : motifs ancrés seulement).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzCockpit from "../components/NetzCockpit.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { fehlerAus, PROBELAUF_TEXT, STEUERUNG_AUS_TEXT } from "../repository.js";
import { steuerungFehler, STEUERUNG_TEXT } from "../netzSteuerung.js";
import { NETZ_COCKPIT_SCHALTER, NETZ_ECHT_FORTSETZEN_SCHALTER, netzEchtFortsetzenAn } from "../schalter.js";
import { cockpitSicht, ohneTechnik, erfolgText, wasText, vorschlagKarte, VERMERKT_FOLGE, KNOPF_TEXT, FRAGE, COCKPIT_TEXT, STUFEN } from "../netzCockpit.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const P = { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {} };
function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (a && a.error) return { data: null, error: a.error };
    return { data: typeof a === "function" ? a(args) : a === undefined ? {} : a, error: null }; } };
}
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true };
const finde = (r, attr, wert) => r.finde((k) => k.tag === "button" && k.props[attr] === wert);
const karteVon = (r, art) => r.finde((k) => k.props["data-cockpit-karte"] === art);
const knopfIn = (r, karte, g) => { const in_ = new Set(); const sammeln = (k) => { in_.add(k); (k.kinder || []).forEach(sammeln); }; sammeln(karte);
  return r.finde((k) => in_.has(k) && k.tag === "button" && k.props["data-cockpit-geste"] === g)[0]; };
const ok = (r) => r.finde((k) => k.tag === "button" && k.props.className === "btn-prim")[0];
const PAUSIERT = { vorschlaege: [], leitung: { ...LEITUNG, testmodus: true }, echt: { echt: false, automatisch: false }, versionen: { ...VERSIONEN, version: 8 } };

beforeEach(() => {
  zuruecksetzen();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("NETZ · Cockpit r2 — ▶ Automatik fortsetzen", () => {
  it("la clé : netz:echt_fortsetzen_1202, lue par schalterAn (et tagesbericht:netz), comme les autres clés du réseau", () => {
    expect(NETZ_ECHT_FORTSETZEN_SCHALTER).toBe("netz:echt_fortsetzen_1202");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_ECHT_FORTSETZEN_SCHALTER]: "an" })); expect(netzEchtFortsetzenAn()).toBe(true);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_ECHT_FORTSETZEN_SCHALTER]: "aus" })); expect(netzEchtFortsetzenAn()).toBe(false);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ })); expect(netzEchtFortsetzenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [NETZ_ECHT_FORTSETZEN_SCHALTER]: "an" })); expect(netzEchtFortsetzenAn()).toBe(false);
  });

  it("AN : confirmation, puis netz_echt_fortsetzen() sans argument ; le message ; « schon aktiv » ; 42501 / Steuerung aus en mots", async () => {
    schalterLeserSetzen(() => ({ [NETZ_COCKPIT_SCHALTER]: "an" }));
    const c = client({ ...LESEN, netz_echt_fortsetzen: { schon_aktiv: false, version: 9, entscheidung: 7 } }); _bancNetzClientSetzen(c);
    const onExperten = vi.fn();
    const el = createElement(NetzCockpit, { an: { ...AN, fortsetzen: true }, onExperten, jetzt: JETZT, start: PAUSIERT });
    let r = zeichnen(el);
    expect(r.allesText()).toContain(KNOPF_TEXT.weiter_an.unter);
    expect(r.allesText()).not.toContain(KNOPF_TEXT.weiter.unter);
    finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el);
    expect(c.rufe).toEqual([]);
    expect(r.allesText()).toContain(FRAGE.weiter_an_text);
    ok(r).props.onClick(""); await ruhe(); r = zeichnen(el);
    expect(c.rufe[0]).toEqual(["netz_echt_fortsetzen", {}]);
    expect(r.allesText()).toContain(FRAGE.weiter_fertig);
    expect(onExperten).not.toHaveBeenCalled();
    // déjà en vigueur
    zuruecksetzen(); const c2 = client({ ...LESEN, netz_echt_fortsetzen: { schon_aktiv: true, version: 7, entscheidung: 7 } }); _bancNetzClientSetzen(c2);
    r = zeichnen(el); finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el); ok(r).props.onClick(""); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain(FRAGE.weiter_schon);
    // refus
    for (const [error, text, offen] of [[{ code: "42501", message: "Keine Berechtigung" }, FRAGE.kein_recht, false],
      [{ code: "55000", message: "Die Steuerung des Netzes ist ausgeschaltet" }, STEUERUNG_AUS_TEXT, false],
      [{ code: "55000", message: "Keine Entscheidung der Eigentümerin vorhanden" }, FRAGE.weiter_fehler, true]]) {
      zuruecksetzen(); onExperten.mockClear();
      _bancNetzClientSetzen(client({ ...LESEN, netz_echt_fortsetzen: { error } }));
      r = zeichnen(el); finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el); ok(r).props.onClick(""); await ruhe(); r = zeichnen(el);
      expect(r.allesText(), error.message).toContain(text);
      expect(onExperten.mock.calls.length > 0, error.message).toBe(offen);
    }
  });

  it("AUS : l'ancien geste — explication, la Steuerung ouverte, AUCUN RPC ; sous-texte « Öffnet die Einstellungen. »", async () => {
    const c = client(LESEN); _bancNetzClientSetzen(c);
    const onExperten = vi.fn();
    for (const an of [AN, { ...AN, fortsetzen: false }]) {
      zuruecksetzen(); c.rufe.length = 0;
      const el = createElement(NetzCockpit, { an, onExperten, jetzt: JETZT, start: PAUSIERT });
      let r = zeichnen(el);
      expect(r.allesText()).toContain("Öffnet die Einstellungen.");
      finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el);
      expect(r.allesText()).toContain("Probelauf");
      ok(r).props.onClick(""); await ruhe();
      expect(onExperten).toHaveBeenLastCalledWith({ steuerung: true });
      expect(c.rufe).toEqual([]);
    }
  });

  it("dans l'onglet : la clé AN arrive au Cockpit par schalter.js", async () => {
    const c = client({ ...LESEN, netz_echt_fortsetzen: { schon_aktiv: false, version: 9 } }); _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an", [NETZ_ECHT_FORTSETZEN_SCHALTER]: "an" }));
    const el = createElement(AblaufVerwaltung, { ...P, start: { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: [], cockpit: PAUSIERT }, jetzt: JETZT });
    zeichnen(el); await ruhe();
    let r = zeichnen(el);
    finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el); ok(r).props.onClick(""); await ruhe();
    expect(c.rufe.map((x) => x[0])).toContain("netz_echt_fortsetzen");
  });
});

describe("NETZ · Cockpit r2 — fehlerAus : les deux 55000", () => {
  it("Probelauf / Steuerung aus reconnus au message ; tout autre refus à l'identique", () => {
    const g = "GENERISCH";
    schalterLeserSetzen(() => ({ [NETZ_COCKPIT_SCHALTER]: "an" }));   // r3 : les nouveaux textes seulement sous la clé du Cockpit
    expect(fehlerAus({ code: "55000", message: "Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation (zuerst „Zurücksetzen simulieren“)" }, g))
      .toEqual({ fehler: PROBELAUF_TEXT, code: "55000", probelauf: true, hebt: true });
    expect(fehlerAus({ code: "55000", message: "Ohne aktuelle Simulation keine Übernahme: bitte zuerst „Simulieren“" }, g)).toEqual({ fehler: PROBELAUF_TEXT, code: "55000", probelauf: true });
    expect(fehlerAus({ code: "55000", message: "Die Steuerung des Netzes ist ausgeschaltet" }, g)).toEqual({ fehler: STEUERUNG_AUS_TEXT, code: "55000", steuerungAus: true });
    expect(fehlerAus({ code: "55000", message: "Die Steuerung des Netzes ist ausgeschaltet (netz:steuerung_1201): ohne sie kein Zurück in einem Klick" }, g).fehler).toBe("Die Steuerung ist ausgeschaltet.");
    expect(PROBELAUF_TEXT).toBe("Dafür braucht es zuerst einen Probelauf (Simulation).");
    // inchangés
    for (const m of ["Ohne Verlauf des Zwillings keine Simulation", "Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck",
      "Der Netz-Motor ist ausgeschaltet (netz:motor_1201)", "irgendwas", ""]) expect(fehlerAus({ code: "55000", message: m }, g)).toEqual({ fehler: g, code: "55000" });
    expect(fehlerAus({ code: "42501", message: "Keine Berechtigung — x" }, g)).toEqual({ fehler: "Keine Berechtigung — x", code: "42501" });
    expect(fehlerAus({ code: "22023", message: "permission denied for x" }, g)).toEqual({ fehler: g, code: "22023" });
    // la Steuerung : un retour qui remonte ouvre « Zurücksetzen simulieren » ; « aus » reste gesperrt
    const h = fehlerAus({ code: "55000", message: "Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation" }, g);
    expect(steuerungFehler(h)).toMatchObject({ zurueckSimulieren: true, text: STEUERUNG_TEXT.zurueck_simulieren });
    expect(steuerungFehler(fehlerAus({ code: "55000", message: "Die Steuerung des Netzes ist ausgeschaltet" }, g))).toMatchObject({ gesperrt: true, text: STEUERUNG_TEXT.aus });
  });

  it("⏸ : « Steuerung aus » le dit sans ouvrir la Steuerung ; « Probelauf » ouvre la Steuerung (comme r1)", async () => {
    const onExperten = vi.fn();
    schalterLeserSetzen(() => ({ [NETZ_COCKPIT_SCHALTER]: "an" }));
    const el = createElement(NetzCockpit, { an: AN, onExperten, jetzt: JETZT, start: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } });
    _bancNetzClientSetzen(client({ ...LESEN, netz_steuerung_zurueck: { error: { code: "55000", message: "Die Steuerung des Netzes ist ausgeschaltet" } } }));
    let r = zeichnen(el); finde(r, "data-cockpit-steuer", "pause")[0].props.onClick(); r = zeichnen(el); ok(r).props.onClick(""); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Die Steuerung ist ausgeschaltet.");
    expect(onExperten).not.toHaveBeenCalled();
  });
});

describe("NETZ · Cockpit r2 — réserves M3 (B1, B2, M1, L1–L6)", () => {
  it("B1 : « Ja » sur melden / beenden = la décision vermerkt ; le message le dit", async () => {
    for (const tun of ["melden", "beenden"]) expect(vorschlagKarte({ ...VORSCHLAEGE[1], tun, nr: 1 }, { modelle: M, funktionen: F }).jaFolge).toBe(VERMERKT_FOLGE);
    expect(VERMERKT_FOLGE).toBe("Dann wird deine Entscheidung vermerkt; den Schritt erledigt der laufende Ablauf.");
    expect(vorschlagKarte(VORSCHLAEGE[0], { modelle: M, funktionen: F }).jaFolge).toBe("Dann wird der Ablauf gestartet.");
    const c = client({ ...LESEN, tagesbericht_netz_vorschlag_entscheiden: (a) => ({ id: a.p_id, stand: a.p_stand }) }); _bancNetzClientSetzen(c);
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, an: AN, jetzt: JETZT, start: { vorschlaege: [VORSCHLAEGE[1]], leitung: { ...LEITUNG, offen: [] }, echt: ECHT, versionen: VERSIONEN } });
    let r = zeichnen(el);
    expect(r.allesText()).toContain(VERMERKT_FOLGE);
    knopfIn(r, karteVon(r, "warten")[0], "ja").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Vermerkt. Den Schritt erledigt der laufende Ablauf.");
    expect(r.allesText()).not.toContain("Erledigt. Danke!");
  });

  it("B2 : double clic sur « Ja » (starten) → UN seul départ, UNE décision ; la carte disparaît dès la réponse", async () => {
    let freigeben; const lesen = new Promise((res) => { freigeben = res; });
    const c = client({ ...LESEN, tagesbericht_netz_vorschlag_entscheiden: (a) => ({ id: a.p_id, stand: a.p_stand }) }); _bancNetzClientSetzen(c);
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k" } })) };
    const onNeuLaden = vi.fn(() => lesen);   // la relecture de l'onglet traîne
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, an: AN, gesten, onNeuLaden, ich: P.ich, jetzt: JETZT,
      start: { vorschlaege: [VORSCHLAEGE[0]], leitung: { ...LEITUNG, offen: [] }, echt: ECHT, versionen: VERSIONEN } });
    let r = zeichnen(el);
    const knopf = knopfIn(r, karteVon(r, "warten")[0], "ja");
    knopf.props.onClick(); knopf.props.onClick();   // deux clics avant le rendu suivant
    await ruhe(); r = zeichnen(el);
    expect(karteVon(r, "warten")).toHaveLength(0);   // masquée tout de suite
    expect(r.allesText()).toContain(COCKPIT_TEXT.leer);
    // pendant la relecture : toujours verrouillé
    const nochmal = finde(r, "data-cockpit-steuer", "pause")[0];
    expect(nochmal.props.disabled).toBe(true);
    freigeben(); await ruhe(); r = zeichnen(el);
    expect(gesten.starten).toHaveBeenCalledTimes(1);
    expect(c.rufe.filter(([n]) => n === "tagesbericht_netz_vorschlag_entscheiden")).toHaveLength(1);
    expect(finde(r, "data-cockpit-steuer", "pause")[0].props.disabled).toBe(false);
  });

  it("B2 : « Vorschläge des Netzes » — double clic sur « Annehmen » → UN seul départ", async () => {
    const c = client({ ...LESEN, tagesbericht_netz_vorschlag_entscheiden: (a) => ({ id: a.p_id, stand: a.p_stand }) }); _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" }));
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k" } })) };
    const repo = { lesen: vi.fn(async () => [VORSCHLAEGE[0]]), entscheiden: vi.fn(async ({ id, stand }) => ({ id, stand })) };
    const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, gesten, repo, start: [VORSCHLAEGE[0]], startStand: {}, jetzt: JETZT, onGestartet: async () => {} });
    const r = zeichnen(el);
    const k = r.finde((x) => x.tag === "button" && x.props["data-geste"] === "annehmen")[0];
    k.props.onClick(); k.props.onClick();
    await ruhe(); await ruhe();
    expect(gesten.starten).toHaveBeenCalledTimes(1);
    expect(repo.entscheiden).toHaveBeenCalledTimes(1);
  });

  it("M1 : les sous-textes des boutons ; L1 : l'exemple « fragt » et « Was ist das hier? » suivant l'état ; Lohn une fois", () => {
    expect(KNOPF_TEXT.pause.unter).toBe("Das Netz macht nichts mehr von allein. Alle Stufen gehen zurück auf ‚fragt vorher‘.");
    expect(KNOPF_TEXT.weiter_an.unter).toBe("Stellt die Automatik so wieder her, wie die Chefin sie eingestellt hat; Lohn bleibt bei dir.");
    expect(KNOPF_TEXT.weiter.unter).toBe("Öffnet die Einstellungen.");
    expect(STUFEN.find((x) => x.key === "fragt").beispiel).toBe("z. B. alles mit Lohn oder Geld");
    expect(wasText("auto")).toBe(COCKPIT_TEXT.was_text);
    for (const st of ["test", "pausiert", "unbekannt"]) expect(wasText(st)).toContain("Testbetrieb");
    expect(wasText("fragt")).toContain("fragt es dich");
    for (const st of ["auto", "fragt", "test"]) expect(wasText(st)).not.toContain("Lohn entscheidest");
    globalThis.window.localStorage.getItem = () => null;
    const r = zeichnen(createElement(NetzCockpit, { an: AN, jetzt: JETZT, start: PAUSIERT }));
    expect(r.allesText()).toContain(COCKPIT_TEXT.was_text_test);
    expect(COCKPIT_TEXT.was_text_test).not.toContain("Lohn");   // le compte dans le DOM : netz-cockpit-1202-aus.test.jsx ② (rendu serveur, 1)
  });

  it("L2 : le message suit la réponse du serveur (ausgefuehrt, kein_empfaenger, hinfaellig, wartet)", async () => {
    const m = { quelle: "motor" }; const v = { quelle: "vorschlag" };
    expect(erfolgText(m, "ja", { zustand: "ausgefuehrt" })).toEqual({ text: "Erledigt. Danke!", fehler: false });
    expect(erfolgText(m, "ja", { zustand: "kein_empfaenger" }).fehler).toBe(true);
    expect(erfolgText(m, "ja", { zustand: "kein_empfaenger" }).text).toMatch(/^Nicht ausgeführt/);
    expect(erfolgText(m, "ja", { zustand: "hinfaellig" }).text).toMatch(/Nicht mehr nötig/);
    expect(erfolgText(m, "ja", { zustand: "wartet" }).text).toMatch(/Vorgemerkt/);
    expect(erfolgText(v, "ja", { angenommen: true, gestartet: { id: "k" } }).text).toBe("Gestartet. Der Ablauf läuft.");
    expect(erfolgText(v, "nein", { verworfen: true }).text).toBe("Abgelehnt. Es passiert nichts.");
    const c = client({ ...LESEN, netz_leitung_entscheiden: { ref: "pt_aaaaaaaaaaaa", zustand: "kein_empfaenger" } }); _bancNetzClientSetzen(c);
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, an: AN, jetzt: JETZT, onNeuLaden: async () => {},
      start: { vorschlaege: [], leitung: { ...LEITUNG, offen: [LEITUNG.offen[0]] }, echt: ECHT, versionen: VERSIONEN } });
    let r = zeichnen(el);
    knopfIn(r, karteVon(r, "warten")[0], "ja").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Nicht ausgeführt: Gerade ist niemand da");
    expect(r.allesText()).not.toContain("Erledigt. Danke!");
  });

  it("L3 : ⏸ gris → sa raison est écrite ; L4 : sans la Steuerung, pas de « Alles prüfen »", () => {
    const ohneTest = { ...VERSIONEN, liste: VERSIONEN.liste.filter((x) => !x.werte.testmodus) };
    let r = zeichnen(createElement(NetzCockpit, { an: AN, jetzt: JETZT, start: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: ohneTest } }));
    expect(finde(r, "data-cockpit-steuer", "pause")[0].props.disabled).toBe(true);
    expect(r.finde((k) => k.props["data-cockpit-gesperrt"] === "pause")).toHaveLength(1);
    expect(r.allesText()).toContain(FRAGE.pause_fehlt);
    zuruecksetzen();
    r = zeichnen(createElement(NetzCockpit, { an: AN, jetzt: JETZT, start: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }));
    expect(r.finde((k) => k.props["data-cockpit-gesperrt"] !== undefined)).toHaveLength(0);
    expect(finde(r, "data-cockpit-steuer", "pruefen")).toHaveLength(1);
    zuruecksetzen();
    r = zeichnen(createElement(NetzCockpit, { an: { netz: true }, jetzt: JETZT, start: {} }));
    expect(finde(r, "data-cockpit-steuer", "pruefen")).toHaveLength(0);
    expect(finde(r, "data-cockpit-steuer", "experten")).toHaveLength(1);
  });

  it("L5 : « Alles prüfen » une 2e fois rouvre la Steuerung SANS remonter « Vorschläge des Netzes » ; un seul « Expertenansicht schließen »", async () => {
    const c = client({ ...LESEN, tagesbericht_netz_stand: {}, netz_zwilling_verlauf: null, netz_schutz_einstufung: null }); _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }));
    const el = createElement(AblaufVerwaltung, { ...P, start: { modelle: M, funktionen: F, laufend: LAUFEND,
      cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }, jetzt: JETZT });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const lesungen = () => c.rufe.filter(([n]) => n === "tagesbericht_netz_vorschlaege_lesen").length;
    finde(r, "data-cockpit-steuer", "pruefen")[0].props.onClick(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const n1 = lesungen();
    expect(n1).toBe(1);   // « Vorschläge des Netzes » monté une fois (sans `start`, il lit)
    const steuer = () => r.finde((k) => k.tag === "button" && r.text(k) === "Steuerung des Netzes")[0];
    expect(steuer().props["aria-expanded"]).toBe(true);
    steuer().props.onClick(); r = zeichnen(el);
    expect(steuer().props["aria-expanded"]).toBe(false);
    finde(r, "data-cockpit-steuer", "pruefen")[0].props.onClick(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(steuer().props["aria-expanded"]).toBe(true);
    expect(lesungen()).toBe(n1);   // aucun remontage (r1 : une lecture de plus par clic)
    expect(r.finde((k) => k.tag === "button" && /Expertenansicht schließen/.test(r.text(k)))).toHaveLength(1);
  });

  it("L6 : ohneTechnik ne retire que des motifs ancrés", () => {
    expect(ohneTechnik("Lohn_Monat S12 Prüfung")).toBe("Lohn_Monat S12 Prüfung");
    expect(ohneTechnik("Auftrag 11111111-1111-4111-8111-111111111111 fertig")).toBe("Auftrag fertig");
    expect(ohneTechnik("Ref pt_0123456789ab")).toBe("Ref");
    expect(ohneTechnik("pt_kurz bleibt")).toBe("pt_kurz bleibt");
    expect(ohneTechnik("starten:S31:plan")).toBe("");   // r3 (M3) : en tête et suivi d'un motif technique seulement
    expect(ohneTechnik("Start: starten:S31")).toBe("Start: starten");   // pas en tête : la prose reste (seul « :S31 » collé tombe)
    expect(ohneTechnik("Bitte starten: morgen früh")).toBe("Bitte starten: morgen früh");
    expect(ohneTechnik("starten: morgen")).toBe("starten: morgen");
    expect(ohneTechnik("Glocke:S31")).toBe("Glocke");
    expect(cockpitSicht({ laufend: [], vorschlaege: [], leitung: null, echt: ECHT, heute: "2026-12-02" }).status).toBe("auto");
  });
});
