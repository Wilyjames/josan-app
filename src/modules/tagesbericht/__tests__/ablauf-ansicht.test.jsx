// ============================================================
//  TAGESBERICHT · G2 — LES ÉCRANS (clé tagesbericht:ablauf). Pas de DOM : react-dom/server pour le rendu, le
//  moteur miniHooks pour les gestes. Données inventées.
//   ① clé AUS = l'écran d'hier : « Tagesberichte · Team » sans onglet « Abläufe » (mêmes objets annoncés à la bande,
//     onglet demandé → Cockpit) ; « Mein Tagesbericht » sans « Meine Ablauf-Schritte ». Clé AN : l'onglet et le
//     bloc paraissent (jamais en lecture d'un autre) ; la liste annoncée est STABLE d'un rendu à l'autre.
//   ② « Meine Ablauf-Schritte » : nom de la chaîne, « Schritt n von N », titre, Frist ; « Erledigt melden » et
//     « Erledigt melden und an ‹Funktion› weitergeben » ; dernière étape : le premier seulement ; P5 : aucun lien,
//     la fonction Lohn est un texte ; jamais un autre porteur ; rien sans étape.
//   ③ « Abläufe » (GF) : les modèles (fonctions en texte « 1. Tank → 2. … »), « Starten » grisé sans Anlass, les
//     dossiers et l'état de chaque étape, « An ‹Funktion› weitergeben » pour une étape qui attend, « Weitergaben
//     eintragen », « Ablauf abbrechen » grisé sans Grund ; aucun <select>, aucun lien ; sources sans HTML.
//   ④ gestes (miniHooks) : un tap sur « weitergeben » appelle le geste avec la tâche, mitWeitergabe, et relit ; un
//     refus s'affiche tel quel ; le formulaire : « Schritt hinzufügen » grisé à 8 étapes, refus nommé avant l'envoi
//     (rien ne part au serveur).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const Z = vi.hoisted(() => ({ band: false, meldungen: [] }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: () => Z.band,
  useModulBandMelden: (view, daten) => { Z.meldungen.push([view, daten]); },
}));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null }) }));
vi.mock("../hooks.js", () => ({
  useTeam: () => ({ team: null, laedt: false, fehler: null }),
  useBericht: () => ({ bericht: null, laedt: true, fehler: null }),
}));
vi.mock("../components/TeamCockpit.jsx", () => ({ default: () => null }));
vi.mock("../components/StammEditor.jsx", () => ({ default: () => null }));
vi.mock("../components/TeamKalender.jsx", () => ({ default: () => null }));
vi.mock("../components/PersonLeser.jsx", () => ({ default: () => null }));
vi.mock("../components/ErfassungsStand.jsx", () => ({ default: () => null }));
vi.mock("../components/TagEditor.jsx", () => ({ default: () => null }));
vi.mock("../components/DatenschutzHinweis.jsx", () => ({ default: () => null }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { ablaufKopie, folgeLage, folgeAufgabeId } from "../ablauf.js";

const AN = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }, { id: "lohn", name: "Lohn" }];
const MODELL = { id: "monatsabschluss", name: "Monatsabschluss", version: 2, archiviert: false,
  schritte: [{ nr: 1, funktion_id: "tank", titel: "Tankbelege abschließen", frist_werktage: 2 },
    { nr: 2, funktion_id: "ln", titel: "LN prüfen", frist_werktage: 1 }, { nr: 3, funktion_id: "lohn", titel: "Unterlagen an Lohn", frist_werktage: 3 }] };
const KETTE = { id: "funktion_folge:monatsabschluss:kw_48", kette: "funktion_folge", abgebrochen: null,
  kontext: { folge: ablaufKopie(MODELL, F), anlass: "KW 48" },
  schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }, { code: "folge_3", stand: "offen" }] };
