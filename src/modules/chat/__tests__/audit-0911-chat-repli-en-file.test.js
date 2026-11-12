// ============================================================
//  AUDIT FONCTIONS 09.11 (B) · « Quelle fehlt : Chat (≈60) » chez l'Administrator,
//  au téléphone (relais KOMM-12 / le propriétaire, demande de A gltn).
//
//  MÉCANISME : sGetViele lit les fils de chat par lots de 60 clés (VIELE_MAX) en
//  une requête. Si le lot tombe (délai de 30 s, 5xx, porte), le repli `einzeln`
//  relançait les 60 lectures EN MÊME TEMPS : sur un réseau mobile, elles
//  retombaient à leur tour, une « Quelle fehlt » par clé.
//
//  LA RÈGLE : le repli lit en FILE, EINZELN_PARALLEL (6) à la fois au plus, et
//  rend toutes les valeurs. Mutant : remettre `Promise.all(liste.map(...))` → ROUGE.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

describe("audit 09.11 · un lot de chat tombé repart en file", () => {
  it("60 fils, lot tombé : 60 valeurs rendues, jamais plus de 6 lectures à la fois", async () => {
    const daten = new Map(Array.from({ length: 60 }, (_, i) => [`chat:konv:f_muster_${i}`, JSON.stringify({ messages: [{ id: "m" + i }] })]));
    let jetzt = 0, spitze = 0;
    globalThis.window = { storage: {
      VIELE_MAX: 60,
      async get(k) { jetzt++; spitze = Math.max(spitze, jetzt); await new Promise((r) => setTimeout(r, 2)); jetzt--; const v = daten.get(k); return v ? { value: v, version: 1, da: true } : null; },
      async getViele() { throw Object.assign(new Error("Lesen hat nicht geantwortet"), { status: 408 }); },
      async set() { return { version: 2 }; },
    }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
    vi.resetModules();
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const aus = await storage.sGetViele([...daten.keys()], null);
    expect(Object.keys(aus)).toHaveLength(60);
    for (const [k] of daten) expect(aus[k] && aus[k].messages && aus[k].messages.length, k).toBe(1);
    expect(spitze, "lectures simultanées au repli").toBeLessThanOrEqual(storage.EINZELN_PARALLEL);
    expect(storage.EINZELN_PARALLEL).toBe(6);
  });
});
