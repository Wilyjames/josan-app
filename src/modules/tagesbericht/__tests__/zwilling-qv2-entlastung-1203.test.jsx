// ============================================================
//  ZWILLING · QV-2 « Mein Teil des Netzes » + « Entlastung Einsatzleitung » (M10, 03.12 ; clé client zwilling:qv2_entlastung_1203).
//  Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES (ids d'Abläufe du catalogue du jumeau, aucun nom de personne).
//   ① entlastungSzenario : candidats EL → Sicherung / Fuhrpark (voisine d'abord), paie / garde-fous jamais, « nicht eingestuft »,
//      sans cible ; charge avant / après ; preuve mesurée ; « nicht gelesen » / « nicht gemessen » ; le brouillon (contrat R)
//   ② instantané du 28.11 (48 Abläufe) : 38 étapes EL, 17 candidates, 6 protégées, 15 sans cible ; 0 paie proposée
//   ③ qvSicht : phrase, nombres, problèmes, propositions ; illisible → null
//   ④ rendu QV-2 (Meine Ablauf-Schritte) : AUS = 0 appel neuf ; AN : UNE lecture netz_leitstand (+ Stamm), 0 bouton d'action ;
//      EL et Abteilung voient leur part ; Büro (42501) rien ; 55000 / réseau « nicht gelesen » ; Leitung : jamais monté
//   ⑤ rendu Entlastung (Cockpit, Leitung) : replié, 0 calcul ; « Durchspielen » : UNE lecture netz_messung si le Cockpit ne l'a pas,
//      sinon 0 ; « Simulieren und entscheiden » → le brouillon tendu au lot R ; lot R éteint → « nicht verfügbar » ; 0 écriture
//   ⑥ clé et gardes
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import G from "../../../lib/zwilling/katalogModelle.gen.json";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import NetzCockpit from "../components/NetzCockpit.jsx";
import EntlastungKarte from "../components/EntlastungKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { _bancClientSetzen } from "../repository.js";
import { entlastungSzenario, messungIndex, ENTLASTUNG_TEXT } from "../entlastung.js";
import { qvSicht, QV_TEXT } from "../qvLesen.js";
import { QV2_SCHALTER, qv2An, qvLesenDarf, entlastungDarf, qvLesenHier, entlastungHier } from "../zwillingQv2.js";
import { entwurfAbonnieren, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { LEITUNG, VERSIONEN, ECHT, VORSCHLAEGE, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "sicherung", name: "Sicherung" }, { id: "fuhrpark_uebergabe", name: "Fuhrpark" },
  { id: "verwaltung", name: "Verwaltung" }, { id: "personal_lohn", name: "Lohnbüro" }, { id: "tank_ln", name: "Tank" }, { id: "qm", name: "QM" }];
