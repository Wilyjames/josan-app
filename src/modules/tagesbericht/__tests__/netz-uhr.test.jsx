// ============================================================
//  NETZ · l'horloge VIVANTE de « Vorschläge des Netzes » (M9, 29.11). Front seul.
//  Avant : l'heure était prise une fois au montage (useState sans setter), et la lecture ne la relisait pas —
//  un écran laissé ouvert passé minuit de Berlin ne rangeait jamais une proposition dans « Älter als 14 Tage ».
//   ① écran ouvert : une SEULE minuterie, au prochain minuit de Berlin où une proposition vieillit ; elle repeint ;
//   ② la suivante se pose (plafond d'un jour, la pose se relance) ;
//   ③ une lecture du dépôt relit l'horloge ;
//   ④ `jetzt` (bancs) prime : aucune minuterie ; démonté : la minuterie s'en va ;
//   ⑤ naechsterAltWechsel : minuit de Berlin, aux deux nuits de bascule.
//  Rendu sans DOM : le mini-rendu des bancs mod-1111 (le dépôt n'a ni jsdom ni testing-library). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { welt, zeichnen, zuruecksetzen, abbauen } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { naechsterAltWechsel } from "../netzVorschlaege.js";

const TAG = 86_400_000;
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Aufnehmen", frist_werktage: 0 }] }];
const F = [{ id: "verwaltung", name: "Verwaltung" }];
const am = (id, iso) => ({ id, tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: `arbeitsunfall:${id}`, quelle: "glocke:arbeitsunfall",
  draht_id: "S07", stufe: 1, erstellt_am: iso });
const L = [am("u1", "2026-11-30T23:30:00Z"), am("u2", "2026-12-05T09:00:00Z")];   // jours de Berlin : 01.12 et 05.12
const repoMit = (liste = []) => ({ lesen: vi.fn(async () => liste), entscheiden: vi.fn(async () => ({})), stand: vi.fn(async () => null) });
const altKnopf = (r) => r.anker("tagesbericht.netz.alt").map((k) => r.text(k)).join("");
const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

beforeEach(() => { zuruecksetzen(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-14T22:00:00Z")); });   // 14.12, 23:00 à Berlin
afterEach(() => { abbauen(); vi.useRealTimers(); });

describe("NETZ · horloge vivante (M9)", () => {
  it("① écran ouvert : à minuit de Berlin, « Älter als 14 Tage » se remplit sans relecture", () => {
    const repo = repoMit();
    const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, start: L, startStand: { letzter_lauf: null }, repo });
    let r = zeichnen(el);
    expect(altKnopf(r)).toBe("");
    expect(vi.getTimerCount()).toBe(1);                       // une seule minuterie
    vi.advanceTimersByTime(59 * 60_000);                      // 23:59 à Berlin : rien ne bouge
    expect(welt.schmutzig).toBe(false);
    vi.advanceTimersByTime(2 * 60_000);                       // 15.12, 00:01 à Berlin : la minuterie repeint
    expect(welt.schmutzig).toBe(true);
    r = zeichnen(el);
    expect(altKnopf(r)).toBe("Älter als 14 Tage (1)");
    expect(repo.lesen).not.toHaveBeenCalled();                // sans recharger
    expect(repo.entscheiden).not.toHaveBeenCalled();          // aucun verworfen automatique
    expect(vi.getTimerCount()).toBe(1);                       // la suivante est posée, une seule
  });

  it("② la suivante : u2 (05.12) passe le 19.12 à 00:00 de Berlin, pas avant (plafond d'un jour, la pose se relance)", () => {
    const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, start: L, startStand: { letzter_lauf: null }, repo: repoMit() });
    zeichnen(el);
    vi.advanceTimersByTime(61 * 60_000);                      // 15.12, 00:01
    let r = zeichnen(el);
    expect(altKnopf(r)).toBe("Älter als 14 Tage (1)");
    for (let i = 0; i < 3; i++) { vi.advanceTimersByTime(TAG); expect(welt.schmutzig, `jour ${i}`).toBe(true); r = zeichnen(el); expect(vi.getTimerCount()).toBe(1); }
    expect(altKnopf(r)).toBe("Älter als 14 Tage (1)");        // 18.12, 00:01 : u2 n'a que 13 jours
    vi.advanceTimersByTime(TAG);                              // 19.12, 00:01
    r = zeichnen(el);
    expect(altKnopf(r)).toBe("Älter als 14 Tage (2)");
    expect(vi.getTimerCount()).toBe(0);                       // plus rien à vieillir : aucune minuterie
  });

  it("③ une lecture du dépôt relit l'horloge", async () => {
    const repo = repoMit(L);
    const el = createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, startStand: { letzter_lauf: null }, repo });
    zeichnen(el);                                             // monté le 14.12 à 23:00 ; la lecture part après
    vi.setSystemTime(new Date("2026-12-14T23:30:00Z"));       // 15.12, 00:30 à Berlin, sans qu'aucune minuterie ne tombe
    await flush();
    expect(repo.lesen).toHaveBeenCalledTimes(1);
    const r = zeichnen(el);
    expect(altKnopf(r)).toBe("Älter als 14 Tage (1)");
  });

  it("④ `jetzt` (bancs) prime : aucune minuterie ; démonté, la minuterie s'en va", () => {
    zeichnen(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, start: L, startStand: { letzter_lauf: null }, repo: repoMit(),
      jetzt: Date.parse("2026-12-14T22:00:00Z") }));
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(TAG);
    expect(welt.schmutzig).toBe(false);
    zuruecksetzen();
    zeichnen(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, funktionen: F, start: L, startStand: { letzter_lauf: null }, repo: repoMit() }));
    expect(vi.getTimerCount()).toBe(1);
    abbauen();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("⑤ naechsterAltWechsel : minuit de Berlin du jour + 14, aux deux nuits de bascule", () => {
    const j = (iso) => Date.parse(iso);
    expect(naechsterAltWechsel(L, j("2026-12-14T22:00:00Z"))).toBe(j("2026-12-14T23:00:00Z"));          // 15.12, 00:00 CET
    expect(naechsterAltWechsel([am("o", "2026-10-11T10:00:00Z")], j("2026-10-20T10:00:00Z"))).toBe(j("2026-10-24T22:00:00Z"));   // 25.10, 00:00 CEST
    expect(naechsterAltWechsel([am("o", "2026-10-12T10:00:00Z")], j("2026-10-20T10:00:00Z"))).toBe(j("2026-10-25T23:00:00Z"));   // 26.10, 00:00 CET
    expect(naechsterAltWechsel([am("m", "2026-03-15T10:00:00Z")], j("2026-03-20T10:00:00Z"))).toBe(j("2026-03-28T23:00:00Z"));   // 29.03, 00:00 CET
    expect(naechsterAltWechsel([am("m", "2026-03-16T10:00:00Z")], j("2026-03-20T10:00:00Z"))).toBe(j("2026-03-29T22:00:00Z"));   // 30.03, 00:00 CEST
    expect(naechsterAltWechsel([am("k", "gestern"), am("x", null)], j("2026-12-14T22:00:00Z"))).toBeNull();
    expect(naechsterAltWechsel([am("a", "2026-01-01T00:00:00Z")], j("2026-12-14T22:00:00Z"))).toBeNull();   // déjà alt
  });
});
