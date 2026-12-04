// ============================================================
//  NETZ · STEUERUNG EINES SCHRITTS (M10-A9, 04.12 ; lot t8, clé zwilling:schritt_steuerung_1204) — AN : le calcul et la carte.
//  ① le brouillon jugé comme le serveur (Reihenfolge, Endbedingung, Automatik, Einstufung ; Lohn reste Lohn, Geld / Kunde
//    restent protégés, « frei » à confirmer) ; ② le rejeu : même calcul des deux côtés, rien d'appelé ; ③ la carte : repliée
//    sans lecture ; « Simulieren » = pruefen (Reihenfolge / Einstufung) ou simulation_melden (Endbedingung / Automatik), jamais
//    d'écriture ; « Übernehmen » = UN appel ; « Verwerfen » = 0 ; refus en mots ; ④ montée dans la Steuerung sous la clé seulement,
//    après les blocs d'hier. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import SchrittSteuerung from "../components/SchrittSteuerung.jsx";
import { schrittAenderung, schrittRejeu, schrittFehler, schrittVersionZeilen, SCHRITT_TEXT } from "../schrittSteuerung.js";
import { M, VERLAUF } from "./_netz-steuerung-tempo-daten.js";

const ctx = { verlauf: VERLAUF, modelle: M };
const LESEN = { liste: [{ version: 2, art: "anwenden", feld: "ordnung", ablauf_id: "arbeitsunfall", element: "tausch:arbeitsunfall#1~2",
  grund: "Test", geaendert_am: "2026-12-04T10:00:00Z", von_ich: true, gilt: true }], ablaeufe: [], klassen: [] };
const PRUEF = { erlaubt: true, abgelehnt: false, stand: 1, jetzt: { "schritt:arbeitsunfall#1": { schutz: null }, "schritt:arbeitsunfall#2": { schutz: null } },
  dann: { "schritt:arbeitsunfall#1": { schutz: "neu" }, "schritt:arbeitsunfall#2": { schutz: "neu" } } };
const repoMit = (o = {}) => ({ lesen: vi.fn(o.lesen || (async () => LESEN)), pruefen: vi.fn(o.pruefen || (async () => PRUEF)),
  anwenden: vi.fn(o.anwenden || (async () => ({ version: 3 }))), zurueck: vi.fn(o.zurueck || (async () => ({ version: 4 }))) });