const s = (nr, funktion_id, titel = `Schritt ${nr}`, frist_werktage = 1) => ({ nr, funktion_id, titel, frist_werktage });
const M = [
  { id: "fahrgemeinschaft_ausfall", name: "Fahrgemeinschaft fällt aus", schritte: [s(1, "einsatzleitung", "Ersatz klären"), s(2, "fuhrpark_uebergabe"), s(3, "tank_ln")] },
  { id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [s(1, "einsatzleitung", "Aufnehmen"), s(2, "sicherung"), s(3, "verwaltung"), s(4, "qm"), s(5, "personal_lohn")] },
  { id: "monatsabschluss_lohn", name: "Monatsabschluss", schritte: [s(1, "einsatzleitung"), s(2, "fuhrpark_uebergabe")] },   // paie : jamais (même avec une cible voisine)
  { id: "mitarbeitergespraech", name: "Gespräch", schritte: [s(1, "verwaltung"), s(2, "einsatzleitung"), s(3, "verwaltung")] },   // sans cible
  { id: "neu_ohne_katalog", name: "Neu", schritte: [s(1, "einsatzleitung"), s(2, "sicherung")] },   // pas classé : jamais
  { id: "tank_kontrolle", name: "Tankkontrolle", schritte: [s(1, "tank_ln"), s(2, "fuhrpark_uebergabe"), s(3, "tank_ln"), s(4, "einsatzleitung"), s(5, "verwaltung")] },   // fonction ≠ catalogue (#5) ; #4 : cible pas voisine
  { id: "alt", name: "Alt", archiviert: true, schritte: [s(1, "einsatzleitung"), s(2, "sicherung")] },
];
const kette = (id, lage) => ({ kette: { id, kontext: {} }, lage });
const LAUFEND = [
  kette("funktion_folge:fahrgemeinschaft_ausfall:k1", [{ ...s(1, "einsatzleitung"), stand: "offen" }, { ...s(2, "fuhrpark_uebergabe"), stand: "spaeter" }, { ...s(3, "tank_ln"), stand: "spaeter" }]),
  kette("funktion_folge:arbeitsunfall:k2", [{ ...s(1, "einsatzleitung"), stand: "erledigt" }, { ...s(2, "sicherung"), stand: "offen" }]),
];
const MESS = { tage: 30, gesamt: { n: 10 }, schritte: [{ ablauf_id: "fahrgemeinschaft_ausfall", nr: 1, funktion_id: "einsatzleitung", n: 7, median_wt: 2 }],
  funktionen: [{ funktion_id: "fuhrpark_uebergabe", n: 20, median_wt: 1 }, { funktion_id: "einsatzleitung", n: 50, median_wt: 3 }], engpaesse: [] };

describe("① entlastungSzenario", () => {
  it("candidats, exclusions, charge, preuve, brouillon", () => {
    const r = entlastungSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, messung: MESS });
    expect(r).toMatchObject({ schritte: 6, geschuetzt: 1, ohneZiel: 1, uneingestuft: 1, lastGelesen: true, messungGelesen: true });
    expect(r.kandidaten.map((k) => [k.key, k.nach, k.nachbar])).toEqual([
      ["fahrgemeinschaft_ausfall#1", "fuhrpark_uebergabe", true], ["arbeitsunfall#1", "sicherung", true], ["tank_kontrolle#4", "fuhrpark_uebergabe", false]]);
    const k = r.kandidaten[0];
    expect(k.last).toEqual({ quelle: [1, 0], ziel: [1, 2], hier: 1 });
    expect(k.wirkungText).toBe("Einsatzleitung: 1 → 0 offen · Fuhrpark: 1 → 2 offen · eine Weitergabe weniger");
    expect(k.belegText).toBe("7 Mal in 30 Tagen, meist 2 Werktage (Fuhrpark: meist 1 Werktag)");
    expect(k.entwurf).toEqual({ art: "traeger", ablaufId: "fahrgemeinschaft_ausfall", nr: 1, signal: null, wert: "fuhrpark_uebergabe", quelle: "entlastung",
      beleg: { n: 7, median_wt: 2, ziel_median_wt: 1, tage: 30, nachbar: true }, alt: "einsatzleitung" });
    expect(Object.isFrozen(k.entwurf)).toBe(true);
    expect(r.kandidaten[1].belegText).toBe(ENTLASTUNG_TEXT.nicht_gemessen);
    expect(r.satz).toBe("Von 6 Schritten der Einsatzleitung könnten 3 an Sicherung oder Fuhrpark gehen. 1 ist geschützt und bleibt. 1 ohne passende Stelle im Ablauf. 1 noch nicht eingestuft.");
    expect(r.kandidaten.some((x) => x.ablaufId === "monatsabschluss_lohn")).toBe(false);
  });
  it("forme alignée sur le lot L (grund) ; protection LARGE : un titre ou un nom d'Ablauf qui dit Lohn / Geld / Wochenplan / Plansperre reste à l'humain", () => {
    const r = entlastungSzenario({ modelle: M, funktionen: F, laufend: LAUFEND, messung: MESS });
    expect(r.kandidaten.map((k) => k.grund)).toEqual(["nachbar", "nachbar", "ablauf"]);
    for (const [titel, name] of [["Lohn klären", "Fahrgemeinschaft fällt aus"], ["Ersatz klären", "Wochenplan ändern"], ["Geld auslegen", "X"], ["Ersatz", "Plansperre"]]) {
      const m2 = [{ ...M[0], name, schritte: [s(1, "einsatzleitung", titel), s(2, "fuhrpark_uebergabe")] }];
      const r2 = entlastungSzenario({ modelle: m2, funktionen: F, laufend: null, messung: null });
      expect([r2.kandidaten.length, r2.geschuetzt], `${titel} / ${name}`).toEqual([0, 1]);
    }
  });
  it("mesure illisible ou non lue → « nicht gelesen » ; dossiers non lus → charge « nicht gelesen » ; jamais un faux « en ordre »", () => {
    for (const m of [null, undefined, { fehler: "x" }, { tage: 30 }, "x"]) {
      const r = entlastungSzenario({ modelle: M, funktionen: F, laufend: null, messung: m });
      expect(r.messungGelesen, JSON.stringify(m)).toBe(false);
      expect(r.lastGelesen).toBe(false);
      for (const k of r.kandidaten) { expect(k.belegText).toBe(ENTLASTUNG_TEXT.nicht_gelesen); expect(k.last).toBeNull(); expect(k.wirkungText).toMatch(/^nicht gelesen/); }
    }
    expect(messungIndex(MESS).schritt("fahrgemeinschaft_ausfall", 1).n).toBe(7);
    expect(entlastungSzenario({ modelle: [], messung: MESS }).satz).toBe(ENTLASTUNG_TEXT.keine);
  });
  it("plafond : 200 Abläufe au plus, calcul rapide", () => {
    const viele = Array.from({ length: 1000 }, (_, i) => ({ id: `x${i}`, name: `X${i}`, schritte: [s(1, "einsatzleitung"), s(2, "sicherung")] }));
    const t0 = performance.now();
    const r = entlastungSzenario({ modelle: viele, funktionen: F, laufend: [], messung: MESS });
    expect(performance.now() - t0).toBeLessThan(200);
    expect(r.schritte).toBe(200);
  });
});

