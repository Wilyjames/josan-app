// ============================================================
//  ZWILLING · « Was wäre, wenn? » dans le Cockpit (M9, 03.12, lot W ; clé client zwilling:was_waere_1203, AUS).
//  Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES, aucun nom de personne.
//   ① Jemand fällt aus : étapes en cours dans la période, fins repoussées (jours ouvrés RP), Vertretung comptée / non lue
//   ② Ein Ereignis passiert : la cascade datée (Noël RP), la charge, jamais un fait de paie, ni calendrier, ni fin
//   ③ Mehr Arbeit : charge par fonction et goulot ; « nicht gelesen » quand les dossiers manquent
//   ④ plafonds (60 jours, 50 de plus, 500 étapes)
//   ⑤ rendu : AUS = rien (et sans le droit de la Steuerung) ; AN : calcul au CLIC seulement ; 0 appel, 0 écriture
//   ⑥ schalter
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { WAS_WAERE_SCHALTER, wasWaereAn } from "../schalter.js";
import * as WW from "../wasWaere.js";
import { ausfallSzenario, ereignisSzenario, ereignisListe, mehrSzenario, vertretungZahl } from "../wasWaere.js";
import { LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const F = [{ id: "verwaltung", name: "Verwaltung" }, { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "qm", name: "QM" }];
const M = [
  { id: "auftrag", name: "Neuer Auftrag", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Planen", frist_werktage: 3 }, { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2 }] },
  { id: "unfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen", frist_werktage: 1 },
    { nr: 2, funktion_id: "verwaltung", titel: "Melden", frist_werktage: 2 }] },
  { id: "nachsorge", name: "Nachsorge", schritte: [{ nr: 1, funktion_id: "qm", titel: "Bewerten", frist_werktage: 1 }] },
  { id: "alt", name: "Alt", archiviert: true, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "x", frist_werktage: 1 }] },
];
const D = [
  { id: "T1", von: "glocke:arbeitsunfall", nach: "unfall", wirkung: "startet" },
  { id: "T2", von: "ende:unfall", nach: "nachsorge", wirkung: "startet" },
  { id: "T3", von: "glocke:lohn_x", nach: "nachsorge", wirkung: "startet", schutz: ["paie"] },
  { id: "T4", von: "kalender:monatlich", nach: "nachsorge", wirkung: "startet" },
  { id: "T5", von: "glocke:x", nach: "alt", wirkung: "startet" },
];
const kette = (id, lage, extra = {}) => ({ kette: { id, kontext: { folge: { modell: { id: "auftrag", name: "Neuer Auftrag" } } }, ...extra }, lage });
const LAUFEND = [
  kette("k1", [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2, stand: "erledigt" },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Planen", frist_werktage: 3, stand: "offen", aufgabe: { deadline: "2026-12-07" } },
    { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2, stand: "wartet" }]),
  kette("k2", [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2, stand: "offen" }], { abgebrochen: true }),
];
const HEUTE = "2026-12-03";
const VERTRETUNG = [{ funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false, profil_id: "p1" },
  { funktion_id: "verwaltung", art: "haupt", gueltig_ab: "2026-01-01" }, { funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", archiviert: true }];

describe("① Jemand fällt aus", () => {
  it("sans Vertretung : l'étape qui tombe dans la période attend la fin ; fins repoussées en jours ouvrés", () => {
    const r = ausfallSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: [], funktionId: "verwaltung", abTag: 0, tage: 10, heute: HEUTE });
    expect(r).toMatchObject({ gueltig: true, von: "2026-12-03", bis: "2026-12-12", schritte: 1, ablaeufe: 1, gedeckt: false, ende: "2026-12-16", modelleMit: 2, nichtGelesen: [] });
    expect(r.satz).toBe("Wenn Verwaltung vom 03.12. bis 12.12. fehlt, bleibt 1 Schritt in 1 Ablauf liegen; spätestes Ende: 16.12.");
    expect(r.zeilen.map((z) => z.text)).toEqual(["Neuer Auftrag: Rechnung — Ende 09.12. → 16.12.", "Vertretung für Verwaltung: keine eingetragen",
      "2 Abläufe haben einen Schritt bei Verwaltung (auch künftige Starts warten dann)."]);
  });
  it("avec une Vertretung active (comptée, jamais nommée) : rien ne se décale", () => {
    expect(vertretungZahl(VERTRETUNG, "verwaltung", "2026-12-03", "2026-12-12")).toBe(1);
    const r = ausfallSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: VERTRETUNG, funktionId: "verwaltung", tage: 10, heute: HEUTE });
    expect(r.satz).toBe("Wenn Verwaltung vom 03.12. bis 12.12. fehlt, übernimmt die Vertretung 1 Schritt in 1 Ablauf; nichts verschiebt sich.");
    expect(JSON.stringify(r)).not.toMatch(/p1|profil/);
  });
  it("hors période : rien ne reste ; affectations non lues : « nicht gelesen » ; dossiers non lus : dit", () => {
    expect(ausfallSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: [], funktionId: "verwaltung", abTag: 20, tage: 5, heute: HEUTE }).satz)
      .toBe("Wenn Verwaltung vom 23.12. bis 27.12. fehlt, bleibt in den laufenden Abläufen nichts liegen.");
    const n = ausfallSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: null, funktionId: "verwaltung", tage: 10, heute: HEUTE });
    expect(n.nichtGelesen).toEqual(["Vertretungen"]);
    expect(n.zeilen.some((z) => z.text === "Vertretung: nicht gelesen")).toBe(true);
    const l = ausfallSzenario({ modelle: M, funktionen: F, laufend: null, zuordnungen: [], funktionId: "verwaltung", tage: 10, heute: HEUTE });
    expect(l.nichtGelesen).toEqual(["laufende Abläufe"]);
    expect(l.satz).toBe("Wenn Verwaltung 10 Tage fehlt: die laufenden Abläufe sind nicht gelesen.");
    expect(ausfallSzenario({ modelle: null, funktionen: F, laufend: [], zuordnungen: [], funktionId: "verwaltung", tage: 1, heute: HEUTE }).nichtGelesen).toEqual(["Abläufe"]);
  });
});

