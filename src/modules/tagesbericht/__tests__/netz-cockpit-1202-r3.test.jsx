// ============================================================
//  NETZ · COCKPIT r3 (M9, 02.12, lot netz-cockpit-1202 r3 ; réserves M3 sur r2). Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES.
//   (1) fehlerAus : clé netz:cockpit_1202 AUS → tout 55000 garde le message d'hier (Steuerung, Expertenansicht à l'identique) ;
//   (4) ▶ : « höchstens so automatisch, nie mehr » ; « n Abläufe fragen weiterhin vorher. » si nicht_exakt ;
//   (5) sans modèle, un nom lisible ou « ein Ablauf », jamais l'id brut ;
//   (7) départ réussi + décision refusée : « Gestartet – Entscheidung wird nachgetragen », un nouveau clic ne relance JAMAIS
//       gesten.starten (Cockpit ET « Vorschläge des Netzes ») ;
//   (8) 000520 (6e passe) : « n neue Abläufe – bitte einstufen » (n > 0), lu dans la lecture groupée, clé Einstufung AN seule ;
//   P2 : le message « Probelauf » redit au-dessus de la Steuerung ; P3 : « Lohn entscheidest immer du. » hors de l'aide.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzCockpit from "../components/NetzCockpit.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen, steuerungRepository, _bancNachtragenLeeren, NACHTRAGEN_TEXT, NACHTRAGEN_KNOPF, NACHTRAGEN_SPEICHER, annehmen, gestartetOhneEntscheidung } from "../netzVorschlaege.js";
import { fehlerAus } from "../repository.js";
import { steuerungFehler, STEUERUNG_TEXT } from "../netzSteuerung.js";
import { NETZ_COCKPIT_SCHALTER } from "../schalter.js";
import { vorschlagKarte, motorKarte, lesbarerName, nichtExaktText, neueText, FRAGE, WIE_PUNKTE } from "../netzCockpit.js";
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
const HEBT = "Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation (zuerst „Zurücksetzen simulieren“)";

beforeEach(() => {
  zuruecksetzen(); _bancNachtragenLeeren();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("NETZ · Cockpit r3 — (1) fehlerAus : AUS à l'identique", () => {
  it("clé netz:cockpit_1202 absente / « aus » : tout 55000 garde le texte générique d'hier ; la Steuerung dit « aus » comme hier", async () => {
    for (const karte of [null, {}, { ...KARTE_NETZ }, { ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "aus" }]) {
      schalterLeserSetzen(karte === null ? null : () => karte);
      for (const m of [HEBT, "Ohne aktuelle Simulation keine Übernahme", "Die Steuerung des Netzes ist ausgeschaltet", "irgendwas"]) {
        expect(fehlerAus({ code: "55000", message: m }, "GENERISCH"), m).toEqual({ fehler: "GENERISCH", code: "55000" });
      }
      expect(steuerungFehler(fehlerAus({ code: "55000", message: HEBT }, "x"))).toEqual({ text: STEUERUNG_TEXT.aus, gesperrt: true, neuLaden: false });
    }
    // par le vrai dépôt de la Steuerung : le message d'hier
    schalterLeserSetzen(() => ({ ...KARTE_NETZ }));
    _bancNetzClientSetzen(client({ netz_steuerung_zurueck: { error: { code: "55000", message: HEBT } } }));
    expect(await steuerungRepository.zurueck({ version: 1, grund: "abc" })).toEqual({ fehler: "Nicht gespeichert — bitte erneut versuchen.", code: "55000" });
    // AN : les mots simples
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }));
    expect((await steuerungRepository.zurueck({ version: 1, grund: "abc" })).fehler).toBe("Dafür braucht es zuerst einen Probelauf (Simulation).");
  });
});