describe("② instantané de la prod du 28.11 (catalogue du jumeau)", () => {
  it("38 étapes EL dans 35 Abläufe : 17 candidates, 6 protégées, 15 sans cible ; aucune étape protégée ni de paie proposée", () => {
    const r = entlastungSzenario({ modelle: G.modelle, funktionen: F, laufend: [], messung: MESS });
    expect([r.schritte, r.kandidaten.length, r.geschuetzt, r.ohneZiel, r.uneingestuft]).toEqual([38, 17, 6, 15, 0]);
    for (const id of ["monatsabschluss_lohn", "abwesenheit_ersatz", "wochenplan_bestaetigung", "auslagen", "urlaub_antrag"]) {
      expect(r.kandidaten.some((k) => k.ablaufId === id), id).toBe(false);
    }
    expect(new Set(r.kandidaten.map((k) => k.nach))).toEqual(new Set(["sicherung", "fuhrpark_uebergabe"]));
  });
});

const LS = { stichtag: "2026-12-03", profil: "einsatzleitung", gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 1, orange: 1, rot: 1, laeufe: [
    { dossier: "funktion_folge:arbeitsunfall:a1", ablauf_id: "arbeitsunfall", nr: 2, funktion_id: "sicherung", motiv: "kein_traeger", farbe: "rot", frist: "2026-12-04" },
    { dossier: "funktion_folge:planung:a2", ablauf_id: "schicht_tausch", nr: 1, funktion_id: "einsatzleitung", motiv: "verspaetet", farbe: "orange", frist: "2026-12-01" },
    { dossier: "funktion_folge:planung:a3", ablauf_id: "schicht_tausch", nr: 2, funktion_id: "fuhrpark_uebergabe", motiv: null, farbe: "gruen", frist: "2026-12-09" }],
    funktionen: [] }, blockaden: {}, masse: { fenster_tage: 90, im_soll_anteil: 0.75, signale: { offen: 2, angenommen: 1, verworfen: 0, automatisch_geschlossen: 0 } } };

