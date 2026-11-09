// ============================================================
//  AUDIT FONCTIONS 09.11 (B) · « Quelle fehlt : Chat (≈60) » chez l'Administrator,
//  au téléphone (relais KOMM-12 / Wilfrid, demande de A gltn).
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

// ② LE BANDEAU DIT « Chat » UNE FOIS : 60 fils tombés ne font plus « Chat, Chat, … ».
//    Mutant : OfflineLeiste sans quelleTexte (map nu) → ROUGE (lecture de la source).
describe("audit 09.11 · le bandeau « Quelle fehlt » dit chaque source une fois", () => {
  it("60 fils chat:konv:* tombés → un seul texte ; les autres sources gardent leur ordre", async () => {
    const { quelleTexte } = await import("../../../lib/kvLeseRecht.js");
    const { schluesselText } = await import("../../../lib/kollisionsText.js");
    const liste = [...Array.from({ length: 60 }, (_, i) => `chat:konv:f_muster_${i}`), "state:material", "chat:konv:b_x"];
    const texte = quelleTexte(liste, (k) => schluesselText(k).text);
    expect(texte).toHaveLength(2);
    expect(texte[0]).toBe(schluesselText("chat:konv:f_muster_0").text);
    expect(texte[1]).toBe(schluesselText("state:material").text);
  });
  it("OfflineLeiste passe par quelleTexte pour les deux bandeaux", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/quelleTexte\(fehltGeteilt\.lesefehler,/);
    expect(src).toMatch(/quelleTexte\(fehltGeteilt\.eingeschraenkt,/);
    expect(src).not.toMatch(/fehltGeteilt\.(lesefehler|eingeschraenkt)\.map\(/);
  });
});