describe("NETZ · Cockpit r3 — (4) (5) textes", () => {
  it("(4) « höchstens so automatisch, nie mehr » ; « n Abläufe fragen weiterhin vorher. » après ▶", async () => {
    expect(FRAGE.weiter_an_text).toContain("wie die Chefin es eingestellt hat (höchstens so automatisch, nie mehr)");
    expect(FRAGE.weiter_an_text).not.toContain("genau so");
    expect(nichtExaktText([])).toBe("");
    expect(nichtExaktText([{ art: "ablauf", element: "a", aktion: "alle", stufe: 1 }])).toBe("1 Ablauf fragt weiterhin vorher.");
    expect(nichtExaktText([{ art: "ablauf", element: "a", aktion: "alle", stufe: 1 }, { art: "ablauf", element: "a", aktion: "starten", stufe: 1 }, { art: "schritt", element: "b#1", aktion: "alle", stufe: 1 }]))
      .toBe("2 Abläufe fragen weiterhin vorher.");
    // r3c : seules les lignes à 1 « fragen vorher » ; une ligne à 0 (paie) ne demande rien
    expect(nichtExaktText([{ art: "ablauf", element: "a", aktion: "alle", stufe: 0 }])).toBe("");
    expect(nichtExaktText([{ art: "ablauf", element: "a", aktion: "alle", stufe: 0 }, { art: "signal", element: "s", aktion: "alle", stufe: 1 }])).toBe("1 Ablauf fragt weiterhin vorher.");
    schalterLeserSetzen(() => ({ [NETZ_COCKPIT_SCHALTER]: "an" }));
    _bancNetzClientSetzen(client({ ...LESEN, netz_echt_fortsetzen: { schon_aktiv: false, version: 9, entscheidung: 7,
      nicht_exakt: [{ art: "ablauf", element: "x", aktion: "alle", stufe: 1 }, { art: "signal", element: "y", aktion: "alle", stufe: 0 }] } }));
    const el = createElement(NetzCockpit, { an: { ...AN, fortsetzen: true }, jetzt: JETZT, start: PAUSIERT });
    let r = zeichnen(el); finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain("(höchstens so automatisch, nie mehr)");
    ok(r).props.onClick(""); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain(`${FRAGE.weiter_fertig} 1 Ablauf fragt weiterhin vorher.`);   // r3c : la ligne à 0 ne compte pas (r3 : 2)
    // r3c (P2) : le résultat redit sous « Steuern »
    const unten = r.finde((k) => k.props["data-cockpit-meldung-steuern"] !== undefined);
    expect(unten).toHaveLength(1);
    expect(r.text(unten[0])).toBe(`${FRAGE.weiter_fertig} 1 Ablauf fragt weiterhin vorher.`);
  });

  it("(5) sans modèle : un nom lisible ou « ein Ablauf », jamais l'id brut", () => {
    expect(lesbarerName("lohn_sonder_lauf")).toBe("Lohn Sonder Lauf");   // r3c (P3) : chaque mot (r3 : « Lohn sonder lauf »)
    expect(lesbarerName("11111111-1111-4111-8111-111111111111")).toBe("ein Ablauf");
    expect(lesbarerName("pt_0123456789ab")).toBe("ein Ablauf");
    expect(lesbarerName("")).toBe("ein Ablauf");
    const k = vorschlagKarte({ ...VORSCHLAEGE[0], ablauf_id: "lohn_sonder_lauf" }, { modelle: M, funktionen: F });
    expect(k.satz).toBe("„Lohn Sonder Lauf“ starten");
    expect(k.satz).not.toContain("lohn_sonder_lauf");
    expect(vorschlagKarte({ ...VORSCHLAEGE[0], ablauf_id: "22222222-2222-4222-8222-222222222222" }, { modelle: M, funktionen: F }).satz).toBe("Einen Ablauf starten");   // r3c (P2) : sans guillemets
    expect(motorKarte({ ref: "r", ablauf_id: "pt_0123456789ab", nr: 1, aktion: "weitergeben" }, { modelle: M, funktionen: F }).satz).toBe("Einen Ablauf weitergeben");
    expect(motorKarte({ ref: "r", ablauf_id: "pt_0123456789ab", nr: 1, aktion: "erinnern" }, { modelle: M, funktionen: F }).satz).toBe("An einen Ablauf erinnern");
    expect(FRAGE.weiter_schon).toBe("Die Automatik läuft schon.");   // r3c
  });

  it("P3 : « Lohn entscheidest immer du. » n'est plus dans l'aide (une seule fois à l'écran, même aide ouverte)", () => {
    for (const p of WIE_PUNKTE) expect(p.text).not.toContain("Lohn entscheidest");
  });
});