describe("② Ein Ereignis passiert", () => {
  it("la liste : un fait réel vers un Ablauf actif ; jamais la paie, un calendrier, une fin, un Ablauf archivé", () => {
    expect(ereignisListe(M, D)).toEqual([{ id: "T1", text: "Arbeitsunfall" }]);
    expect(ereignisListe(null, D)).toBeNull();
  });
  it("la cascade datée en jours ouvrés RP (Noël), la suite du câblage, la charge, la fin", () => {
    const r = ereignisSzenario({ modelle: M, funktionen: F, draehte: D, ereignisId: "T1", abTag: 0, heute: "2026-12-22" });
    expect(r).toMatchObject({ gueltig: true, am: "2026-12-22", ende: "2026-12-29", schritte: 3, ablaeufe: 2, last: { einsatzleitung: 1, verwaltung: 1, qm: 1 } });
    expect(r.satz).toBe("Wenn am 22.12. «Arbeitsunfall» passiert, laufen 2 Abläufe mit 3 Schritten; fertig am 29.12. Am meisten Arbeit: Einsatzleitung (1 Schritt).");
    expect(r.zeilen.map((z) => z.text)).toEqual(["22.12. Einsatzleitung: Aufnehmen (Arbeitsunfall)", "23.12. Verwaltung: Melden (Arbeitsunfall)", "28.12. QM: Bewerten (Nachsorge)"]);
  });
  it("un fait de paie ou inconnu n'est pas simulé ; modèles non lus : dit", () => {
    expect(ereignisSzenario({ modelle: M, funktionen: F, draehte: D, ereignisId: "T3", heute: HEUTE })).toEqual({ gueltig: false, grund: "eingabe" });
    expect(ereignisSzenario({ modelle: null, funktionen: F, draehte: D, ereignisId: "T1", heute: HEUTE }).nichtGelesen).toEqual(["Abläufe"]);
  });
  it("le câblage réel (DRAHT_VORSCHLAEGE) : des faits proposés, aucun de paie", () => {
    const echt = ereignisListe([...M, { id: "arbeitsunfall", name: "Arbeitsunfall eines Mitarbeiters", schritte: M[1].schritte }]);
    expect(echt.map((e) => e.text)).toContain("Arbeitsunfall eines Mitarbeiters");
  });
});

