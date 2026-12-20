// ============================================================
//  NETZ · COCKPIT (M9, 02.12, lot netz-cockpit-1202 ; clé client netz:cockpit_1202). Mini-rendu sans DOM (mod-1111) et rendu
//  serveur. DONNÉES INVENTÉES (_netz-cockpit-daten.js : aucun nom de personne).
//   ① AUS : l'onglet d'hier À L'OCTET (empreinte prise sur 35c22e004f, fixtures/netz-cockpit-1202-aus.json) — clé absente,
//      « aus », sans carte, prop false, clé AN hors Leitung ; aucun appel du Cockpit ;
//   ② AN : le Cockpit en tête, l'écran d'hier replié (« Expertenansicht ») ; les textes d'aide ; les nombres ;
//   ③ aucun identifiant technique dans le DOM du Cockpit (uuid, « :S\d+ », « starten: », darf_3, Stufe, jeton pt_…) ;
//   ④ chaque bouton → le RPC EXISTANT attendu, avec ses arguments (client simulé sous les VRAIS dépôts) ;
//   ⑤ une lecture groupée : 4 RPC au plus (= l'écran d'hier) ; aucune requête par carte ;
//   ⑥ état vide « Alles erledigt 🎉 » ; ⑦ « Was ist das hier? » se replie et se souvient (stockage absent : rendu quand même) ;
//      « Wie funktioniert das? » s'ouvre ; ⑧ la clé dans ETAT-CIBLE.md, aucune ligne JSON ; ⑨ aucun nom de personne dans le code.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzCockpit, { WAS_SPEICHER } from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { NETZ_COCKPIT_SCHALTER } from "../schalter.js";
import { cockpitSicht, COCKPIT_TEXT, WIE_PUNKTE } from "../netzCockpit.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

const P = { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {} };

/** Un client Supabase simulé : chaque rpc est noté ; la réponse suit le nom. */
function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name]; return { data: typeof a === "function" ? a(args) : a === undefined ? {} : a, error: null }; } };
}
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true };
const finde = (r, attr, wert) => r.finde((k) => k.tag === "button" && k.props[attr] === wert);
const karteVon = (r, art) => r.finde((k) => k.props["data-cockpit-karte"] === art);
const knopfIn = (r, karte, g) => { const in_ = new Set(); const sammeln = (k) => { in_.add(k); (k.kinder || []).forEach(sammeln); }; sammeln(karte);
  return r.finde((k) => in_.has(k) && k.tag === "button" && k.props["data-cockpit-geste"] === g)[0]; };

