// ============================================================
//  NETZ · Vorschläge — chemin d'erreur d'un geste Ja/Nein (14.12, POSE 2). DONNÉES INVENTÉES.
//  Avant : l'import de fehlerKlartext (N1, 13.12) était caché derrière un « // » de NetzVorschlaege.jsx l.20 ;
//  un geste qui levait une exception avec un message tombait en ReferenceError (fehlerKlartext is not defined).
//  Après : le message clair s'affiche ; une exception sans message → « Nicht gespeichert — bitte erneut versuchen. ».
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { M, F, VORSCHLAEGE, JETZT } from "./_netz-cockpit-daten.js";

beforeEach(() => {
  zuruecksetzen();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } };
  schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" }));
  _bancNetzClientSetzen({ rpc: async () => ({ data: {}, error: null }) });
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

async function nein(fehler) {
  const repo = { lesen: vi.fn(async () => [VORSCHLAEGE[0]]), entscheiden: vi.fn(async () => { throw fehler; }) };
  const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, gesten: {}, repo, start: [VORSCHLAEGE[0]], startStand: {}, jetzt: JETZT, onGestartet: async () => {} });
  let r = zeichnen(el);
  const k = r.finde((x) => x.tag === "button" && x.props["data-geste"] === "verwerfen")[0];
  expect(k, "le bouton « Nein »").toBeTruthy();
  let geworfen = null;
  try { await k.props.onClick(); } catch (e) { geworfen = e; }
  await ruhe(); await ruhe(); r = zeichnen(el);
  return { r, geworfen, repo };
}

describe("NETZ · Vorschläge — un geste qui lève une exception", () => {
  it("message technique → texte clair affiché, aucune ReferenceError", async () => {
    const { r, geworfen, repo } = await nein(new TypeError("Failed to fetch"));
    expect(repo.entscheiden).toHaveBeenCalledTimes(1);
    expect(geworfen).toBe(null);
    expect(r.allesText()).toContain("Keine Verbindung zum Server");
    expect(r.allesText()).not.toMatch(/ReferenceError|is not defined|Failed to fetch/);
  });
  it("exception sans message → « Nicht gespeichert — bitte erneut versuchen. »", async () => {
    const { r, geworfen } = await nein(new Error(""));
    expect(geworfen).toBe(null);
    expect(r.allesText()).toContain("Nicht gespeichert — bitte erneut versuchen.");
  });
});