describe("③ Mehr Arbeit", () => {
  it("charge par fonction (aujourd'hui + en plus) et goulot", () => {
    const r = mehrSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, ablaufId: "auftrag", anzahl: 5 });
    expect(r).toMatchObject({ gueltig: true, engpass: "verwaltung", summe: 15, nichtGelesen: [] });
    expect(r.satz).toBe("Mit 5 weiteren «Neuer Auftrag» kommen 15 Schritte dazu; am stärksten belastet: Verwaltung (11 offene Schritte, heute 1).");
    expect(r.zeilen.map((z) => z.text)).toEqual(["Verwaltung: +10 → 11 (heute 1)", "Einsatzleitung: +5 → 6 (heute 1)"]);
  });
  it("dossiers non lus : « nicht gelesen », la charge neuve reste dite", () => {
    const r = mehrSzenario({ modelle: M, funktionen: F, laufend: null, ablaufId: "auftrag", anzahl: 2 });
    expect(r.nichtGelesen).toEqual(["laufende Abläufe"]);
    expect(r.satz).toBe("Mit 2 weiteren «Neuer Auftrag» kommen 6 Schritte dazu; am stärksten belastet: Verwaltung (4 neu, heute nicht gelesen).");
  });
});

describe("④ plafonds", () => {
  it("60 jours, 50 de plus ; un Ablauf archivé ou inconnu refusé", () => {
    expect(WW.WAS_WAERE_MAX_TAGE).toBe(60);
    expect(ausfallSzenario({ modelle: M, funktionen: F, laufend: [], funktionId: "verwaltung", abTag: 61, tage: 1, heute: HEUTE }).gueltig).toBe(false);
    expect(ausfallSzenario({ modelle: M, funktionen: F, laufend: [], funktionId: "verwaltung", abTag: 0, tage: 61, heute: HEUTE }).gueltig).toBe(false);
    expect(ereignisSzenario({ modelle: M, funktionen: F, draehte: D, ereignisId: "T1", abTag: 61, heute: HEUTE }).gueltig).toBe(false);
    expect(mehrSzenario({ modelle: M, funktionen: F, laufend: [], ablaufId: "auftrag", anzahl: 51 }).gueltig).toBe(false);
    expect(mehrSzenario({ modelle: M, funktionen: F, laufend: [], ablaufId: "alt", anzahl: 1 }).gueltig).toBe(false);
  });
  it("500 étapes au plus sont lues dans les dossiers", () => {
    const viele = Array.from({ length: 300 }, (_, i) => kette(`v${i}`, [{ nr: 1, funktion_id: "qm", titel: "a", frist_werktage: 1, stand: "offen" },
      { nr: 2, funktion_id: "qm", titel: "b", frist_werktage: 1, stand: "wartet" }]));
    expect(WW.offeneJeFunktion(viele).qm).toBe(500);
  });
});