const speicher = new Map();
beforeEach(() => {
  zuruecksetzen(); speicher.clear();
  globalThis.window = { addEventListener() {}, removeEventListener() {},
    localStorage: { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => { speicher.set(k, String(v)); } } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("NETZ · Cockpit — clé client netz:cockpit_1202", () => {
  it("① AUS : aucun appel du Cockpit au montage (mini-rendu, client simulé)", async () => {
    const c = client(LESEN); _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" }));
    zeichnen(createElement(AblaufVerwaltung, { ...P, start: { modelle: M, funktionen: F, laufend: LAUFEND } })); await ruhe();
    expect(c.rufe).toEqual([]);
  });

  it("④ « Ja » / « Nein » : les RPC des blocs d'aujourd'hui, mêmes arguments", async () => {
    const c = client({ ...LESEN, tagesbericht_netz_vorschlag_entscheiden: (a) => ({ id: a.p_id, stand: a.p_stand }), netz_leitung_entscheiden: { ok: true } });
    _bancNetzClientSetzen(c);
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k" } })), leitungWeitergeben: vi.fn(async () => ({ ok: true })) };
    const onNeuLaden = vi.fn(async () => {});
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, gesten, onNeuLaden, ich: P.ich, jetzt: JETZT });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(c.rufe.map((x) => x[0]).sort()).toEqual(["netz_echt_status", "netz_leitung_lesen", "netz_steuerung_versionen", "tagesbericht_netz_vorschlaege_lesen"]);
    const nachher = async (fn) => { c.rufe.length = 0; await fn(); await ruhe(); r = zeichnen(el); return c.rufe.filter(([n]) => !/lesen|status|versionen/.test(n)); };
    // Vorschlag « starten » : Ja → le départ EXISTANT (gesten.starten) puis la décision « angenommen »
    let w = karteVon(r, "warten");
    expect(await nachher(() => knopfIn(r, w[0], "ja").props.onClick())).toEqual([["tagesbericht_netz_vorschlag_entscheiden", { p_id: VORSCHLAEGE[0].id, p_stand: "angenommen" }]]);
    expect(gesten.starten).toHaveBeenCalledTimes(1);
    expect(gesten.starten.mock.calls[0][0].modell.id).toBe("urlaubsantrag");
    w = karteVon(r, "warten");   // r2 (B2) : une carte traitée disparaît tout de suite — la suivante est en tête
    expect(await nachher(() => knopfIn(r, w[0], "nein").props.onClick())).toEqual([["tagesbericht_netz_vorschlag_entscheiden", { p_id: VORSCHLAEGE[1].id, p_stand: "verworfen" }]]);
    w = karteVon(r, "warten");
    expect(await nachher(() => knopfIn(r, w[0], "ja").props.onClick())).toEqual([["netz_leitung_entscheiden", { p_ref: "pt_aaaaaaaaaaaa", p_wahl: "ja" }]]);
    w = karteVon(r, "warten");
    expect(await nachher(() => knopfIn(r, w[0], "nein").props.onClick())).toEqual([["netz_leitung_entscheiden", { p_ref: "pt_bbbbbbbbbbbb", p_wahl: "nein" }]]);
    expect(onNeuLaden).toHaveBeenCalled();
  });

  it("④ Probleme : Weitergabe (geste existant), Details (Expertenansicht), « Nicht mehr verfolgen » confirmé", async () => {
    const c = client({ ...LESEN, netz_leitung_entscheiden: { ok: true } }); _bancNetzClientSetzen(c);
    const gesten = { leitungWeitergeben: vi.fn(async () => ({ ok: true })) };
    const onExperten = vi.fn();
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, gesten, onExperten, ich: P.ich, jetzt: JETZT,
      start: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } });
    let r = zeichnen(el);
    const p = karteVon(r, "problem");
    expect(p.map((k) => k.props["data-art"])).toEqual(["details", "weitergeben", "nicht_mehr_verfolgen"]);
    knopfIn(r, p[1], "problem-weitergeben").props.onClick(); await ruhe();
    expect(gesten.leitungWeitergeben).toHaveBeenCalledWith({ ketteId: "funktion_folge:krankmeldung:k2", nr: 2, ich: P.ich });
    r = zeichnen(el);
    knopfIn(r, karteVon(r, "problem")[0], "problem-details").props.onClick();
    expect(onExperten).toHaveBeenCalledWith({ kette: "funktion_folge:urlaubsantrag:k1" });
    c.rufe.length = 0;
    knopfIn(r, karteVon(r, "problem")[2], "problem-nicht_mehr_verfolgen").props.onClick(); r = zeichnen(el);
    expect(c.rufe).toEqual([]);                                   // d'abord la question
    expect(r.allesText()).toContain("Nicht mehr verfolgen?");
    r.finde((k) => k.tag === "button" && k.props.className === "btn-prim")[0].props.onClick(""); await ruhe();
    expect(c.rufe.filter(([n]) => n === "netz_leitung_entscheiden")).toEqual([["netz_leitung_entscheiden", { p_ref: "pt_dddddddddddd", p_wahl: "nicht_mehr_verfolgen" }]]);
  });

  it("④ ⏸ pausieren : confirmation, puis netz_steuerung_zurueck(version de test, motif fixe) ; ▶ fortsetzen : la Steuerung ; 🔍 : l'Einstufung", async () => {
    const c = client({ ...LESEN, netz_steuerung_zurueck: { version: 8, zurueck_auf: 6 } }); _bancNetzClientSetzen(c);
    const onExperten = vi.fn();
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, onExperten, jetzt: JETZT,
      start: { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } });
    let r = zeichnen(el);
    expect(finde(r, "data-cockpit-steuer", "weiter")).toEqual([]);   // en marche : seulement « pausieren »
    finde(r, "data-cockpit-steuer", "pause")[0].props.onClick(); r = zeichnen(el);
    expect(c.rufe).toEqual([]);
    expect(r.allesText()).toContain("Automatik pausieren?");
    r.finde((k) => k.tag === "button" && k.props.className === "btn-prim")[0].props.onClick(""); await ruhe(); r = zeichnen(el);
    expect(c.rufe[0]).toEqual(["netz_steuerung_zurueck", { p_version: 6, p_grund: "Im Cockpit pausiert" }]);
    expect(r.allesText()).toContain("Pausiert. Das Netz macht nichts mehr von allein.");
    // pausé (testmodus, décision appliquée avant) : la bannière grise, « fortsetzen » mène à la Steuerung — aucun RPC
    zuruecksetzen(); c.rufe.length = 0;
    const el2 = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, onExperten, jetzt: JETZT,
      start: { vorschlaege: [], leitung: { ...LEITUNG, testmodus: true }, echt: { echt: false, automatisch: false }, versionen: { ...VERSIONEN, version: 8 } } });
    r = zeichnen(el2);
    expect(r.allesText()).toContain("Pausiert");
    expect(finde(r, "data-cockpit-steuer", "pause")).toEqual([]);
    finde(r, "data-cockpit-steuer", "weiter")[0].props.onClick(); r = zeichnen(el2);
    expect(r.allesText()).toContain("Probelauf");
    r.finde((k) => k.tag === "button" && k.props.className === "btn-prim")[0].props.onClick("");
    expect(onExperten).toHaveBeenLastCalledWith({ steuerung: true });
    finde(r, "data-cockpit-steuer", "pruefen")[0].props.onClick();
    expect(onExperten).toHaveBeenLastCalledWith({ steuerung: true, einstufung: true });
    finde(r, "data-cockpit-steuer", "experten")[0].props.onClick();
    expect(onExperten).toHaveBeenLastCalledWith({ umschalten: true });
    expect(c.rufe).toEqual([]);
    // ⏸ refusé parce que le retour remonterait : le dire, ouvrir la Steuerung, rien d'inventé
    zuruecksetzen();
    const c3 = client({ ...LESEN }); c3.rpc = async (n, a) => { c3.rufe.push([n, a]); return n === "netz_steuerung_zurueck" ? { data: null, error: { code: "55000", message: "Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation" } } : { data: {}, error: null }; };
    _bancNetzClientSetzen(c3);
    r = zeichnen(el); finde(r, "data-cockpit-steuer", "pause")[0].props.onClick(); r = zeichnen(el);
    r.finde((k) => k.tag === "button" && k.props.className === "btn-prim")[0].props.onClick(""); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Pausieren ging nicht in einem Klick");
    expect(onExperten).toHaveBeenLastCalledWith(expect.objectContaining({ steuerung: true }));   // r3 : + hinweis (le message redit au-dessus de la Steuerung)
    expect(onExperten.mock.calls.at(-1)[0].hinweis).toContain("Pausieren ging nicht in einem Klick");
  });

  it("⑤ une lecture groupée, aucune requête par carte ; sans les clés des blocs : aucune lecture", async () => {
    const c = client(LESEN); _bancNetzClientSetzen(c);
    const viele = Array.from({ length: 12 }, (_, i) => ({ ...VORSCHLAEGE[0], id: `${String(i).padStart(8, "0")}-1111-4111-8111-111111111111` }));
    c.rpc = async (n, a) => { c.rufe.push([n, a]); return { data: n === "tagesbericht_netz_vorschlaege_lesen" ? viele : LESEN[n], error: null }; };
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, jetzt: JETZT })); await ruhe();
    const r = zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, jetzt: JETZT }));
    expect(karteVon(r, "warten").length).toBe(15);
    expect(c.rufe.length).toBe(4);
    zuruecksetzen(); c.rufe.length = 0;
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: {}, jetzt: JETZT })); await ruhe();
    expect(c.rufe).toEqual([]);
  });

  it("⑤ coût : l'écran d'hier (toutes clés) fait 4 RPC du réseau au montage ; le Cockpit replié 4 (+ 1 avec l'Einstufung, r3)", async () => {
    const c = client({ ...LESEN, tagesbericht_netz_stand: {}, netz_leitstand: GF }); _bancNetzClientSetzen(c);
    const repo = { lesen: vi.fn(async () => M) }; const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: LAUFEND })) };
    schalterLeserSetzen(() => KARTE_NETZ);
    zeichnen(createElement(AblaufVerwaltung, { ...P, repo, stamm, gesten })); await ruhe(); await ruhe();
    const heute = c.rufe.map((x) => x[0]).sort();
    expect(heute).toEqual(["netz_echt_status", "netz_leitstand", "tagesbericht_netz_stand", "tagesbericht_netz_vorschlaege_lesen"]);
    const tab = [repo.lesen, stamm.stammLesen, gesten.liste].map((f) => f.mock.calls.length);
    abbauen(); c.rufe.length = 0;
    globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => null, setItem() {} } };
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }));
    const repo2 = { lesen: vi.fn(async () => M) }; const stamm2 = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten2 = { liste: vi.fn(async () => ({ ketten: LAUFEND })) };
    zeichnen(createElement(AblaufVerwaltung, { ...P, repo: repo2, stamm: stamm2, gesten: gesten2 })); await ruhe(); await ruhe();
    expect(c.rufe.map((x) => x[0]).sort()).toEqual(["netz_echt_status", "netz_leitung_lesen", "netz_schutz_einstufung", "netz_steuerung_versionen", "tagesbericht_netz_vorschlaege_lesen"]);   // r3 : + l'Einstufung (netz:schutz_liste_1202 AN), dans le même Promise.all
    expect([repo2.lesen, stamm2.stammLesen, gesten2.liste].map((f) => f.mock.calls.length)).toEqual(tab);
  });

  it("④ dans l'onglet : « Expertenansicht » déplie l'écran d'hier ; « Alles prüfen » ouvre la Steuerung et l'Einstufung", async () => {
    const c = client({ ...LESEN, tagesbericht_netz_stand: {}, netz_zwilling_verlauf: null, netz_schutz_einstufung: null }); _bancNetzClientSetzen(c);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }));
    const el = createElement(AblaufVerwaltung, { ...P, start: { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE,
      cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }, jetzt: JETZT });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.anker("tagesbericht.netz.cockpit")).toHaveLength(1);
    expect(r.anker("tagesbericht.netz.cockpit.experten")).toHaveLength(0);
    expect(r.allesText()).not.toContain("Ablaufvorlagen");
    finde(r, "data-cockpit-steuer", "experten")[0].props.onClick(); r = zeichnen(el);
    expect(r.anker("tagesbericht.netz.cockpit.experten")).toHaveLength(1);
    expect(r.allesText()).toContain("Ablaufvorlagen");
    expect(r.allesText()).toContain("Laufende Abläufe");
    expect(r.anker("tagesbericht.netz")).toHaveLength(1);
    finde(r, "data-cockpit-steuer", "experten")[0].props.onClick(); r = zeichnen(el);
    expect(r.anker("tagesbericht.netz.cockpit.experten")).toHaveLength(0);
    finde(r, "data-cockpit-steuer", "pruefen")[0].props.onClick(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const steuerKnopf = r.finde((k) => k.tag === "button" && r.text(k) === "Steuerung des Netzes")[0];
    expect(steuerKnopf.props["aria-expanded"]).toBe(true);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(1);
    expect(c.rufe.map((x) => x[0])).toContain("netz_steuerung_versionen");
  });

  it("⑥ état vide : « Alles erledigt 🎉 »", () => {
    const s = cockpitSicht({ laufend: [], vorschlaege: [], leitung: { testmodus: false, offen: [], schritte: [], entschieden: [] }, echt: ECHT, heute: "2026-12-02" });
    expect(s.warten).toEqual([]); expect(s.probleme).toEqual([]); expect(s.zahlen).toEqual({ erledigt: 0, warten: 0, probleme: 0 });
    const r = zeichnen(createElement(NetzCockpit, { an: AN, jetzt: JETZT, start: { vorschlaege: [], leitung: { testmodus: false, offen: [], schritte: [], entschieden: [] }, echt: ECHT, versionen: VERSIONEN } }));
    expect(r.allesText()).toContain("Alles erledigt 🎉");
    expect(r.allesText()).toContain(COCKPIT_TEXT.laufen_leer);
    expect(r.allesText()).toContain(COCKPIT_TEXT.probleme_leer);
  });

  it("⑦ « Was ist das hier? » : ouvert la première fois, replié ensuite, se souvient ; sans stockage : rendu quand même ; « Wie funktioniert das? »", async () => {
    const el = createElement(NetzCockpit, { an: {}, jetzt: JETZT, start: {} });
    let r = zeichnen(el);
    const wasText = (x) => x.finde((k) => k.props["data-cockpit-was-text"] !== undefined).length;
    expect(wasText(r)).toBe(1);
    expect(speicher.get(WAS_SPEICHER)).toBe("zu");
    zuruecksetzen(); r = zeichnen(el);
    expect(wasText(r)).toBe(0);                                     // la fois suivante : replié
    finde(r, "data-cockpit-geste", "was")[0].props.onClick(); r = zeichnen(el);
    expect(wasText(r)).toBe(1); expect(speicher.get(WAS_SPEICHER)).toBe("offen");
    zuruecksetzen(); r = zeichnen(el); expect(wasText(r)).toBe(1);   // mémorisé
    finde(r, "data-cockpit-geste", "was")[0].props.onClick(); r = zeichnen(el);
    expect(wasText(r)).toBe(0); expect(speicher.get(WAS_SPEICHER)).toBe("zu");
    // stockage qui lève
    zuruecksetzen();
    globalThis.window = { addEventListener() {}, removeEventListener() {}, get localStorage() { throw new Error("SecurityError"); } };
    r = zeichnen(el);
    expect(wasText(r)).toBe(1);
    finde(r, "data-cockpit-geste", "was")[0].props.onClick(); r = zeichnen(el);
    expect(wasText(r)).toBe(0);
    // la feuille d'aide : cinq points, chacun avec son icône
    finde(r, "data-cockpit-geste", "wie")[0].props.onClick(); r = zeichnen(el);
    const t = r.allesText();
    expect(r.finde((k) => k.props.role === "dialog")).toHaveLength(1);
    for (const p of WIE_PUNKTE) { expect(t).toContain(p.titel); expect(t).toContain(p.text); expect(t).toContain(p.ic); }
    r.finde((k) => k.tag === "button" && k.props.className === "btn-prim")[0].props.onClick(""); r = zeichnen(el);
    expect(r.finde((k) => k.props.role === "dialog")).toHaveLength(0);
  });

  it("⑧ la clé : ETAT-CIBLE.md (client seul), aucune ligne JSON ; la fiche existe", () => {
    const d = path.join(process.cwd(), "docs", "schalter");
    expect(fs.readFileSync(path.join(d, "ETAT-CIBLE.md"), "utf8")).toContain("`netz:cockpit_1202`");
    expect(JSON.parse(fs.readFileSync(path.join(d, "ETAT-CIBLE.json"), "utf8")).eintraege.filter((x) => x.cle === NETZ_COCKPIT_SCHALTER)).toEqual([]);
    expect(fs.existsSync(path.join(d, "netz-cockpit-1202.md"))).toBe(true);
  });

  it("⑨ aucun nom de personne dans le code du Cockpit (textes génériques, fonctions seulement)", () => {
    for (const f of ["src/modules/tagesbericht/netzCockpit.js", "src/modules/tagesbericht/components/NetzCockpit.jsx"]) {
      const src = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(src).not.toMatch(/\b(Herr|Frau|Hr\.|Fr\.)\s+[A-ZÄÖÜ]/);
      expect(src).not.toMatch(/drole\s*===\s*"/);   // aucun rôle ni personne codé en dur
    }
  });
});