const sRepoMit = () => ({ simulationMelden: vi.fn(async () => ({ simulation_id: "sim-9" })), anwenden: vi.fn(async () => ({ version: 5 })) });
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-schritt-geste"] === g)[0] || null;
const wahl = (r, name) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === name)[0] || null;
const feld = (r, f) => r.finde((k) => k.props["data-schritt-feld"] === f)[0] || null;
const setze = (w, v) => w.props.onChange({ target: { value: v, checked: v } });

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("① le brouillon, jugé comme le serveur", () => {
  it("Reihenfolge : deux places existantes, différentes ; le brouillon serveur", () => {
    expect(schrittAenderung({ art: "ordnung", ablaufId: "arbeitsunfall", nr: 1, wert: 2 }, ctx)).toMatchObject({ art: "ordnung",
      server: { art: "ordnung", ablauf_id: "arbeitsunfall", nr: 1, wert: 2 } });
    expect(schrittAenderung({ art: "ordnung", ablaufId: "arbeitsunfall", nr: 1, wert: 1 }, ctx)).toMatchObject({ gleich: true });
    expect(schrittAenderung({ art: "ordnung", ablaufId: "arbeitsunfall", nr: 1, wert: 5 }, ctx).fehler).toBe(SCHRITT_TEXT.unbekannt);
    expect(schrittAenderung({ art: "ordnung", ablaufId: "gibtsnicht", nr: 1, wert: 2 }, ctx).fehler).toBe(SCHRITT_TEXT.unbekannt);
  });
  it("Endbedingung : l'objet schritt_ende ENTIER part (le serveur remplace la clé) ; quelle invalide refusée ; vider = retirer", () => {
    const a = schrittAenderung({ art: "ende", ablaufId: "arbeitsunfall", nr: 2, quelle: "glocke:unfall_gemeldet", wenn: "da" }, ctx);
    expect(a.steuerung).toEqual({ p_werte: { schritt_ende: { "arbeitsunfall#2": { quelle: "glocke:unfall_gemeldet", wenn: "da" } } }, p_stufen: [] });
    expect(schrittAenderung({ art: "ende", ablaufId: "arbeitsunfall", nr: 2, quelle: "kein fakt" }, ctx).fehler).toBe(SCHRITT_TEXT.ungueltig);
    expect(schrittAenderung({ art: "ende", ablaufId: "arbeitsunfall", nr: 2, quelle: "" }, ctx)).toMatchObject({ gleich: true });
    const v = { ...VERLAUF, einstellungen: { ...VERLAUF.einstellungen, werte: { ...VERLAUF.einstellungen.werte, schritt_ende: { "arbeitsunfall#2": { quelle: "glocke:x", wenn: "da" }, "lohn_monat#1": { quelle: "glocke:y" } } } } };
    expect(schrittAenderung({ art: "ende", ablaufId: "arbeitsunfall", nr: 2, quelle: "" }, { verlauf: v, modelle: M }).steuerung.p_werte)
      .toEqual({ schritt_ende: { "lohn_monat#1": { quelle: "glocke:y" } } });
  });
  it("Automatik : une ligne par geste changé ; garde-fou : Kunde ≤ 1, Lohn 0", () => {
    expect(schrittAenderung({ art: "automatik", ablaufId: "arbeitsunfall", nr: 1, stufen: { erinnern: 3, starten: undefined } }, ctx).steuerung.p_stufen)
      .toEqual([{ art: "schritt", element: "arbeitsunfall#1", aktion: "erinnern", stufe: 3 }]);
    expect(schrittAenderung({ art: "automatik", ablaufId: "rechnung_folge", nr: 1, stufen: { erinnern: 2 } }, ctx)).toMatchObject({ abgelehnt: true });
    expect(schrittAenderung({ art: "automatik", ablaufId: "rechnung_folge", nr: 1, stufen: { erinnern: 1 } }, ctx).art).toBe("automatik");
    expect(schrittAenderung({ art: "automatik", ablaufId: "lohn_monat", nr: 1, stufen: { erinnern: 1 } }, ctx)).toMatchObject({ abgelehnt: true });
  });
  it("Einstufung : Lohn reste Lohn, Kunde ne descend pas, « frei » à confirmer", () => {
    expect(schrittAenderung({ art: "einstufung", ablaufId: "lohn_monat", elementArt: "schritt", nr: 1, kategorie: "frei", bestaetigt: true }, ctx))
      .toMatchObject({ abgelehnt: true, fehler: SCHRITT_TEXT.lohn });
    expect(schrittAenderung({ art: "einstufung", ablaufId: "rechnung_folge", elementArt: "ablauf", kategorie: "plan" }, ctx)).toMatchObject({ fehler: SCHRITT_TEXT.geld });
    expect(schrittAenderung({ art: "einstufung", ablaufId: "arbeitsunfall", elementArt: "ablauf", kategorie: "frei" }, ctx)).toMatchObject({ bestaetigen: true });
    expect(schrittAenderung({ art: "einstufung", ablaufId: "arbeitsunfall", elementArt: "ablauf", kategorie: "frei", bestaetigt: true }, ctx).server)
      .toEqual({ art: "einstufung", element_art: "ablauf", element: "arbeitsunfall", kategorie: "frei", bestaetigt: true });
    expect(schrittAenderung({ art: "einstufung", ablaufId: "arbeitsunfall", elementArt: "schritt", nr: 2, kategorie: "person" }, ctx).server)
      .toEqual({ art: "einstufung", element_art: "schritt", element: "arbeitsunfall#2", kategorie: "person" });
  });
  it("erreurs du serveur en mots", () => {
    expect(schrittFehler({ code: "42501" })).toMatchObject({ gesperrt: true, text: SCHRITT_TEXT.kein_recht });
    expect(schrittFehler({ code: "55000", simulation: true }).text).toBe(SCHRITT_TEXT.ohne_simulation);
    expect(schrittFehler({ code: "PT409" })).toMatchObject({ neuLaden: true });
    expect(schrittFehler({ code: "22023", fehler: "Schutz (kunde): Schritt 1 bleibt an seinem Platz" }).text).toMatch(/bleibt an seinem Platz/);
    expect(schrittVersionZeilen(LESEN)[0]).toMatchObject({ version: 2, feld: "Reihenfolge", kannZurueck: true, von: "ich" });
  });
});