describe("③ qvSicht", () => {
  it("phrase, nombres, problèmes d'abord, propositions qui attendent la GF ; aucun id technique", () => {
    const v = qvSicht(LS, { funktionen: F });
    expect(v.satz).toBe("In deinem Teil des Netzes laufen 3 Abläufe: 1 läuft gut, 1 verspätet, 1 blockiert.");
    expect(v.farbe).toBe("rot");
    expect(v.zahlen).toEqual({ laufend: 3, verspaetet: 1, blockiert: 1 });
    expect(v.probleme.map((x) => x.text)).toEqual(["Arbeitsunfall · Schritt 2 · Sicherung — heute ohne Träger · Frist 04.12.",
      "Schicht Tausch · Schritt 1 · Einsatzleitung — verspätet · Frist 01.12."]);
    expect(v.laufen.map((x) => x.text)).toEqual(["Schicht Tausch · Schritt 2 · Fuhrpark · Frist 09.12."]);
    expect(v.vorschlaege).toBe("2 Vorschläge des Netzes warten auf die Geschäftsführung.");
    expect(v.imSoll).toBe("In der Frist erledigt (90 Tage): 75 %");
    expect(JSON.stringify([v.satz, v.probleme.map((x) => x.text), v.laufen.map((x) => x.text), v.vorschlaege])).not.toMatch(/funktion_folge|_uebergabe|schicht_tausch/);
  });
  it("illisible → null", () => {
    for (const x of [null, {}, { fehler: "x" }, { netz: {} }, [], "x"]) expect(qvSicht(x), JSON.stringify(x)).toBeNull();
    expect(qvSicht({ netz: { gruen: 0, orange: 0, rot: 0, laeufe: [] } }).satz).toBe("In deinem Teil des Netzes läuft gerade kein Ablauf.");
  });
});

function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (a && a.error) return { data: null, error: a.error };
    return { data: a === undefined ? {} : a, error: null }; } };
}
const KARTE_AN = { ...KARTE_NETZ, [QV2_SCHALTER]: "an" };
const SCHRITT = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Urlaubsantrag", nr: 2, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };
const gesten = (schritte = [SCHRITT]) => ({ meine: vi.fn(async () => ({ schritte })), weitergeben: vi.fn() });
const KNOEPFE = (r) => r.finde((k) => k.tag === "button");
const QV = (r) => r.finde((k) => k.props && k.props["data-anker"] === "tagesbericht.netz.qv");
beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); _bancClientSetzen(null); schalterLeserSetzen(null); _bancEntwurfZuruecksetzen(); delete globalThis.window; });

