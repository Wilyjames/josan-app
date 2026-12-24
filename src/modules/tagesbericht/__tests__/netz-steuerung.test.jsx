// ============================================================
//  NETZ · « Steuerung des Netzes » (M9, 01.12 ; clé client zwilling:steuerung_1201) — l'écran, avec un dépôt simulé
//  (le mini-rendu des bancs mod-1111 ; JosanWahl remplacé par un simple porteur d'options pour les clics).
//   ① clé AUS : « Vorschläge des Netzes » rend EXACTEMENT l'écran d'hier (aucun bloc, aucun appel) ; AN : un bouton replié ;
//   ② replié : aucune lecture ; ouvert : verlauf + versionen, une fois ;
//   ③ garde-fou : « max. Stufe 1 (Schutz) », seules 0/1 offertes ; paie : 0 seulement ;
//   ④ motif facultatif ; « Simulieren » : jumeau + annonce au serveur (p_stufen, version) ; la différence s'affiche ;
//      « Übernehmen » seulement après, et plus après une modification du brouillon ;
//   ⑤ « Übernehmen » : avec l'id de la simulation ; 55000 du serveur dit ;
//   ⑥ « Zurücksetzen » : motif facultatif, (version, grund) ; ⑦ 42501 : « Nur die Geschäftsführung … ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

const M = [
  { id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }, { nr: 2, funktion_id: "verwaltung", titel: "Melden" }] },
  { id: "lohn_monat", name: "Monatsabschluss", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Abschluss" }] },
  { id: "rechnung_folge", name: "Rechnung", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Mahnen" }] },
];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const VERLAUF = {
  format: 1, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: 0 })) })),
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null, "ablauf:lohn_monat": "paie",
    "schritt:lohn_monat#1": "paie", "ablauf:rechnung_folge": "kunde", "schritt:rechnung_folge#1": "kunde", "signal:glocke:arbeitsunfall": null,
    "signal:ereignis:arbeitsunfall:pt_0123456789ab": null },   // M9 (01.12) netz-steuerung-4 (1) : un signal pseudonymisé (jeton de lecture)
  stand: "0123456789abcdef0123456789abcdef",   // M9 (01.12) netz-steuerung-4 (2) : l'empreinte de l'état d'entrée
  feiertage: [], funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: ["2026-11-04"], ohne_vertretung: [] }],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: [{ id: "00000000-0000-4000-8000-000000000101", ablauf_id: "arbeitsunfall", nr: 1, anlass: "d1", herkunft: "dossier", funktion_id: "einsatzleitung",
    frist: "2026-11-03", eroeffnet_am: "2026-11-03T08:00:00Z", stand: "offen" }],
};
VERLAUF.aktionen = [{ id: "a1", schluessel: "sim:schliessen:vorgang:00000000-0000-4000-8000-000000000101", aktion: "schliessen",
  vorgang_id: "00000000-0000-4000-8000-000000000101", ablauf_id: "arbeitsunfall", nr: 1, grund: "erledigt", stufe: 1, zustand: "simuliert", erstellt_am: "2026-11-04T08:00:00Z" }];
const VERSIONEN = { version: 4, mit_momentaufnahme: true, liste: [
  { version: 4, art: "anwenden", grund: "Test B", geaendert_am: "2026-11-29T10:00:00Z", von_ich: true, stufen: [] },
  { version: 3, art: "ausgangslage", grund: null, geaendert_am: "2026-11-28T10:00:00Z", von_ich: false, von_rolle: "chefin", stufen: [] }] };
