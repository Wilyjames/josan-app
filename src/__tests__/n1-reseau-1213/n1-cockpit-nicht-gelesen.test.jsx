// ============================================================
//  N1 (13.12.2026, lot réseau) — LE COCKPIT DU NETZ : une lecture en panne n'est jamais « Alles erledigt ».
//  Avant : si netz_vorschlaege / netz_leitung_lesen tombaient (réseau, serveur), « Wartet auf dich » disait
//  « Alles erledigt 🎉 » et « 0 » — seule une carte « Ein Teil konnte nicht geladen werden » plus bas le contredisait.
//  ① cockpitSicht : gelesen.warten / gelesen.laufen suivent les lectures tombées ;
//  ② rendu : propositions illisibles → « Nicht gelesen … », « Erneut laden », le chiffre « – », jamais « Alles erledigt » ;
//     lues et vides → « Alles erledigt », comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../../modules/tagesbericht/components/NetzCockpit.jsx";
import { cockpitSicht, COCKPIT_TEXT } from "../../modules/tagesbericht/netzCockpit.js";
import { M, F, LEITUNG } from "../../modules/tagesbericht/__tests__/_netz-cockpit-daten.js";

beforeEach(() => zuruecksetzen());
afterEach(() => abbauen());

describe("N1 · Cockpit : « nicht gelesen » n'est pas « Alles erledigt »", () => {
  it("① cockpitSicht : gelesen suit les lectures tombées", () => {
    expect(cockpitSicht({ fehler: [] }).gelesen).toEqual({ warten: true, laufen: true });
    expect(cockpitSicht({ fehler: ["vorschlaege"] }).gelesen.warten).toBe(false);
    expect(cockpitSicht({ fehler: ["leitung"] }).gelesen.warten).toBe(false);
    expect(cockpitSicht({ fehler: ["laufend"] }).gelesen).toEqual({ warten: true, laufen: false });
  });

  it("② propositions et décisions illisibles : « Nicht gelesen », « Erneut laden », « – » ; jamais « Alles erledigt »", async () => {
    const netzRepo = { lesen: vi.fn(async () => ({ fehler: "Keine Verbindung", code: null })) };
    const leitungRepo = { lesen: vi.fn(async () => { throw new Error("Failed to fetch"); }) };
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: { netz: true, leitung: true }, netzRepo, leitungRepo });
    zeichnen(el); await ruhe();
    const r = zeichnen(el);
    const text = r.allesText();
    expect(netzRepo.lesen).toHaveBeenCalledTimes(1);
    expect(text).toContain(COCKPIT_TEXT.warten_nicht_gelesen);
    expect(text).toContain("Erneut laden");
    expect(text).not.toContain("Alles erledigt");
    expect(text).toContain("Wartet auf dich: –");
    expect(text).not.toMatch(/Keine Verbindung|Failed to fetch|undefined|NaN/);
  });

  it("② lecture partielle : ce qui est lu est montré (pas de « Nicht gelesen » plein écran), la carte « Erneut laden » le dit", async () => {
    const netzRepo = { lesen: vi.fn(async () => ({ fehler: "Keine Verbindung", code: null })) };
    const leitungRepo = { lesen: vi.fn(async () => LEITUNG) };
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: { netz: true, leitung: true }, netzRepo, leitungRepo });
    zeichnen(el); await ruhe();
    const text = zeichnen(el).allesText();
    expect(text).not.toContain("Alles erledigt");
    expect(text).toContain("Ein Teil konnte nicht geladen werden");
  });

  it("② lues et vides : « Alles erledigt », comme avant", async () => {
    const netzRepo = { lesen: vi.fn(async () => []) };
    const leitungRepo = { lesen: vi.fn(async () => ({ ...LEITUNG, offen: [] })) };
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: { netz: true, leitung: true }, netzRepo, leitungRepo });
    zeichnen(el); await ruhe();
    const text = zeichnen(el).allesText();
    expect(text).toContain("Alles erledigt");
    expect(text).not.toContain(COCKPIT_TEXT.warten_nicht_gelesen);
  });
});
