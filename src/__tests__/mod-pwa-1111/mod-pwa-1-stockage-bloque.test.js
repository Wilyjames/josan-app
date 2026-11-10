// ============================================================
//  11.11.2026 · MOD-PWA 1 — LE STOCKAGE REFUSÉ N'EMPÊCHE RIEN.
//  Safari / Chrome « bloquer tous les cookies », cadre bac-à-sable : LIRE
//  `sessionStorage` lève déjà (SecurityError). Le paramètre par défaut le
//  lisait HORS du try : `vorNeuladenMerken` levait dans l'écouteur de
//  main.jsx APRÈS `neuladungOffen = true` et AVANT `nachDerEingabe` — la
//  nouvelle version n'était plus jamais appliquée ; `updateHinweisZeigen`
//  levait au pied de main.jsx, avant la pose des deux gardes de version.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { vorNeuladenMerken, hinweisNehmen, updateHinweisZeigen, UPDATE_HINWEIS_KEY } from "../../modules/pwa/updateHinweis.js";

const gesperrt = () => Object.defineProperty(globalThis, "sessionStorage", { configurable: true,
  get() { const e = new Error("The operation is insecure."); e.name = "SecurityError"; throw e; } });
const lager = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
const seite = () => { const kinder = []; return { kinder, body: { appendChild: (el) => kinder.push(el) },
  createElement: () => ({ style: {}, attr: {}, setAttribute(k, v) { this.attr[k] = v; }, remove() {} }) }; };

afterEach(() => { delete globalThis.sessionStorage; vi.useRealTimers(); });

describe("MOD-PWA 1 · sessionStorage qui lève à la lecture", () => {
  it("noter le build ne lève pas : l'écouteur de main.jsx arrive jusqu'au rechargement", () => {
    gesperrt();
    expect(() => vorNeuladenMerken("b1")).not.toThrow();
  });
  it("lire la note rend null, la pastille ne vient pas, rien ne lève", () => {
    gesperrt();
    expect(hinweisNehmen()).toBe(null);
    const d = seite();
    expect(updateHinweisZeigen({ d })).toBe(false);
    expect(d.kinder).toEqual([]);
  });
  it("témoin : un stockage sain note, rend une fois, et la pastille vient", () => {
    vi.useFakeTimers();
    const s = lager(), d = seite();
    vorNeuladenMerken("b2", s);
    expect(updateHinweisZeigen({ d, s })).toBe(true);
    expect(d.kinder).toHaveLength(1);
    expect(d.kinder[0].attr.role).toBe("status");
    expect(updateHinweisZeigen({ d, s })).toBe(false);
  });
  it("sans page (pas de body) la note RESTE : elle n'est pas consommée sans être montrée", () => {
    const s = lager();
    vorNeuladenMerken("b3", s);
    expect(updateHinweisZeigen({ d: { body: null }, s })).toBe(false);
    expect(s.m.get(UPDATE_HINWEIS_KEY)).toBe("b3");
  });
});