describe("④ rendu QV-2 (Meine Ablauf-Schritte)", () => {
  const zwei = async (karte, drole, antworten = {}, schritte = [SCHRITT]) => {
    schalterLeserSetzen(() => karte);
    const c = client({ netz_leitstand: LS, tagesbericht_stamm_lesen: { funktionen: F }, ...antworten });
    _bancNetzClientSetzen(c); _bancClientSetzen(c);
    const g = gesten(schritte);
    const el = createElement(MeineAblaufSchritte, { heute: "2026-12-03", ich: { kontoId: "k-1", name: "Büro", drole }, gesten: g });
    zeichnen(el); await ruhe(); await ruhe();
    return { c, g, r: zeichnen(el) };
  };
  it("AUS (clé absente, « aus », « AN ») : 0 appel neuf, rien de monté", async () => {
    for (const aus of [{}, { [QV2_SCHALTER]: "aus" }, { [QV2_SCHALTER]: "AN" }]) {
      zuruecksetzen();
      const { c, r } = await zwei({ ...KARTE_NETZ, ...aus }, "einsatzleiter");
      expect(c.rufe, JSON.stringify(aus)).toEqual([]);
      expect(QV(r)).toHaveLength(0);
    }
  });
  it("AN : EL — UNE lecture netz_leitstand (+ Stamm), sa part en lecture, 0 bouton d'action, 0 écriture", async () => {
    const { c, g, r } = await zwei(KARTE_AN, "einsatzleiter");
    expect(c.rufe.map(([n]) => n).sort()).toEqual(["netz_leitstand", "tagesbericht_stamm_lesen"]);
    expect(QV(r)).toHaveLength(1);
    const text = r.allesText();
    expect(text).toContain("In deinem Teil des Netzes laufen 3 Abläufe");
    expect(text).toContain(QV_TEXT.nur_lesen);
    expect(text).toContain("Du siehst den Planungsteil");
    const knoepfe = KNOEPFE(r).map((k) => k.props["data-geste"]);
    expect(knoepfe).toEqual(["erledigt"]);   // seul le geste d'hier de SES étapes ; rien dans « Mein Teil des Netzes »
    expect(g.weitergeben).not.toHaveBeenCalled();
  });
  it("AN : Abteilung sa part (le serveur filtre) ; sans étape ouverte le bloc se montre seul", async () => {
    const { r } = await zwei(KARTE_AN, "fuhrpark", { netz_leitstand: { ...LS, profil: "abteilung" } }, []);
    expect(QV(r)).toHaveLength(1);
    expect(r.allesText()).toContain("Du siehst die Schritte der Funktionen deiner Abteilung.");
    expect(KNOEPFE(r)).toHaveLength(0);
  });
  it("AN : Büro sans fonction (42501) → rien ; 55000 / réseau → « nicht gelesen » ; Leitung → jamais monté, 0 appel", async () => {
    let x = await zwei(KARTE_AN, "statistiker", { netz_leitstand: { error: { code: "42501", message: "Keine Berechtigung" } } });
    expect(QV(x.r)).toHaveLength(0);
    zuruecksetzen();
    x = await zwei(KARTE_AN, "einsatzleiter", { netz_leitstand: { error: { code: "55000", message: "aus" } } });
    expect(x.r.finde((k) => k.props && k.props["data-qv-nicht-gelesen"] !== undefined)).toHaveLength(1);
    expect(x.r.allesText()).not.toContain("laufen");
    zuruecksetzen();
    x = await zwei(KARTE_AN, "chefin");
    expect(x.c.rufe).toEqual([]);
    expect(QV(x.r)).toHaveLength(0);
  });
});

