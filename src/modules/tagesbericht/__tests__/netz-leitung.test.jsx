// ============================================================
//  NETZ · « Entscheidungen des Motors » (M9, 01.12, lot netz-leitung-entscheid ; clé client netz:leitung_bildschirm_1201) —
//  l'écran, avec un dépôt simulé (le mini-rendu des bancs mod-1111).
//   ① replié : aucune lecture ; ouvert : une lecture ; propositions, étapes à fermeture refusée, compteurs, décisions ;
//   ② une décision = un clic = UN appel (ref, wahl) ; puis relecture ; « Ausführen » gelé en mode test ;
//   ③ « Nicht mehr verfolgen » : confirmé d'abord (le premier clic n'appelle rien) ;
//   ④ aucune forme d'uuid dans le rendu, même si la réponse en portait une ; personnes « ich » / rôle ;
//   ⑤ refus du serveur dits (42501, 55000 AUS, 55000 Testmodus, 22023 → relecture) ;
//   ⑥ source : l'écran n'appelle que netz_leitung_lesen / netz_leitung_entscheiden ; aucun testmodus / echtbetrieb_freigabe
//      / réglage dans un appel d'écriture ; aucune décision groupée.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzLeitung from "../components/NetzLeitung.jsx";
import { leitungRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";

const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const KENNUNG = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";   // inventée
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }] }];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }];
const ANTWORT = (o = {}) => ({
  testmodus: true, stufen_an: false, letzter_lauf: "2026-11-30T10:00:00Z", letzter_modus: "test",
  zaehler: { vorgeschlagen: 2, wuerde_laeuten: 3, glocken: 0 }, vorgaenge_offen: 1,
  offen: [
    { ref: "pt_aaaaaaaaaaaa", aktion: "starten", schritt: null, ablauf_id: "arbeitsunfall", nr: null, anlass: "unfall:pt_111111111111", signal: null,
      palier: null, grund: null, stufe: 1, schutz: null, zustand: "vorgeschlagen", empfaenger: 0, faellig_ab: null, erstellt_am: "2026-11-29T08:00:00Z" },
    { ref: "pt_bbbbbbbbbbbb", aktion: "erinnern", schritt: "pt_cccccccccccc", ablauf_id: "arbeitsunfall", nr: 1, anlass: `unfall:${KENNUNG}`, signal: null,
      palier: 1, grund: null, stufe: 1, schutz: KENNUNG, zustand: "vorgeschlagen", empfaenger: 1, faellig_ab: null, erstellt_am: "2026-11-28T08:00:00Z" }],
  schritte: [{ ref: "pt_cccccccccccc", aktion_ref: "pt_dddddddddddd", ablauf_id: "arbeitsunfall", nr: 1, anlass: "unfall:pt_111111111111",
    signal: "fakt:pt_111111111111", funktion_id: "einsatzleitung", herkunft: "dossier", traeger: KENNUNG, traeger_art: "haupt", frist: "2026-11-25",
    eroeffnet_am: "2026-11-20T08:00:00Z",
    abgelehnt: [{ ref: "pt_dddddddddddd", zustand: "abgelehnt", grund: "signal_weg", erledigt_am: "2026-11-26T09:00:00Z", von: "ich", fakt_weg_am: "2026-11-27T09:00:00Z" }] }],
  entschieden: [{ ref: "pt_dddddddddddd", aktion: "schliessen", ablauf_id: "arbeitsunfall", nr: 1, anlass: "unfall:pt_111111111111", zustand: "abgelehnt",
    grund: "signal_weg", erledigt_am: "2026-11-26T09:00:00Z", von: "chefin" }],
  ...o,
});
const repoMit = (o = {}) => ({ lesen: vi.fn(o.lesen || (async () => ANTWORT())), entscheiden: vi.fn(o.entscheiden || (async ({ ref, wahl }) => ({ ref, zustand: wahl === "nein" ? "abgelehnt" : "ausgefuehrt" }))) });
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-leitung-geste"] === g);
const live = (r) => r.finde((k) => k.props["aria-live"] === "polite").map((k) => r.text(k)).join("");
async function offen(repo) {
  const el = createElement(NetzLeitung, { modelle: M, funktionen: F, repo, startOffen: true });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
  return { el, r: zeichnen(el) };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); });

