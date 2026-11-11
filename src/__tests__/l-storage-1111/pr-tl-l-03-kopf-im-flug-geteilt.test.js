// PR-tl-l-03 (M2.p-tl-l) — à la connexion, la tête de state:dokumente partait 3 à 5 fois dans la même seconde.
// Une tête déjà en vol se partage ; une fois rendue, l'appel suivant repart au serveur.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
let echtesFenster, koepfe;
beforeEach(() => {
  koepfe = 0; echtesFenster = globalThis.window;
  globalThis.window = { storage: { async get() { return null; }, async set() { return { version: 1 }; },
    async kopf() { koepfe++; await new Promise((r) => setTimeout(r, 10)); return { da: true, version: 7, am: "t" }; } } };
});
afterEach(() => { globalThis.window = echtesFenster; });
describe("PR-tl-l-03 — sKopf partage la lecture en vol", () => {
  it("3 appels simultanés = 1 requête, mêmes réponses (copies) ; un appel après la réponse = 1 requête de plus", async () => {
    const m = await import("../../lib/storage.js?tl03=" + Math.random()); m.setDemo(false);
    const r = await Promise.all([m.sKopf("state:dokumente"), m.sKopf("state:dokumente"), m.sKopf("state:dokumente")]);
    expect({ koepfe, r0: r[0], gleich: r[1].v === 7 && r[2].v === 7, kopie: r[0] !== r[1] }).toEqual({ koepfe: 1, r0: { key: "state:dokumente", da: true, v: 7, am: "t" }, gleich: true, kopie: true });
    await m.sKopf("state:dokumente");
    expect(koepfe).toBe(2);
  });
});