describe("NETZ · Cockpit r3 — (7) départ fait, décision refusée : jamais un second départ", () => {
  const fehltEinmal = () => { let n = 0; return () => (n++ === 0 ? { error: { code: "PT500", message: "x" } } : null); };
  it("Cockpit : marqué « Gestartet – Entscheidung wird nachgetragen » ; un nouveau clic ne fait QUE la décision", async () => {
    const einmal = fehltEinmal();
    const c = client({ ...LESEN }); _bancNetzClientSetzen(c);
    c.rpc = async (n, a) => { c.rufe.push([n, a]); if (n === "tagesbericht_netz_vorschlag_entscheiden") { const e = einmal(); if (e) return { data: null, ...e }; return { data: { id: a.p_id, stand: a.p_stand }, error: null }; } return { data: LESEN[n] || {}, error: null }; };
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k" } })) };
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, an: AN, gesten, onNeuLaden: async () => {}, ich: P.ich, jetzt: JETZT,
      start: { vorschlaege: [VORSCHLAEGE[0]], leitung: { ...LEITUNG, offen: [] }, echt: ECHT, versionen: VERSIONEN } });
    let r = zeichnen(el);
    knopfIn(r, karteVon(r, "warten")[0], "ja").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(gesten.starten).toHaveBeenCalledTimes(1);
    const karte = karteVon(r, "warten")[0];
    expect(r.text(karte)).toContain(NACHTRAGEN_TEXT);
    expect(r.text(knopfIn(r, karte, "ja"))).toContain(NACHTRAGEN_KNOPF);
    expect(knopfIn(r, karte, "nein").props.disabled).toBe(true);
    expect(r.allesText()).toContain(NACHTRAGEN_TEXT);
    knopfIn(r, karte, "ja").props.onClick(); await ruhe(); r = zeichnen(el);
    expect(gesten.starten).toHaveBeenCalledTimes(1);   // jamais un second départ
    expect(c.rufe.filter(([n]) => n === "tagesbericht_netz_vorschlag_entscheiden")).toHaveLength(2);
    // décision écrite : la carte de ce départ disparaît (la relecture rend les autres : 1 proposition + 3 du moteur)
    expect(karteVon(r, "warten").filter((k) => k.props["data-quelle"] === "vorschlag")).toHaveLength(1);
    expect(r.finde((k) => k.props["data-cockpit-nachtragen"] !== undefined)).toHaveLength(0);
  });

  it("« Vorschläge des Netzes » : idem (Annehmen → « Entscheidung nachtragen », Verwerfen gris, starten une seule fois)", async () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" }));
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k" } })) };
    let n = 0;
    const repo = { lesen: vi.fn(async () => [VORSCHLAEGE[0]]), entscheiden: vi.fn(async ({ id, stand }) => (n++ === 0 ? { fehler: "x", code: null } : { id, stand })) };
    const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, gesten, repo, start: [VORSCHLAEGE[0]], startStand: {}, jetzt: JETZT, onGestartet: async () => {} });
    let r = zeichnen(el);
    r.finde((x) => x.tag === "button" && x.props["data-geste"] === "annehmen")[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(r.finde((x) => x.props["data-netz-nachtragen"] !== undefined)).toHaveLength(1);
    const k = r.finde((x) => x.tag === "button" && x.props["data-geste"] === "annehmen")[0];
    expect(r.text(k)).toBe(NACHTRAGEN_KNOPF);
    expect(r.finde((x) => x.tag === "button" && x.props["data-geste"] === "verwerfen")[0].props.disabled).toBe(true);
    k.props.onClick(); await ruhe(); await ruhe();
    expect(gesten.starten).toHaveBeenCalledTimes(1);
    expect(repo.entscheiden).toHaveBeenCalledTimes(2);
  });

  it("r3c : la protection survit à un rechargement (navigateur) ; décision écrite → oubliée ; sans stockage : la page seule", async () => {
    const lager = new Map();
    globalThis.window.localStorage = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k) };
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k1" } })) };
    let n = 0;
    const repo = { entscheiden: vi.fn(async ({ id, stand }) => (n++ === 0 ? { fehler: "x", code: null } : { id, stand })) };
    const v = VORSCHLAEGE[0];
    const r1 = await annehmen({ vorschlag: v, modelle: M, funktionen: F, gesten, repo });
    expect(r1).toMatchObject({ nachtragen: true });
    expect(JSON.parse(lager.get(NACHTRAGEN_SPEICHER))[v.id]).toMatchObject({ kette: "k1" });
    expect(lager.get(NACHTRAGEN_SPEICHER)).not.toMatch(/Leitung|Lohn|name/i);   // ids seulement
    _bancNachtragenLeeren({ nurSeite: true });   // « rechargement » : la mémoire de la page est vide
    expect(gestartetOhneEntscheidung(v.id)).toBe(true);
    // l'écran le montre tout de suite : « Nachtragen » à la place de « Annehmen »
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" }));
    const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, gesten, repo: { ...repo, lesen: async () => [v] }, start: [v], startStand: {}, jetzt: JETZT, onGestartet: async () => {} });
    const r = zeichnen(el);
    expect(r.text(r.finde((x) => x.tag === "button" && x.props["data-geste"] === "annehmen")[0])).toBe(NACHTRAGEN_KNOPF);
    const r2 = await annehmen({ vorschlag: v, modelle: M, funktionen: F, gesten, repo });
    expect(r2).toMatchObject({ angenommen: true });
    expect(gesten.starten).toHaveBeenCalledTimes(1);   // jamais un second départ, même après le rechargement
    expect(lager.has(NACHTRAGEN_SPEICHER)).toBe(false);
    expect(gestartetOhneEntscheidung(v.id)).toBe(false);
    // stockage qui lève : rien ne casse, la page protège quand même
    globalThis.window.localStorage = { getItem() { throw new Error("blockiert"); }, setItem() { throw new Error("blockiert"); } };
    n = 0;
    expect(await annehmen({ vorschlag: v, modelle: M, funktionen: F, gesten, repo })).toMatchObject({ nachtragen: true });
    expect(gestartetOhneEntscheidung(v.id)).toBe(true);
    expect(gesten.starten).toHaveBeenCalledTimes(2);
    await annehmen({ vorschlag: v, modelle: M, funktionen: F, gesten, repo });
    expect(gesten.starten).toHaveBeenCalledTimes(2);
  });
});