const T1 = { id: folgeAufgabeId(KETTE.id, 1), status: "erledigt", besitzerId: "u-bea", gesetztVon: "Person GF" };
const T2 = { id: folgeAufgabeId(KETTE.id, 2), status: "zugewiesen", besitzerId: "u-carl", gesetztVon: "Person B", zugewiesenVon: "verwaltung", deadline: "2026-11-23" };
const MEIN = [{ aufgabe: T2, nr: 2, anzahl: 3, name: "Monatsabschluss", schritt: KETTE.kontext.folge.schritte[1], naechster: KETTE.kontext.folge.schritte[2] }];
const ICH = { kontoId: "u-carl", name: "Person B", drole: "verwaltung" };

beforeEach(() => { Z.band = false; Z.meldungen = []; karte({ "tagesbericht:modul": "an" }); });

describe("① clé AUS = l'écran d'hier ; clé AN : l'onglet et le bloc", () => {
  const team = (p = {}) => renderToStaticMarkup(createElement(TagesberichteTeam, { heute: "2026-11-20", ...p }));
  const ids = () => Z.meldungen.at(-1)[1].bereiche.map((b) => b.id);
  it("AUS : les quatre onglets d'hier, annoncés ET rendus ; « ablauf » demandé → Cockpit", () => {
    const h = team({ start: "ablauf" });
    expect(ids()).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(h).not.toContain('data-reiter="ablauf"');
    expect(h).toContain('data-panel="cockpit"');
  });
  it("AN : « Abläufe » en dernier, son panneau ; la liste annoncée est la MÊME d'un rendu à l'autre", () => {
    karte(AN);
    const h = team({ start: "ablauf" });
    expect(ids()).toEqual(["cockpit", "kalender", "lesen", "stamm", "ablauf"]);
    expect(h).toContain('data-reiter="ablauf"');
    expect(h).toContain('data-panel="ablauf"');
    expect(h).not.toContain('class="tb-navi"');
    const a = Z.meldungen.at(-1)[1].bereiche;
    team();
    expect(Z.meldungen.at(-1)[1].bereiche).toBe(a);
  });
  it("Mein Tagesbericht : AUS sans bloc ; AN : le bloc est câblé (sous la clé, hors lecture) et ne rend rien tant qu'il n'a pas lu d'étape", () => {
    const mein = (p = {}) => renderToStaticMarkup(createElement(MeinTagesbericht, { heute: "2026-11-20", ...p }));
    const ohne = mein();
    expect(ohne).not.toContain("tb-ablauf");
    karte(AN);
    // le bloc est monté (il lit ses étapes après le rendu : rien à montrer au premier rendu)
    expect(mein()).toBe(ohne);
    expect(mein({ nurLesen: true })).not.toContain("tb-ablauf");
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/MeinTagesbericht.jsx"), "utf8");
    expect(quelle).toMatch(/const ablaufAn = !nurLesen && tagesberichtAblaufAn\(\);/);
    // la case du Hinweis partagée (F1) : clé AUS = la case d'hier, mêmes useId (banc schnell-ansicht, empreintes)
    // NETZ (M9 29.11) : « Vorschläge des Netzes » s'ajoute en DERNIER enfant du fragment, sous sa clé (AUS : null) —
    //  les enfants d'avant gardent leur place, donc leurs useId
    expect(quelle).toMatch(/= ablaufAn \? <>\{hinweisFach\}<MeineAblaufSchritte heute=\{heute\} \{\.\.\.lageRuf\} \/><\/> : hinweisFach;/);   // HOTFIX (30.11) : « Vorschläge des Netzes » retiré de Mein Tagesbericht (dernier enfant : les useId d'avant ne bougent pas)
    expect(quelle).not.toMatch(/<NetzVorschlaege/);
  });
});