const repoMit = (o = {}) => ({
  verlauf: vi.fn(o.verlauf || (async () => VERLAUF)), versionen: vi.fn(o.versionen || (async () => VERSIONEN)),
  simulationMelden: vi.fn(o.melden || (async () => ({ simulation_id: "sim-1", version: 4 }))),
  anwenden: vi.fn(o.anwenden || (async () => ({ version: 5 }))), zurueck: vi.fn(o.zurueck || (async () => ({ version: 5, zurueck_auf: 3, nicht_exakt: [] }))),
});
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-geste"] === g);
const wahl = (r, name) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === name)[0] || null;
const optionen = (r, w) => w.kinder.filter((k) => k.tag === "option").map((k) => r.text(k));
const live = (r) => r.finde((k) => k.props["aria-live"] === "polite").map((k) => r.text(k)).join("");
async function offen(repo) {
  const el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, startOffen: true });
  let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
  return { el, r };
}
const aufklappen = async (el, r, titel) => { knopf(r, titel).props.onClick(); return zeichnen(el); };

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("NETZ · Steuerung des Netzes — l'écran", () => {
  it("② replié : aucune lecture ; ouvert : verlauf et versionen une fois", async () => {
    const repo = repoMit();
    const el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo });
    let r = zeichnen(el); await ruhe();
    expect(repo.verlauf).not.toHaveBeenCalled();
    expect(knopf(r, "Steuerung des Netzes").props["aria-expanded"]).toBe(false);
    knopf(r, "Steuerung des Netzes").props.onClick();
    r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(repo.verlauf).toHaveBeenCalledTimes(1);
    expect(repo.verlauf).toHaveBeenCalledWith(28);
    expect(repo.versionen).toHaveBeenCalledTimes(1);
    expect(r.finde((k) => k.props["data-steuerung-gruppe"]).map((k) => k.props["data-steuerung-gruppe"])).toEqual(["global", "signale", "ablaeufe", "funktionen"]);
    expect(r.allesText()).toMatch(/Version 4 · Übernommen · gilt/);
  });

  it("③ garde-fou : max. Stufe 1 (Schutz), 0/1 seulement ; paie : 0 seulement ; libre : 0–3", async () => {
    const { el, r: r0 } = await offen(repoMit());
    const r = await aufklappen(el, r0, "Abläufe und Schritte");
    expect(optionen(r, wahl(r, "stufe-ablauf-rechnung_folge"))).toEqual(["Standard", "0 · Aus", "1 · Vorschlagen"]);
    expect(r.allesText()).toMatch(/Rechnung · max\. Stufe 1 \(Schutz: Kunde\)/);
    expect(optionen(r, wahl(r, "stufe-ablauf-lohn_monat"))).toEqual(["Standard", "0 · Aus"]);
    expect(r.allesText()).toMatch(/Lohn: Stufe 0 \(Schutz\)/);
    expect(optionen(r, wahl(r, "stufe-schritt-arbeitsunfall#1"))).toEqual(["Standard", "0 · Aus", "1 · Vorschlagen", "2 · Automatisch mit Einspruch", "3 · Automatisch"]);
    const rg = await aufklappen(el, r, "Global");
    expect(optionen(rg, wahl(rg, "global-stufen_standard.schliessen"))).toEqual(["0 · Aus", "1 · Vorschlagen"]);   // R5 : global ≤ 1
    expect(optionen(rg, wahl(rg, "global-stufe_max"))).toHaveLength(4);
    const r2 = await aufklappen(el, rg, "Funktionen");
    expect(r2.allesText()).toMatch(/Verwaltung · Schritte: 3 · Tage ohne Träger \(4 Wochen\): 1/);
    expect(optionen(r2, wahl(r2, "funktion-verwaltung"))).toEqual(["— für alle Schritte setzen —", "0 · Aus"]);
  });

  it("④ ⑤ motif facultatif ; Simulieren → annonce ; Übernehmen seulement pour le brouillon simulé ; 55000 dit", async () => {
    const repo = repoMit({ anwenden: async () => ({ fehler: "Ohne aktuelle Simulation keine Übernahme", code: "55000" }) });
    const { el, r: r0 } = await offen(repo);
    let r = await aufklappen(el, r0, "Abläufe und Schritte");
    expect(geste(r, "simulieren")[0].props.disabled).toBe(true);   // aucune modification
    wahl(r, "stufe-schritt-arbeitsunfall#1").props.onChange({ target: { value: "3" } });
    r = zeichnen(el);
    expect(geste(r, "simulieren")[0].props.disabled).toBe(false);   // le motif est facultatif (24.12)
    r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Q-A Schritt 1" } });
    r = zeichnen(el);
    expect(geste(r, "simulieren")[0].props.disabled).toBe(false);
    expect(geste(r, "uebernehmen")[0].props.disabled).toBe(true);
    await geste(r, "simulieren")[0].props.onClick();
    r = zeichnen(el);
    expect(repo.simulationMelden).toHaveBeenCalledTimes(1);
    const arg = repo.simulationMelden.mock.calls[0][0];
    expect(arg).toMatchObject({ werte: {}, stufen: [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 3 }], version: 4 });
    expect(arg.ergebnis).toMatchObject({ von: "2026-11-02", stichtag: "2026-11-30", hoch: expect.any(Number) });
    expect(r.allesText()).toMatch(/Schritte automatisch geschlossen: 0 → 1 \(\+1\)/);
    expect(r.allesText()).toMatch(/Würde vorgeschlagen \(Stufe 1, keine Glocke\): \d+ → \d+/);   // niveau 1 à part des cloches sonnées
    expect(r.allesText()).toMatch(/Glocken geläutet \(Empfänger\): \d+ → \d+/);
    expect(r.allesText()).toMatch(/davon: Obergrenze je Empfänger und Tag: 0 → 0/);
    expect(arg.ergebnis.alt).toMatchObject({ wuerde_vorgeschlagen: expect.any(Number), gelaeutet: expect.any(Number), wuerde_laeuten: 0 });   // M9 (01.12) gleichlauf motor-3 H (hier : sans wuerde_laeuten)
    expect(r.allesText()).toMatch(/Würde läuten \(Testmodus, Empfänger\): 0 → 0/);   // M9 (01.12) gleichlauf motor-3 H : réglage réel, rien ne sonnerait « à blanc »
    expect(r.allesText()).toMatch(/Wechseln auf Stufe 2\/3: .*arbeitsunfall#1 · Schließen \(1→3\)/);
    expect(geste(r, "uebernehmen")[0].props.disabled).toBe(false);
    // le brouillon change : la simulation ne vaut plus
    wahl(r, "stufe-schritt-arbeitsunfall#2").props.onChange({ target: { value: "2" } });
    r = zeichnen(el);
    expect(geste(r, "uebernehmen")[0].props.disabled).toBe(true);
    expect(r.allesText()).toMatch(/bitte erneut simulieren/);
    wahl(r, "stufe-schritt-arbeitsunfall#2").props.onChange({ target: { value: "" } });
    r = zeichnen(el);
    expect(geste(r, "uebernehmen")[0].props.disabled).toBe(false);
    await geste(r, "uebernehmen")[0].props.onClick();
    r = zeichnen(el);
    expect(repo.anwenden).toHaveBeenCalledWith({ werte: {}, stufen: [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 3 }],
      grund: "Q-A Schritt 1", version: 4, simulation: "sim-1" });
    expect(live(r)).toMatch(/Ohne aktuelle Simulation keine Übernahme/);
  });

  it("⑥ Zurücksetzen : motif facultatif, (version, grund) ; succès dit ; ⑦ 42501 : plus rien", async () => {
    const repo = repoMit();
    const { el, r: r0 } = await offen(repo);
    let r = r0;
    const z = geste(r, "zuruecksetzen");
    expect(z).toHaveLength(1);   // la version en vigueur n'en a pas
    expect(z[0].props.disabled).toBe(false);
    r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Zurück zur Ausgangslage" } });
    r = zeichnen(el);
    await geste(r, "zuruecksetzen")[0].props.onClick();
    r = zeichnen(el);
    expect(repo.zurueck).toHaveBeenCalledWith({ version: 3, grund: "Zurück zur Ausgangslage" });
    expect(live(r)).toMatch(/Zurückgesetzt — neue Version 5/);
    zuruecksetzen();
    const { r: r7 } = await offen(repoMit({ verlauf: async () => ({ fehler: "Keine Berechtigung", code: "42501" }) }));
    expect(live(r7)).toMatch(/Nur die Geschäftsführung steuert das Netz\./);
    expect(r7.finde((k) => k.props["data-steuerung-gruppe"])).toEqual([]);
  });

  it("netz-steuerung-4 : (2) l'annonce porte l'empreinte ; (9) ligne GF ; (1) signal pseudonymisé non réglable ; (3) retour qui remonte → simulé d'abord", async () => {
    const zurueck = vi.fn(async (o) => (o.simulation ? { version: 6, zurueck_auf: 3, nicht_exakt: [] }
      : { fehler: "Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation", code: "55000" }));
    const repo = repoMit({ zurueck, melden: async () => ({ simulation_id: "sim-z", version: 4 }) });
    const { el, r: r0 } = await offen(repo);
    let r = await aufklappen(el, r0, "Signale");
    expect(r.allesText()).toMatch(/glocke:arbeitsunfall/);
    expect(r.allesText()).not.toMatch(/pt_0123456789ab/);
    r = await aufklappen(el, r, "Abläufe und Schritte");
    wahl(r, "stufe-schritt-arbeitsunfall#1").props.onChange({ target: { value: "3" } });
    r = zeichnen(el);
    r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Q-A Schritt 1" } });
    r = zeichnen(el);
    await geste(r, "simulieren")[0].props.onClick();
    r = zeichnen(el);
    expect(repo.simulationMelden.mock.calls[0][0].ergebnis).toMatchObject({ verlauf_stand: VERLAUF.stand, verlauf_tage: 28 });
    expect(r.allesText()).toMatch(/GF: Glocken pro Tag während des Rückstands \(höchstens\): \d+ → \d+/);
    expect(r.allesText()).toMatch(/GF: Tage mit Glocken während des Rückstands: \d+ → \d+/);
    // Zurücksetzen : le serveur refuse (remontée) → « Zurücksetzen simulieren » → annonce de l'instantané → Zurücksetzen avec la simulation
    await geste(r, "zuruecksetzen")[0].props.onClick();
    r = zeichnen(el);
    expect(live(r)).toMatch(/zuerst „Zurücksetzen simulieren“/);
    expect(geste(r, "zuruecksetzen")[0].props.disabled).toBe(true);
    await geste(r, "zurueck-simulieren")[0].props.onClick();
    r = zeichnen(el);
    expect(repo.simulationMelden).toHaveBeenCalledTimes(2);
    expect(repo.simulationMelden.mock.calls[1][0]).toMatchObject({ werte: {}, stufen: [], version: 4, ergebnis: { verlauf_stand: VERLAUF.stand } });
    expect(r.allesText()).toMatch(/Simuliert: Zurücksetzen auf Version 3/);
    expect(geste(r, "uebernehmen")[0].props.disabled).toBe(true);   // la simulation d'un retour ne vaut pas pour le brouillon
    await geste(r, "zuruecksetzen")[0].props.onClick();
    r = zeichnen(el);
    expect(zurueck).toHaveBeenLastCalledWith({ version: 3, grund: "Q-A Schritt 1", simulation: "sim-z" });
    expect(live(r)).toMatch(/Zurückgesetzt — neue Version 6/);
  });

  it("netz-steuerung-5 (b) : les nombres disent d'où ils viennent — « berechnet vom Zwilling im Browser, nicht vom Server » (résultat et versions)", async () => {
    const BROWSER = /berechnet vom Zwilling im Browser, nicht vom Server/i;
    const anker = (r, a) => r.finde((k) => k.props["data-anker"] === a).map((k) => r.text(k)).join(" ");
    const { el, r: r0 } = await offen(repoMit());
    expect(anker(r0, "tagesbericht.netz.steuerung.versionen")).toMatch(BROWSER);   // l'historique des versions
    expect(r0.finde((k) => k.props["data-anker"] === "tagesbericht.netz.steuerung.ergebnis")).toEqual([]);   // aucun résultat avant la simulation
    let r = await aufklappen(el, r0, "Abläufe und Schritte");
    wahl(r, "stufe-schritt-arbeitsunfall#1").props.onChange({ target: { value: "3" } });
    r = zeichnen(el);
    r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Q-A Schritt 1" } });
    r = zeichnen(el);
    await geste(r, "simulieren")[0].props.onClick();
    r = zeichnen(el);
    expect(anker(r, "tagesbericht.netz.steuerung.ergebnis")).toMatch(BROWSER);   // près du résultat de simulation
    expect(r.finde((k) => k.props["data-steuerung-herkunft"]).map((k) => k.props["data-steuerung-herkunft"])).toEqual(["ergebnis", "bericht", "versionen"]);   // M9 (01.12) netz-simulationsbericht : le rapport jours × rôles porte sa propre phrase, imprimable (hier : ["ergebnis", "versionen"])
    // historique vide : pas de phrase
    zuruecksetzen();
    const { r: r2 } = await offen(repoMit({ versionen: async () => ({ version: 1, mit_momentaufnahme: false, liste: [] }) }));
    expect(anker(r2, "tagesbericht.netz.steuerung.versionen")).not.toMatch(BROWSER);
  });
});

// M9 (01.12) netz-steuerung-5 : le PT409 « Stand des Netzes … geändert » (empreinte, 003400) a son propre texte ;
// il était testé APRÈS le PT409 générique et jamais atteint (hier : toujours STEUERUNG_TEXT.konflikt).
import { steuerungFehler, STEUERUNG_TEXT } from "../netzSteuerung.js";
describe("NETZ · Steuerung — erreurs du serveur", () => {
  it("PT409 « Stand des Netzes » → stand_neu (recharger) ; PT409 générique → konflikt", () => {
    expect(steuerungFehler({ code: "PT409", fehler: "Stand des Netzes hat sich geändert" })).toMatchObject({ text: STEUERUNG_TEXT.stand_neu, neuLaden: true });
    expect(steuerungFehler({ code: "PT409", fehler: "Version veraltet" })).toMatchObject({ text: STEUERUNG_TEXT.konflikt, neuLaden: true });
    expect(STEUERUNG_TEXT.stand_neu).not.toBe(STEUERUNG_TEXT.konflikt);
  });
});