describe("NETZ · Cockpit r3 — P2 : le message « Probelauf » redit au-dessus de la Steuerung", () => {
  it("⏸ refusé (simulation exigée) : l'Expertenansicht s'ouvre sur la Steuerung, le message y est redit", async () => {
    const c = client({ ...LESEN, tagesbericht_netz_stand: {}, netz_zwilling_verlauf: null, netz_steuerung_zurueck: { error: { code: "55000", message: HEBT } } }); _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }));
    const el = createElement(AblaufVerwaltung, { ...P, start: { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: [],
      cockpit: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }, jetzt: JETZT });
    zeichnen(el); await ruhe();
    let r = zeichnen(el);
    finde(r, "data-cockpit-steuer", "pause")[0].props.onClick(); r = zeichnen(el);
    ok(r).props.onClick(""); await ruhe(); zeichnen(el); await ruhe(); r = zeichnen(el);
    const h = r.anker("tagesbericht.netz.steuerung.hinweis");
    expect(h).toHaveLength(1);
    expect(r.text(h[0])).toContain("Pausieren ging nicht in einem Klick");
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(1);
    // un autre chemin vers la Steuerung (« Alles prüfen ») : le message n'y est plus
    finde(r, "data-cockpit-steuer", "pruefen")[0].props.onClick(); r = zeichnen(el);
    expect(r.anker("tagesbericht.netz.steuerung.hinweis")).toHaveLength(0);
  });
  it("r3c : le rouge redit dans la Steuerung tombe après un ⏸ réussi (et après un ▶ réussi)", async () => {
    let zurueckOk = false;
    const c = client({ ...LESEN, tagesbericht_netz_stand: {}, netz_zwilling_verlauf: null,
      netz_steuerung_zurueck: () => (zurueckOk ? { version: 9, zurueck_auf: 1 } : null) });
    c.rpc = async (n, a) => { c.rufe.push([n, a]);
      if (n === "netz_steuerung_zurueck" && !zurueckOk) return { data: null, error: { code: "55000", message: HEBT } };
      if (n === "netz_steuerung_zurueck") return { data: { version: 9, zurueck_auf: 1 }, error: null };
      return { data: LESEN[n] || {}, error: null }; };
    _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }));
    const el = createElement(AblaufVerwaltung, { ...P, start: { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: [],
      cockpit: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }, jetzt: JETZT });
    zeichnen(el); await ruhe();
    let r = zeichnen(el);
    finde(r, "data-cockpit-steuer", "pause")[0].props.onClick(); r = zeichnen(el);
    ok(r).props.onClick(""); await ruhe(); zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.anker("tagesbericht.netz.steuerung.hinweis")).toHaveLength(1);
    zurueckOk = true;
    finde(r, "data-cockpit-steuer", "pause")[0].props.onClick(); r = zeichnen(el);
    ok(r).props.onClick(""); await ruhe(); zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain(FRAGE.pause_fertig);
    expect(r.anker("tagesbericht.netz.steuerung.hinweis")).toHaveLength(0);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(1);   // la Steuerung reste ouverte, seul le rouge tombe
  });
});