describe("⑤ rendu Entlastung (Cockpit, Leitung)", () => {
  const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN, netz_messung: MESS };
  const AN = { netz: true, leitung: true, steuerung: true, echt: true };
  const KARTE = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "entlastung");
  const knopf = (r, a, w) => r.finde((k) => k.tag === "button" && k.props[a] === w)[0];
  it("AUS ou hors Leitung ou sans Steuerung : pas de carte ; AN : repliée, rien calculé, 0 appel de plus", async () => {
    const c = client(LESEN); _bancNetzClientSetzen(c);
    const el = (karte, an, drole) => { schalterLeserSetzen(() => karte); return createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an, ich: { drole }, jetzt: JETZT }); };
    for (const [karte, an, drole] of [[KARTE_NETZ, AN, "chefin"], [KARTE_AN, { ...AN, steuerung: false }, "chefin"], [KARTE_AN, AN, "einsatzleiter"]]) {
      zuruecksetzen(); const e = el(karte, an, drole); zeichnen(e); await ruhe();
      expect(KARTE(zeichnen(e))).toHaveLength(0);
    }
    zuruecksetzen(); c.rufe.length = 0;
    const e = el(KARTE_AN, AN, "chefin"); zeichnen(e); await ruhe(); const r = zeichnen(e);
    expect(KARTE(r)).toHaveLength(1);
    expect(r.finde((k) => k.props && k.props["data-entlastung"] === "ergebnis")).toHaveLength(0);
    expect(c.rufe.map(([n]) => n)).not.toContain("netz_messung");   // rien avant le clic (clé messung AUS dans `an`)
  });
  it("« Durchspielen » : UNE lecture netz_messung (le Cockpit ne l'a pas), la liste ; décision → brouillon au lot R ; 0 écriture", async () => {
    const c = client(LESEN); _bancNetzClientSetzen(c);
    const empfangen = []; entwurfAbonnieren(() => empfangen.push(entwurfAktuell()));
    const el = createElement(EntlastungKarte, { modelle: M, funktionen: F, laufend: LAUFEND });
    let r = zeichnen(el);
    await knopf(r, "data-entlastung-geste", "rechnen").props.onClick(); r = zeichnen(el);
    expect(c.rufe.map(([n, a]) => [n, a])).toEqual([["netz_messung", { p_tage: 30 }]]);
    expect(r.allesText()).toContain("könnten 3 an Sicherung oder Fuhrpark gehen");
    const zeilen = r.finde((k) => k.props && k.props["data-entlastung-zeile"] !== undefined);
    expect(zeilen.map((z) => z.props["data-nach"])).toEqual(["fuhrpark_uebergabe", "sicherung", "fuhrpark_uebergabe"]);
    knopf(r, "data-entlastung-geste", "entscheiden").props.onClick(); r = zeichnen(el);
    expect(empfangen).toHaveLength(1);
    expect(empfangen[0]).toMatchObject({ art: "traeger", quelle: "entlastung", ablaufId: "fahrgemeinschaft_ausfall", nr: 1, wert: "fuhrpark_uebergabe", alt: "einsatzleitung" });
    expect(r.allesText()).toContain(ENTLASTUNG_TEXT.geoeffnet);
    expect(c.rufe).toHaveLength(1);   // rien d'écrit, aucun autre appel
  });
  it("lot R éteint (personne n'écoute) → « Simulieren ist nicht verfügbar. » ; mesure du Cockpit déjà là → 0 appel ; illisible → « nicht gelesen »", async () => {
    const c = client({ netz_messung: { error: { code: "55000", message: "aus" } } }); _bancNetzClientSetzen(c);
    let el = createElement(EntlastungKarte, { modelle: M, funktionen: F, laufend: LAUFEND, messung: MESS });
    let r = zeichnen(el);
    await knopf(r, "data-entlastung-geste", "rechnen").props.onClick(); r = zeichnen(el);
    expect(c.rufe).toEqual([]);
    knopf(r, "data-entlastung-geste", "entscheiden").props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain(ENTLASTUNG_TEXT.nicht_verfuegbar);
    zuruecksetzen();
    el = createElement(EntlastungKarte, { modelle: M, funktionen: F, laufend: null });
    r = zeichnen(el);
    await knopf(r, "data-entlastung-geste", "rechnen").props.onClick(); r = zeichnen(el);
    expect(c.rufe.map(([n]) => n)).toEqual(["netz_messung"]);
    expect(r.finde((k) => k.props && k.props["data-entlastung-nicht-gelesen"] !== undefined).map((k) => k.props["data-entlastung-nicht-gelesen"])).toEqual(["last", "messung"]);
    expect(r.finde((k) => k.props && k.props["data-entlastung-beleg"] === "ja")).toHaveLength(0);
  });
});

describe("⑥ clé et gardes", () => {
  it("seul « an » (avec tagesbericht:netz) allume ; Leitung ≠ QV ; Entlastung : Leitung + Steuerung", () => {
    schalterLeserSetzen(() => KARTE_AN);
    expect(qv2An()).toBe(true);
    for (const k of [null, KARTE_NETZ, { ...KARTE_NETZ, [QV2_SCHALTER]: "aus" }, { ...KARTE_NETZ, [QV2_SCHALTER]: "AN" }, { ...KARTE_AN, "tagesbericht:netz": "aus" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(qv2An(), JSON.stringify(k)).toBe(false);
      expect(qvLesenHier("einsatzleiter")).toBe(false);
      expect(entlastungHier({ steuerung: true }, "chefin")).toBe(false);
    }
    schalterLeserSetzen(() => KARTE_AN);
    for (const d of ["einsatzleiter", "fuhrpark", "verwaltung", "statistiker", "qm"]) expect(qvLesenDarf(d), d).toBe(true);
    for (const d of ["chefin", "master", "", null, "x"]) expect(qvLesenDarf(d), String(d)).toBe(false);
    expect(entlastungDarf("chefin")).toBe(true);
    expect(entlastungDarf("einsatzleiter")).toBe(false);
    expect(entlastungHier({ steuerung: true }, "chefin")).toBe(true);
    expect(entlastungHier({ steuerung: false }, "chefin")).toBe(false);
    expect(entlastungHier(null, "chefin")).toBe(false);
  });
});
