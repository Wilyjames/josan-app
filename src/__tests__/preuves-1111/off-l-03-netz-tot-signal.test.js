// PR-off-l-03 suite (12.11.2026, M2.fautes-app) — src/data/netzTot.js : le signal « réseau mort, onLine vrai ».
// Pur, sans navigateur. Le lecteur de l'interrupteur est posé par backendFlag.js (gardé sur l'appareil).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
    key: (i) => Array.from(m.keys())[i] ?? null, get length() { return m.size; } };
}
let onlineDesc;
beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("localStorage", stubLocalStorage());
  onlineDesc = Object.getOwnPropertyDescriptor(globalThis.navigator, "onLine");
  Object.defineProperty(globalThis.navigator, "onLine", { configurable: true, get: () => true });
});
afterEach(() => {
  vi.unstubAllGlobals();
  if (onlineDesc) Object.defineProperty(globalThis.navigator, "onLine", onlineDesc); else delete globalThis.navigator.onLine;
});

describe("netzTot · le signal", () => {
  it("AUS (aucun lecteur) : un rejet ne change rien, ohneNetz = onLine faux seulement", async () => {
    const N = await import("../../data/netzTot.js"); N._netzTotFuerBank();
    N.netzTotMelden(1000);
    expect(N.netzTotJetzt(1001)).toBe(false);
    expect(N.ohneNetz(1001)).toBe(false);
  });
  it("EIN : un rejet → mort ; une réponse l'efface ; la frise vieillit", async () => {
    const N = await import("../../data/netzTot.js"); N._netzTotFuerBank();
    N.netzTotSchalterSetzen((k) => k === N.NETZ_TOT_SCHALTER);
    expect(N.ohneNetz(1000)).toBe(false);
    N.netzTotMelden(1000);
    expect(N.ohneNetz(1001)).toBe(true);
    expect(N.netzTotJetzt(1000 + N.NETZ_TOT_FRIST_MS + 1)).toBe(false);
    N.netzTotMelden(5000); N.netzAntwort();
    expect(N.netzTotJetzt(5001)).toBe(false);
  });
  it("un abandon voulu (AbortError / ABORT_ERR) n'est pas un réseau mort", async () => {
    const N = await import("../../data/netzTot.js");
    expect(N.istNetzRejet(new TypeError("Failed to fetch"))).toBe(true);
    expect(N.istNetzRejet(Object.assign(new Error("x"), { name: "AbortError" }))).toBe(false);
    expect(N.istNetzRejet(Object.assign(new Error("x"), { code: "ABORT_ERR" }))).toBe(false);
  });
  it("backendFlag pose le lecteur : interrupteur gardé « an » sur l'appareil → EIN ; absent → AUS", async () => {
    localStorage.setItem("v2:schalter_gemerkt", JSON.stringify({ start_wache_netz_tot: "an" }));
    await import("../../data/backendFlag.js");
    const N = await import("../../data/netzTot.js");
    N.netzTotMelden(Date.now());
    expect(N.netzTotJetzt()).toBe(true);
    localStorage.removeItem("v2:schalter_gemerkt");
    expect(N.netzTotJetzt()).toBe(false);
  });
});