describe("NETZ · Cockpit r3 — (8) « n neue Abläufe – bitte einstufen »", () => {
  const LESEN_E = (n) => ({ ...LESEN, netz_schutz_einstufung: { an: true, anzahl_offen: n, anzahl_frei: 0, offen: [], klassen: {} } });
  const montieren = async (c, an) => {
    _bancNetzClientSetzen(c);
    const onExperten = vi.fn();
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, an, onExperten, onNeuLaden: async () => {}, ich: P.ich, jetzt: JETZT });
    zeichnen(el); await ruhe(); await ruhe();
    return { r: zeichnen(el), onExperten };
  };
  const zeile = (r) => r.finde((k) => k.tag === "button" && k.props["data-cockpit-geste"] === "einstufen");
  const zaehlen = (c) => c.rufe.reduce((m, [n]) => ({ ...m, [n]: (m[n] || 0) + 1 }), {});

  it("clé Einstufung AN : UNE lecture groupée (chaque RPC une fois), la ligne ouvre le chemin de « Alles prüfen »", async () => {
    const c = client(LESEN_E(3));
    const { r, onExperten } = await montieren(c, { ...AN, einstufung: true });
    expect(zaehlen(c)).toEqual({ tagesbericht_netz_vorschlaege_lesen: 1, netz_leitung_lesen: 1, netz_echt_status: 1, netz_steuerung_versionen: 1, netz_schutz_einstufung: 1 });
    const z = zeile(r);
    expect(z).toHaveLength(1);
    expect(r.text(z[0])).toContain("3 neue Abläufe – bitte einstufen");
    z[0].props.onClick();
    expect(onExperten).toHaveBeenCalledWith({ steuerung: true, einstufung: true });
    const pruefen = finde(r, "data-cockpit-steuer", "pruefen")[0];
    onExperten.mockClear(); pruefen.props.onClick();
    expect(onExperten).toHaveBeenCalledWith({ steuerung: true, einstufung: true });   // le même chemin
  });

  it("clé Einstufung AUS : aucune lecture de plus, aucune ligne", async () => {
    const c = client(LESEN_E(3));
    const { r } = await montieren(c, AN);
    expect(c.rufe.map(([n]) => n)).not.toContain("netz_schutz_einstufung");
    expect(c.rufe).toHaveLength(4);
    expect(zeile(r)).toHaveLength(0);
    expect(r.allesText()).not.toContain("bitte einstufen");
  });

  it("n = 0 (ou lecture en échec) : aucune ligne ; Steuerung AUS : ni lecture ni ligne", async () => {
    let c = client(LESEN_E(0));
    expect(zeile((await montieren(c, { ...AN, einstufung: true })).r)).toHaveLength(0);
    abbauen(); zuruecksetzen();
    c = client({ ...LESEN, netz_schutz_einstufung: { error: { code: "55000", message: "x" } } });
    expect(zeile((await montieren(c, { ...AN, einstufung: true })).r)).toHaveLength(0);
    abbauen(); zuruecksetzen();
    c = client(LESEN_E(2));
    const { r } = await montieren(c, { ...AN, steuerung: false, einstufung: true });
    expect(c.rufe.map(([n]) => n)).not.toContain("netz_schutz_einstufung");
    expect(zeile(r)).toHaveLength(0);
  });

  it("le texte : singulier, pluriel, rien sous 1", () => {
    expect(neueText(1)).toBe("1 neuer Ablauf – bitte einstufen");
    expect(neueText(4)).toBe("4 neue Abläufe – bitte einstufen");
    for (const n of [0, -1, null, undefined, "x", 1.5]) expect(neueText(n)).toBe("");
  });
});
