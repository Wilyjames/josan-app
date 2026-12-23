// 23.12.2026 · K11 — le réseau revient : « réseau mort » est oublié avant que les écouteurs du retour ne lisent. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

let N, capture;
const vorher = globalThis.window;
beforeAll(async () => {
  const w = new EventTarget(), alt = w.addEventListener.bind(w); w.addEventListener = (art, f, o) => { if (art === "online" && capture === undefined) capture = o; return alt(art, f, o); };
  globalThis.window = w; vi.resetModules(); N = await import("../netzTot.js");
});
afterAll(() => { N._netzTotFuerBank(); if (vorher === undefined) delete globalThis.window; else globalThis.window = vorher; });
beforeEach(() => { N._netzTotFuerBank(); N.netzTotSchalterSetzen(() => true); });

describe("netzTot à la fin d'une coupure", () => {
  it("sans « online », la note tient ses 30 s, comme avant", () => { N.netzTotMelden(1000); expect(N.netzTotJetzt(30_999)).toBe(true); expect(N.netzTotJetzt(31_001)).toBe(false); });
  it("« online » l'efface : l'écouteur suivant lit au lieu d'échouer sans partir", () => {
    const gesehen = [], h = () => gesehen.push(N.netzTotJetzt()); window.addEventListener("online", h);
    N.netzTotMelden(); expect(N.netzTotJetzt()).toBe(true);
    window.dispatchEvent(new Event("online")); window.removeEventListener("online", h);
    expect(gesehen).toEqual([false]);
  });
  it("posé en capture : dans le navigateur, avant les écouteurs des autres modules", () => { expect(capture).toBe(true); });
  it("une requête qui tombe après le retour le redit", () => { window.dispatchEvent(new Event("online")); N.netzTotMelden(); expect(N.netzTotJetzt()).toBe(true); });
});