describe("NETZ · Entscheidungen des Motors — l'écran", () => {
  it("① replié : aucune lecture ; ouvert : une lecture, tout s'affiche", async () => {
    const repo = repoMit();
    const el = createElement(NetzLeitung, { modelle: M, funktionen: F, repo });
    let r = zeichnen(el); await ruhe();
    expect(repo.lesen).not.toHaveBeenCalled();
    expect(knopf(r, "Entscheidungen des Motors").props["aria-expanded"]).toBe(false);
    knopf(r, "Entscheidungen des Motors").props.onClick();
    zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(repo.lesen).toHaveBeenCalledTimes(1);
    const t = r.allesText();
    expect(t).toMatch(/Testmodus: der Motor führt nichts aus/);
    expect(t).toMatch(/vorgeschlagen 2 · würde läuten 3 · Glocken 0/);
    expect(t).toMatch(/Offene Vorschläge \(2\)/);
    expect(t).toMatch(/Start · Arbeitsunfall/);
    expect(t).toMatch(/Erinnerung an den Träger · Arbeitsunfall · Schritt 1 \(Aufnehmen\)/);
    expect(t).toMatch(/Offene Schritte mit abgelehntem Schließen \(1\)/);
    expect(t).toMatch(/Fakt seither weg gesehen am 27\.11\.2026/);
    expect(t).toMatch(/Zuletzt entschieden/);
    expect(repo.entscheiden).not.toHaveBeenCalled();
  });

  it("② une décision = un clic = un appel ; relecture ; « Ausführen » gelé en mode test, libre sinon", async () => {
    const repo = repoMit();
    const { el, r: r0 } = await offen(repo);
    expect(geste(r0, "ja").every((k) => k.props.disabled === true)).toBe(true);
    await geste(r0, "nein")[1].props.onClick();
    const r = zeichnen(el);
    expect(repo.entscheiden).toHaveBeenCalledTimes(1);
    expect(repo.entscheiden).toHaveBeenCalledWith({ ref: "pt_bbbbbbbbbbbb", wahl: "nein" });
    expect(repo.lesen).toHaveBeenCalledTimes(2);
    expect(live(r)).toMatch(/Abgelehnt\./);
    zuruecksetzen();
    const repo2 = repoMit({ lesen: async () => ANTWORT({ testmodus: false }) });
    const { el: el2, r: s0 } = await offen(repo2);
    expect(geste(s0, "ja").every((k) => k.props.disabled === false)).toBe(true);
    await geste(s0, "ja")[0].props.onClick();
    zeichnen(el2);
    expect(repo2.entscheiden.mock.calls).toEqual([[{ ref: "pt_aaaaaaaaaaaa", wahl: "ja" }]]);
  });

  it("③ « Nicht mehr verfolgen » : confirmé d'abord ; « Abbrechen » n'appelle rien", async () => {
    const repo = repoMit({ entscheiden: async ({ ref }) => ({ ref, zustand: "abgelehnt", vorgang: "geschlossen", grund: "nicht_verfolgt" }) });
    const { el, r: r0 } = await offen(repo);
    expect(geste(r0, "nicht_mehr_verfolgen")).toEqual([]);
    geste(r0, "frage")[0].props.onClick();
    let r = zeichnen(el);
    expect(r.allesText()).toMatch(/Wirklich nicht mehr verfolgen\?/);
    knopf(r, "Abbrechen").props.onClick();
    r = zeichnen(el);
    expect(geste(r, "nicht_mehr_verfolgen")).toEqual([]);
    expect(repo.entscheiden).not.toHaveBeenCalled();
    geste(r, "frage")[0].props.onClick();
    r = zeichnen(el);
    await geste(r, "nicht_mehr_verfolgen")[0].props.onClick();
    r = zeichnen(el);
    expect(repo.entscheiden.mock.calls).toEqual([[{ ref: "pt_dddddddddddd", wahl: "nicht_mehr_verfolgen" }]]);
    expect(live(r)).toMatch(/Der Schritt wird nicht mehr verfolgt\./);
  });

  it("④ aucune forme d'uuid ni jeton dans le rendu ; personnes « ich » / rôle", async () => {
    const { r } = await offen(repoMit());
    const t = r.allesText();
    expect(t).not.toMatch(UUID);
    expect(t).not.toMatch(/pt_[0-9a-f]{12}/);
    expect(t).toMatch(/von ich/);
    expect(t).toMatch(/von chefin/);
    expect(t).toMatch(/Träger: …/);
  });

  it("⑤ refus du serveur dits", async () => {
    const { r: a } = await offen(repoMit({ lesen: async () => ({ fehler: "Keine Berechtigung", code: "42501" }) }));
    expect(live(a)).toMatch(/Keine Berechtigung, oder der Netz-Motor ist ausgeschaltet\./);
    expect(a.allesText()).not.toMatch(/Offene Vorschläge/);
    zuruecksetzen();
    const { r: b } = await offen(repoMit({ lesen: async () => ({ fehler: "Der Leitungs-Bildschirm des Netzes ist ausgeschaltet", code: "55000" }) }));
    expect(live(b)).toMatch(/am Server ausgeschaltet/);
    zuruecksetzen();
    const repo = repoMit({ lesen: async () => ANTWORT({ testmodus: false }), entscheiden: async () => ({ fehler: "Testmodus: der Netz-Motor führt nichts aus", code: "55000" }) });
    const { el, r: c0 } = await offen(repo);
    await geste(c0, "ja")[0].props.onClick();
    expect(live(zeichnen(el))).toMatch(/Testmodus: der Motor führt nichts aus\./);
    zuruecksetzen();
    const repo4 = repoMit({ entscheiden: async () => ({ fehler: "Aktion unbekannt", code: "22023" }) });
    const { el: el4, r: d0 } = await offen(repo4);
    await geste(d0, "nein")[0].props.onClick();
    expect(live(zeichnen(el4))).toMatch(/nicht mehr offen — neu geladen/);
    expect(repo4.lesen).toHaveBeenCalledTimes(2);
  });

  it("⑥ le dépôt : deux portes seulement ; un choix hors liste ou un jeton malformé n'appelle rien", async () => {
    const rpc = vi.fn(async () => ({ data: { ok: true }, error: null }));
    _bancNetzClientSetzen({ rpc });
    await leitungRepository.lesen();
    await leitungRepository.entscheiden({ ref: "pt_aaaaaaaaaaaa", wahl: "nein" });
    expect(await leitungRepository.entscheiden({ ref: "pt_aaaaaaaaaaaa", wahl: "alle" })).toMatchObject({ code: "22023" });
    expect(await leitungRepository.entscheiden({ ref: KENNUNG, wahl: "ja" })).toMatchObject({ code: "22023" });
    expect(rpc.mock.calls).toEqual([["netz_leitung_lesen", {}], ["netz_leitung_entscheiden", { p_ref: "pt_aaaaaaaaaaaa", p_wahl: "nein" }]]);
  });

  it("⑥ source : aucun testmodus / echtbetrieb_freigabe / réglage écrit ; seules les deux RPC prévues ; aucune décision groupée", () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");
    const jsx = lies("components/NetzLeitung.jsx").replace(/\/\/[^\n]*/g, "");
    const vue = lies("netzLeitung.js").replace(/\/\/[^\n]*/g, "");
    const quelle = lies("netzVorschlaege.js");
    const depot = quelle.slice(quelle.indexOf("export const leitungRepository"));
    for (const [n, s] of [["NetzLeitung.jsx", jsx], ["netzLeitung.js", vue], ["leitungRepository", depot]]) {
      expect(s, n).not.toMatch(/echtbetrieb|einstellungen_setzen|stufe_setzen|netz_steuerung_|netz_motor_|\.rpc\(\s*["'](?!netz_leitung_(lesen|entscheiden)["'])/);
      expect(s, n).not.toMatch(/<select|import\(|Promise\.all|setInterval|setTimeout/);
    }
    expect([...depot.matchAll(/\.rpc\(\s*"([a-z_]+)"/g)].map((m) => m[1])).toEqual(["netz_leitung_lesen", "netz_leitung_entscheiden"]);
    expect(depot).not.toMatch(/testmodus/);
    // l'écran : le dépôt n'est appelé que par lesen() et entscheiden({ ref, wahl }) — un seul site de décision, sous un clic
    expect([...jsx.matchAll(/repo\.([a-zA-Z]+)\(/g)].map((m) => m[1])).toEqual(["lesen", "entscheiden"]);
    expect(jsx).toMatch(/repo\.entscheiden\(\{ ref, wahl \}\)/);
    // testmodus : lu (antwort.testmodus), dit (LEITUNG_TEXT.testmodus), marqué (data-leitung) — jamais envoyé
    expect(jsx.replace(/antwort\.testmodus !== false|LEITUNG_TEXT\.testmodus|data-leitung="testmodus"/g, "")).not.toMatch(/testmodus/i);
  });
});