const LESEN = { tagesbericht_netz_vorschlaege_lesen: [], netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
function client() {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); return { data: LESEN[name] === undefined ? {} : LESEN[name], error: null }; } };
}
const AN = { netz: true, leitung: true, steuerung: true, echt: true };
const START = { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };
const karte = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "was-waere");
const knopf = (r, attr, wert) => r.finde((k) => k.tag === "button" && k.props[attr] === wert)[0];
let schreibt;
beforeEach(() => {
  zuruecksetzen(); schreibt = vi.fn();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem: schreibt } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("⑤ rendu", () => {
  const props = (an) => ({ modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: [], an, jetzt: JETZT, start: START });
  it("AUS (an.wasWaere absent) ou sans le droit de la Steuerung : pas de carte ; AUS = le rendu sans la prop, à l'identique", () => {
    expect(karte(zeichnen(createElement(NetzCockpit, props(AN)))).length).toBe(0);
    zuruecksetzen();
    expect(karte(zeichnen(createElement(NetzCockpit, props({ ...AN, steuerung: false, wasWaere: true })))).length).toBe(0);
    zuruecksetzen();
    const ohne = zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, jetzt: JETZT, start: START })).allesText();
    zuruecksetzen();
    expect(zeichnen(createElement(NetzCockpit, props(AN))).allesText()).toBe(ohne);
  });
  it("AN : la carte, trois scénarios ; rien n'est calculé avant le clic ; le clic rend la phrase ; 0 appel, 0 écriture", async () => {
    const c = client(); _bancNetzClientSetzen(c);
    const gesten = { starten: vi.fn(), weitergeben: vi.fn(), liste: vi.fn() };
    const mitUnfall = [...M, { id: "arbeitsunfall", name: "Arbeitsunfall eines Mitarbeiters", schritte: M[1].schritte }];   // un Ablauf du câblage réel
    const el = createElement(NetzCockpit, { ...props({ ...AN, wasWaere: true }), modelle: mitUnfall, gesten });
    zeichnen(el); await ruhe(); let r = zeichnen(el);
    const vorher = { rufe: c.rufe.length, schreibt: schreibt.mock.calls.length };
    expect(karte(r).length).toBe(1);
    expect(r.finde((k) => k.tag === "button" && k.props["data-wasw-szenario"]).map((k) => k.props["data-wasw-szenario"])).toEqual(["ausfall", "ereignis", "mehr"]);
    expect(r.finde((k) => k.props && k.props["data-wasw-satz"] !== undefined).length).toBe(0);
    knopf(r, "data-wasw-szenario", "ausfall").props.onClick(); r = zeichnen(el);
    expect(r.finde((k) => k.props && k.props["data-wasw-satz"] !== undefined).length).toBe(0);
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain("Wenn Verwaltung vom 02.12. bis 11.12. fehlt");   // JETZT = 02.12
    for (const a of ["ereignis", "mehr"]) {
      knopf(r, "data-wasw-szenario", a).props.onClick(); r = zeichnen(el);
      knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(el);
      expect(r.finde((k) => k.props && k.props["data-wasw-ergebnis"] === a).length, a).toBe(1);
    }
    await ruhe();
    expect(c.rufe.length).toBe(vorher.rufe);
    expect(schreibt.mock.calls.length).toBe(vorher.schreibt);
    for (const f of Object.values(gesten)) expect(f).not.toHaveBeenCalled();
  });
  it("dossiers illisibles : le résultat dit « nicht gelesen »", async () => {
    const el = createElement(NetzCockpit, { ...props({ ...AN, wasWaere: true }), laufendFehler: true });
    let r = zeichnen(el);
    knopf(r, "data-wasw-szenario", "mehr").props.onClick(); r = zeichnen(el);
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(el);
    expect(r.finde((k) => k.props && k.props["data-wasw-nicht-gelesen"] !== undefined).length).toBe(1);
    expect(r.allesText()).toContain("nicht gelesen: laufende Abläufe");
  });
});

describe("⑤b sans fait câblé", () => {
  it("aucun Ablauf du câblage : la carte le dit, le bouton est gris ; rien n'est calculé", () => {
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], zuordnungen: [], an: { ...AN, wasWaere: true }, jetzt: JETZT, start: START });
    let r = zeichnen(el);
    knopf(r, "data-wasw-szenario", "ereignis").props.onClick(); r = zeichnen(el);
    expect(r.finde((k) => k.props && k.props["data-wasw-leer"] !== undefined).length).toBe(1);
    expect(knopf(r, "data-wasw-geste", "rechnen").props.disabled).toBe(true);
  });
});

describe("⑥ schalter", () => {
  it("wasWaereAn : « an » ET tagesbericht:netz ; sinon false", () => {
    expect(WAS_WAERE_SCHALTER).toBe("zwilling:was_waere_1203");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [WAS_WAERE_SCHALTER]: "an" }));
    expect(wasWaereAn()).toBe(true);
    for (const k of [null, { ...KARTE_NETZ }, { ...KARTE_NETZ, [WAS_WAERE_SCHALTER]: "aus" }, { ...KARTE_NETZ, "tagesbericht:netz": "aus", [WAS_WAERE_SCHALTER]: "an" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(wasWaereAn(), JSON.stringify(k)).toBe(false);
    }
  });
});
