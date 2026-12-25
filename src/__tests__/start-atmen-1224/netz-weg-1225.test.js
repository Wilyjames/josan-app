// 25.12.2026 — ordre du Chef : un réseau lent n'affiche rien ; un réseau vraiment coupé, un seul bouton (lib/netzWeg1225.js).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ENDE_MS, netzAntwortet, netzWache, nochmalZeigen } from "../../lib/netzWeg1225.js";
import { stummWartet } from "../../lib/netzStumm1223.js";

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_000_000); });
afterEach(() => vi.useRealTimers());
const wache = (o) => { const l = []; const halt = netzWache((z) => l.push(z), { istOffline: () => false, fragen: async () => true, ...o }); return { l, halt }; };

describe("le bouton du démarrage", () => {
  it("la règle", () => {
    expect(nochmalZeigen({ seit: 30_000 })).toBe(false); expect(nochmalZeigen({ seit: 30_000, antwort: true })).toBe(false); expect(nochmalZeigen({ seit: 9_000, antwort: false })).toBe(true);
    expect(nochmalZeigen({ offlineSeit: 1_000 })).toBe(false); expect(nochmalZeigen({ offlineSeit: 4_000 })).toBe(true); expect(nochmalZeigen({ seit: ENDE_MS, antwort: true })).toBe(true);
  });
  it("lent mais vivant : rien pendant 55 s ; muet : le bouton ; il repart quand le réseau revient", async () => {
    const a = wache({}); await vi.advanceTimersByTimeAsync(55_000); expect(a.l).toEqual([]); a.halt(); await vi.advanceTimersByTimeAsync(5_000);
    let da = false; const b = wache({ fragen: async () => da }); await vi.advanceTimersByTimeAsync(9_000); expect(b.l).toEqual([true]); da = true; await vi.advanceTimersByTimeAsync(11_000); expect(b.l).toEqual([true, false]); b.halt();
  });
  it("hors ligne : quatre secondes, puis le bouton ; un clignotement ne montre rien", async () => {
    let off = true; const a = wache({ istOffline: () => off }); await vi.advanceTimersByTimeAsync(2_000); off = false; await vi.advanceTimersByTimeAsync(2_000); off = true; await vi.advanceTimersByTimeAsync(3_000); expect(a.l).toEqual([]);
    await vi.advanceTimersByTimeAsync(2_000); expect(a.l).toEqual([true]); a.halt();
  });
  it("session, profil, app : une seule attente, l'horloge ne repart pas", async () => {
    const fragen = vi.fn(async () => false); const a = wache({ fragen }); await vi.advanceTimersByTimeAsync(6_000); a.halt(); const b = wache({ fragen }); await vi.advanceTimersByTimeAsync(3_000); expect(b.l).toEqual([true]); b.halt();
  });
  it("la question : un refus du serveur prouve le réseau, le silence non, sans adresse on ne sait pas", async () => {
    expect(await netzAntwortet({ adresse: "https://x.test", hole: async () => ({ status: 401 }) })).toBe(true);
    expect(await netzAntwortet({ adresse: "https://x.test", hole: async () => { throw new TypeError("Failed to fetch"); } })).toBe(false);
    const p = netzAntwortet({ adresse: "https://x.test", hole: () => new Promise(() => {}) }); await vi.advanceTimersByTimeAsync(8_001); expect(await p).toBe(false);
    expect(await netzAntwortet({ adresse: "", hole: async () => ({}) })).toBe(null);
  });
  it("à l'ouverture, une saisie gardée depuis hier n'accuse pas le réseau avant 5 s", () => {
    const alt = [{ grund: "netz", ts: 1 }]; expect(stummWartet(alt, 1_003_000, 1_000_000)).toBe(false); expect(stummWartet(alt, 1_006_000, 1_000_000)).toBe(true);
  });
});