describe("② Meine Ablauf-Schritte", () => {
  const html = (p = {}) => renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-11-20", ich: ICH, gesten: {}, start: MEIN, ...p }));
  it("le nom de la chaîne, « Schritt 2 von 3 », le titre, la Frist, les deux gestes (la fonction suivante en texte)", () => {
    const h = html();
    const t = nurText(h);
    expect(t).toContain("Meine Ablauf-Schritte");
    expect(t).toContain("Monatsabschluss · Schritt 2 von 3");
    expect(t).toContain("LN prüfen");
    expect(t).toContain("Frist: 23.11.2026");
    expect(t).toContain("Erledigt melden");
    expect(t).toContain("Erledigt melden und an Lohn weitergeben");
    expect(h).toMatch(/<button[^>]*class="tb-knopf"[^>]*data-geste="erledigt"/);
    expect(h).toMatch(/<button[^>]*class="tb-knopf tb-knopf-prim"[^>]*data-geste="weitergeben"/);
  });
  it("P5 : aucun lien (ni <a>, ni href, ni vue) ; jamais un autre porteur", () => {
    const h = html();
    expect(h).not.toMatch(/<a\b|href=|data-view|data-ansicht/);
    expect(h).not.toContain("Person GF");
    expect(h).not.toContain("u-bea");
  });
  it("dernière étape : seulement « Erledigt melden » ; aucune étape : rien n'est rendu", () => {
    const h = html({ start: [{ ...MEIN[0], nr: 3, schritt: KETTE.kontext.folge.schritte[2], naechster: null }] });
    expect(h).toContain('data-geste="erledigt"');
    expect(h).not.toContain('data-geste="weitergeben"');
    expect(html({ start: [] })).toBe("");
  });
});

describe("③ Abläufe (GF)", () => {
  const lage = folgeLage(KETTE, [T1]);
  const html = (p = {}) => renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-11-20", ich: ICH, repo: {}, gesten: {}, stamm: {},
    start: { modelle: [MODELL, { ...MODELL, id: "alt", name: "Alt", archiviert: true }], funktionen: F, laufend: [{ kette: KETTE, lage }] }, ...p }));
  it("les modèles : fonctions en texte, « Starten » grisé sans Anlass ; un modèle archivé ne démarre pas", () => {
    const h = html();
    const t = nurText(h);
    expect(t).toContain("1. Tank → 2. Leistungsnachweise → 3. Lohn");
    expect(h).toMatch(/<button[^>]*disabled=""[^>]*data-geste="starten"/);
    expect(t).toContain("Alt · archiviert");
    expect((h.match(/data-geste="starten"/g) || []).length).toBe(1);
  });
  it("les dossiers : l'état de chaque étape, « An Leistungsnachweise weitergeben » pour celle qui attend ; Abbrechen grisé sans Grund", () => {
    const h = html();
    const t = nurText(h);
    expect(t).toContain("Monatsabschluss · KW 48");
    expect(h).toMatch(/data-nr="1" data-stand="erledigt"/);
    expect(h).toMatch(/data-nr="2" data-stand="wartet"/);
    expect(h).toMatch(/data-nr="3" data-stand="spaeter"/);
    expect(t).toContain("Wartet auf Weitergabe");
    expect(t).toContain("An Leistungsnachweise weitergeben");
    expect((h.match(/data-geste="leitung-weitergeben"/g) || []).length).toBe(1);
    expect(h).not.toContain('data-geste="nachziehen"');
    expect(h).toMatch(/<button[^>]*disabled=""[^>]*data-geste="abbrechen"/);
  });
  it("un relais fait par geste : « Weitergaben eintragen » paraît", () => {
    const h = html({ start: { modelle: [], funktionen: F, laufend: [{ kette: KETTE, lage: folgeLage(KETTE, [T1, T2]) }] } });
    expect(h).toContain('data-geste="nachziehen"');
  });
  it("aucun <select>, aucun lien ; les sources des écrans G2 : ni HTML injecté, ni couleur en dur, ni <select>", () => {
    const h = html();
    expect(h).not.toMatch(/<select\b|<a\b|href=/);
    for (const f of ["AblaufVerwaltung.jsx", "MeineAblaufSchritte.jsx"]) {
      const q = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components", f), "utf8").replace(/\/\/[^\n]*/g, "");
      expect(q, f).not.toMatch(/dangerouslySetInnerHTML|innerHTML|<select\b|<a\b|href=|#[0-9a-fA-F]{3,8}\b|style=\{/);
    }
  });
});