describe("② le rejeu (le jumeau, au clic)", () => {
  it("même calcul des deux côtés : sans changement de niveau, rien ne change ; le résumé porte von / stichtag / art", () => {
    const a = schrittAenderung({ art: "ende", ablaufId: "arbeitsunfall", nr: 2, quelle: "glocke:x" }, ctx);
    const r = schrittRejeu(VERLAUF, a);
    expect(r.ergebnis).toMatchObject({ von: "2026-11-02", stichtag: "2026-11-30", art: "ende", gesten_geaendert: 0 });
    expect(r.hinweise).toContain(SCHRITT_TEXT.ende_nicht_nachgespielt);
  });
  it("Reihenfolge : les classes du serveur (dann) passent au côté « après » : les niveaux descendent, jamais ne montent", () => {
    const v = { ...VERLAUF, stufen: [{ art: "ablauf", element: "arbeitsunfall", aktion: "alle", stufe: 3 }], einstellungen: { ...VERLAUF.einstellungen, werte: { ...VERLAUF.einstellungen.werte, stufe_max: 3 } } };
    const a = schrittAenderung({ art: "ordnung", ablaufId: "arbeitsunfall", nr: 1, wert: 2 }, { verlauf: v, modelle: M });
    const r = schrittRejeu(v, a, PRUEF);
    expect(r.stufen.length).toBeGreaterThan(0);
    for (const x of r.stufen) expect(x.neu).toBeLessThan(x.alt);
    expect(r.hinweise).toContain(SCHRITT_TEXT.ordnung_neu);
  });
  it("sans verlauf : « nicht gelesen », jamais un faux résultat", () => {
    expect(schrittRejeu(null, {}).fehler).toBe(SCHRITT_TEXT.nicht_gelesen);
  });
});

async function offen(repo, sRepo = sRepoMit()) {
  const el = createElement(SchrittSteuerung, { verlauf: VERLAUF, modelle: M, repo, steuerungRepo: sRepo, startOffen: true });
  let r = zeichnen(el); await ruhe(); r = zeichnen(el);
  return { el, r, sRepo };
}

describe("③ la carte", () => {
  it("repliée : aucune lecture ; ouverte : une lecture, versions et « Zurücksetzen » là où elle « gilt »", async () => {
    const repo = repoMit();
    const el = createElement(SchrittSteuerung, { verlauf: VERLAUF, modelle: M, repo });
    let r = zeichnen(el); await ruhe();
    expect(repo.lesen).not.toHaveBeenCalled();
    knopf(r, "Schritt steuern").props.onClick();
    r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(repo.lesen).toHaveBeenCalledTimes(1);
    expect(r.allesText()).toMatch(/Version 2 · Reihenfolge · Übernommen · gilt/);
    expect(geste(r, "zuruecksetzen")).not.toBeNull();
  });
  it("Reihenfolge : Simulieren = pruefen seul (0 écriture) ; Übernehmen = UN appel anwenden avec le stand simulé", async () => {
    const repo = repoMit();
    let { el, r } = await offen(repo);
    setze(wahl(r, "schritt-ablauf"), "arbeitsunfall"); r = zeichnen(el);
    setze(wahl(r, "schritt-nr"), "1"); r = zeichnen(el);
    setze(wahl(r, "schritt-platz"), "2"); r = zeichnen(el);
    expect(geste(r, "simulieren").props.disabled).toBe(true);   // pas de motif
    setze(feld(r, "grund"), "Reihenfolge testen"); r = zeichnen(el);
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);   // pas encore simulé
    await geste(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(repo.pruefen).toHaveBeenCalledTimes(1);
    expect(repo.pruefen).toHaveBeenCalledWith({ entwurf: { art: "ordnung", ablauf_id: "arbeitsunfall", nr: 1, wert: 2 } });
    expect(repo.anwenden).not.toHaveBeenCalled();
    expect(r.allesText()).toMatch(/Gesten des Netzes, die sich ändern/);
    await geste(r, "uebernehmen").props.onClick(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(repo.anwenden).toHaveBeenCalledTimes(1);
    const arg = repo.anwenden.mock.calls[0][0];
    expect(arg).toMatchObject({ entwurf: { art: "ordnung", ablauf_id: "arbeitsunfall", nr: 1, wert: 2 }, grund: "Reihenfolge testen", stand: 1 });
    expect(arg.ergebnis).toMatchObject({ art: "ordnung", von: "2026-11-02", stichtag: "2026-11-30" });
    expect(r.allesText()).toMatch(/Übernommen — neue Version 3/);
  });
  it("refus du serveur à la simulation : en mots, aucune écriture ; Verwerfen : 0 appel", async () => {
    const repo = repoMit({ pruefen: async () => ({ erlaubt: false, abgelehnt: true, grund: "Schutz (kunde): Schritt 1 bleibt an seinem Platz — ein Mensch entscheidet", kennwort: "geschuetzt" }) });
    let { el, r } = await offen(repo);
    setze(wahl(r, "schritt-ablauf"), "arbeitsunfall"); r = zeichnen(el);
    setze(wahl(r, "schritt-nr"), "1"); r = zeichnen(el);
    setze(wahl(r, "schritt-platz"), "2"); r = zeichnen(el);
    setze(feld(r, "grund"), "Reihenfolge testen"); r = zeichnen(el);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toMatch(/Abgelehnt: Schutz \(kunde\)/);
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);
    const n = repo.pruefen.mock.calls.length;
    geste(r, "verwerfen").props.onClick(); r = zeichnen(el);
    expect(repo.pruefen.mock.calls.length).toBe(n);
    expect(repo.anwenden).not.toHaveBeenCalled();
    expect(r.allesText()).toMatch(/Verworfen — nichts wurde geändert/);
  });
  it("Endbedingung : simulation_melden de la Steuerung (empreinte du verlauf), puis Übernehmen = UN anwenden de la Steuerung", async () => {
    const repo = repoMit();
    let { el, r, sRepo } = await offen(repo);
    setze(wahl(r, "schritt-ablauf"), "arbeitsunfall"); r = zeichnen(el);
    knopf(r, "Endbedingung").props.onClick(); r = zeichnen(el);
    setze(wahl(r, "schritt-nr"), "2"); r = zeichnen(el);
    setze(feld(r, "quelle"), "glocke:unfall_gemeldet"); r = zeichnen(el);
    setze(feld(r, "grund"), "Ende beobachten"); r = zeichnen(el);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(repo.pruefen).not.toHaveBeenCalled();
    expect(sRepo.simulationMelden).toHaveBeenCalledTimes(1);
    const m = sRepo.simulationMelden.mock.calls[0][0];
    expect(m).toMatchObject({ werte: { schritt_ende: { "arbeitsunfall#2": { quelle: "glocke:unfall_gemeldet", wenn: "da" } } }, stufen: [], version: 4 });
    expect(m.ergebnis).toMatchObject({ verlauf_stand: VERLAUF.stand, verlauf_tage: 28, art: "ende" });
    await geste(r, "uebernehmen").props.onClick(); r = zeichnen(el); await ruhe();
    expect(sRepo.anwenden).toHaveBeenCalledTimes(1);
    expect(sRepo.anwenden.mock.calls[0][0]).toMatchObject({ simulation: "sim-9", grund: "Ende beobachten", version: 4 });
    expect(repo.anwenden).not.toHaveBeenCalled();
  });
  it("Einstufung d'un pas Lohn vers « frei » : refusée au client, aucun appel", async () => {
    const repo = repoMit();
    let { el, r, sRepo } = await offen(repo);
    setze(wahl(r, "schritt-ablauf"), "lohn_monat"); r = zeichnen(el);
    knopf(r, "Einstufung").props.onClick(); r = zeichnen(el);
    setze(wahl(r, "schritt-nr"), "1"); r = zeichnen(el);
    setze(wahl(r, "schritt-kategorie"), "frei"); r = zeichnen(el);
    setze(feld(r, "bestaetigt"), true); r = zeichnen(el);
    setze(feld(r, "grund"), "Lohn frei?"); r = zeichnen(el);
    expect(r.allesText()).toMatch(/Lohn bleibt Lohn/);
    expect(geste(r, "simulieren").props.disabled).toBe(true);
    expect(repo.pruefen).not.toHaveBeenCalled();
    expect(sRepo.simulationMelden).not.toHaveBeenCalled();
  });
  it("rendu serveur replié : un bouton, aucun nom de personne", () => {
    const h = renderToStaticMarkup(createElement(SchrittSteuerung, { verlauf: VERLAUF, modelle: M, repo: repoMit() }));
    expect(h).toMatch(/data-schritt-steuerung/);
    expect(h).toMatch(/Schritt steuern/);
    expect(h).not.toMatch(/Reihenfolge/);
  });
});