// ④ ------------------------------------------------------------------------------------------------
describe("④ gestes (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: Meine } = await import("../components/MeineAblaufSchritte.jsx");
  const { default: Verwaltung } = await import("../components/AblaufVerwaltung.jsx");
  const geste = (b, g) => finden(b, "data-geste", g);
  beforeEach(() => { zuruecksetzen(); });

  it("« weitergeben » : le geste reçoit la tâche, mitWeitergabe, ich ; puis relit ; un refus s'affiche tel quel", async () => {
    const gesten = { meine: vi.fn(async () => ({ schritte: MEIN })), weitergeben: vi.fn(async () => ({ erledigt: T2.id, weitergegeben: "x" })) };
    const e = <Meine heute="2026-11-20" ich={ICH} gesten={gesten} />;
    let b = await rendern(e, R);
    expect(gesten.meine).toHaveBeenCalledWith({ kontoId: "u-carl" });
    await geste(b, "weitergeben")[0].props.onClick();
    expect(gesten.weitergeben).toHaveBeenCalledWith({ aufgabeId: T2.id, ich: ICH, heute: "2026-11-20", mitWeitergabe: true });
    expect(gesten.meine).toHaveBeenCalledTimes(2);
    b = await rendern(e, R);
    expect(text(b)).toContain("Erledigt und weitergegeben.");
    gesten.weitergeben = vi.fn(async () => ({ refus: { code: "nicht_besetzt", text: "Die Funktion ist an diesem Tag nicht besetzt." } }));
    await geste(b, "erledigt")[0].props.onClick();
    expect(gesten.weitergeben).toHaveBeenCalledWith(expect.objectContaining({ mitWeitergabe: false }));
    b = await rendern(e, R);
    expect(text(b)).toContain("Die Funktion ist an diesem Tag nicht besetzt.");
  });

  it("le formulaire : « Schritt hinzufügen » grisé à 8 ; refus nommé avant l'envoi, rien ne part au serveur", async () => {
    const repo = { lesen: vi.fn(async () => []), schreiben: vi.fn(async (m) => ({ ...m, version: 1 })) };
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
    const e = <Verwaltung heute="2026-11-20" ich={ICH} repo={repo} stamm={stamm} gesten={gesten} />;
    let b = await rendern(e, R);
    const neu = finden(b, "type", "button").find((k) => text(k) === "Neuer Ablauf");
    neu.props.onClick();
    b = await rendern(e, R);
    expect(finden(b, "data-anker", "tagesbericht.ablauf.form")).toHaveLength(1);
    for (let i = 0; i < 7; i += 1) { geste(b, "schritt-dazu")[0].props.onClick(); b = await rendern(e, R); }
    expect(finden(b, "data-schritt", 8)).toHaveLength(1);
    expect(geste(b, "schritt-dazu")[0].props.disabled).toBe(true);
    // refus nommé avant l'envoi : le nom manque
    await geste(b, "speichern")[0].props.onClick();
    b = await rendern(e, R);
    expect(text(b)).toContain("Der Ablauf braucht einen Namen.");
    expect(repo.schreiben).not.toHaveBeenCalled();
  });

  it("lecture en erreur : plus de « werden geladen », seul « nicht verfügbar » reste", async () => {
    const repo = { lesen: vi.fn(async () => ({ fehler: "Abläufe sind in der Demo nicht verfügbar.", code: null })), schreiben: vi.fn() };
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
    const e = <Verwaltung heute="2026-11-20" ich={ICH} repo={repo} stamm={stamm} gesten={gesten} />;
    await rendern(e, R);
    const b = await rendern(e, R);
    expect(repo.lesen).toHaveBeenCalled();
    expect(text(b)).toContain("nicht verfügbar");
    expect(text(b)).not.toContain("werden geladen");
    // (r5, NIT 2) en démo rien ne se relit : pas de « Erneut laden » sous « nicht verfügbar »
    expect(geste(b, "erneut-laden")).toHaveLength(0);
  });

  it("(r5, NIT 2) lesen() des modèles en { fehler } : « Erneut » relit, les modèles paraissent, le message part", async () => {
    const repo = { lesen: vi.fn(async () => ({ fehler: "Abläufe konnten nicht geladen werden.", code: null })), schreiben: vi.fn() };
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
    const e = <Verwaltung heute="2026-11-20" ich={ICH} repo={repo} stamm={stamm} gesten={gesten} />;
    await rendern(e, R);
    let b = await rendern(e, R);
    expect(text(b)).toContain("Abläufe konnten nicht geladen werden.");
    expect(text(b)).not.toContain("Monatsabschluss");
    const knopf = geste(b, "erneut-laden");
    expect(knopf).toHaveLength(1);
    repo.lesen = vi.fn(async () => [MODELL]);
    await knopf[0].props.onClick();
    b = await rendern(e, R);
    expect(repo.lesen).toHaveBeenCalledTimes(1);
    expect(finden(b, "data-ablauf", "monatsabschluss")).toHaveLength(1);
    expect(text(b)).toContain("1. Tank → 2. Leistungsnachweise → 3. Lohn");
    expect(text(b)).not.toContain("Abläufe konnten nicht geladen werden.");
    expect(finden(b, "role", "alert")).toHaveLength(0);
    expect(geste(b, "erneut-laden")).toHaveLength(0);
  });

  it("(r4) liste() en erreur : le message d'erreur et « Erneut laden », jamais « Kein Ablauf läuft. » ; « Erneut laden » relit", async () => {
    const repo = { lesen: vi.fn(async () => [MODELL]), schreiben: vi.fn() };
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ fehler: "Failed to fetch" })) };
    const e = <Verwaltung heute="2026-11-20" ich={ICH} repo={repo} stamm={stamm} gesten={gesten} />;
    await rendern(e, R);
    let b = await rendern(e, R);
    expect(gesten.liste).toHaveBeenCalledTimes(1);
    expect(text(b)).toContain("Abläufe konnten nicht geladen werden.");
    expect(text(b)).not.toContain("Kein Ablauf läuft.");
    const knopf = geste(b, "erneut-laden-liste");
    expect(knopf).toHaveLength(1);
    expect(text(knopf[0])).toBe("Erneut laden");
    expect(finden(b, "role", "alert").map(text)).toContain("Abläufe konnten nicht geladen werden.");
    // la lecture revient : « Erneut laden » relit, l'erreur part, le vide se dit
    gesten.liste = vi.fn(async () => ({ ketten: [] }));
    await knopf[0].props.onClick();
    b = await rendern(e, R);
    expect(gesten.liste).toHaveBeenCalledTimes(1);
    expect(text(b)).toContain("Kein Ablauf läuft.");
    expect(text(b)).not.toContain("Abläufe konnten nicht geladen werden.");
    expect(geste(b, "erneut-laden-liste")).toHaveLength(0);
  });

  it("(r4) un dépôt qui LÈVE : le rejet n'est pas avalé — ni « werden geladen » sans fin, ni « Kein Ablauf läuft. », mais l'erreur et « Erneut laden »", async () => {
    const repo = { lesen: vi.fn(async () => { throw new Error("kaputt"); }), schreiben: vi.fn() };
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
    const e = <Verwaltung heute="2026-11-20" ich={ICH} repo={repo} stamm={stamm} gesten={gesten} />;
    await rendern(e, R);
    const b = await rendern(e, R);
    expect(repo.lesen).toHaveBeenCalled();
    expect(text(b)).not.toContain("werden geladen");
    expect(text(b)).not.toContain("Kein Ablauf läuft.");
    expect(text(b)).toContain("Abläufe konnten nicht geladen werden.");
    expect(geste(b, "erneut-laden")).toHaveLength(1);
    expect(geste(b, "erneut-laden-liste")).toHaveLength(1);
    // (r5, NIT 2) le même texte ne sort qu'UNE fois en role="alert"
    expect(finden(b, "role", "alert").map(text).filter((x) => x === "Abläufe konnten nicht geladen werden.")).toHaveLength(1);
  });
});
