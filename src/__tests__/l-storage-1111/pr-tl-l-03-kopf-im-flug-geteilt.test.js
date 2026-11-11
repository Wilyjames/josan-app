// PR-tl-l-03 (M2.p-tl-l) — à la connexion, la tête de state:dokumente partait 3 à 5 fois dans la même seconde.
// Une tête déjà en vol se partage ; une fois rendue, l'appel suivant repart au serveur (interrupteur lesen:frische_15s ÉTEINT).
// LOT FRAÎCHEUR (règle de A, 11.11, réécriture déclarée au chef) : ALLUMÉ, un appel après la réponse compte pour 1 requête
// à plus de 15 s ou après une invalidation ; à 15 s au plus, 0.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
let an = false;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => an && d === "lesen:frische_15s" }));
let echtesFenster, koepfe;
beforeEach(() => {
  koepfe = 0; echtesFenster = globalThis.window;
  globalThis.window = { storage: { async get() { return null; }, async set() { return { version: 1 }; },
    async kopf() { koepfe++; await new Promise((r) => setTimeout(r, 10)); return { da: true, version: 7, am: "t" }; } } };
});
afterEach(() => { an = false; globalThis.window = echtesFenster; vi.useRealTimers(); });
describe("PR-tl-l-03 — sKopf partage la lecture en vol", () => {
  it("3 appels simultanés = 1 requête, mêmes réponses (copies) ; ÉTEINT : un appel après la réponse = 1 requête de plus", async () => {
    const m = await import("../../lib/storage.js?tl03=" + Math.random()); m.setDemo(false);
    const r = await Promise.all([m.sKopf("state:dokumente"), m.sKopf("state:dokumente"), m.sKopf("state:dokumente")]);
    expect({ koepfe, r0: r[0], gleich: r[1].v === 7 && r[2].v === 7, kopie: r[0] !== r[1] }).toEqual({ koepfe: 1, r0: { key: "state:dokumente", da: true, v: 7, am: "t" }, gleich: true, kopie: true });
    await m.sKopf("state:dokumente");
    expect(koepfe).toBe(2);
  });
  it("ALLUMÉ (lesen:frische_15s) : 3 simultanés = 1 ; après la réponse à ≤ 15 s = 0 requête ; à plus de 15 s ou après une invalidation (sSet de la clé) = 1 requête", async () => {
    an = true; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
    const m = await import("../../lib/storage.js"); m.setDemo(false); m.kontoWerteVergessen();   // le module unique : frische.js écoute son bus d'écriture
    const r = await Promise.all([m.sKopf("state:dokumente"), m.sKopf("state:dokumente"), m.sKopf("state:dokumente")]);
    expect({ koepfe, r0: r[0], kopie: r[0] !== r[1] }).toEqual({ koepfe: 1, r0: { key: "state:dokumente", da: true, v: 7, am: "t" }, kopie: true });
    vi.setSystemTime(new Date("2026-11-11T10:00:15Z")); await m.sKopf("state:dokumente");
    expect(koepfe).toBe(1);
    vi.setSystemTime(new Date("2026-11-11T10:00:15.001Z")); await m.sKopf("state:dokumente");
    expect(koepfe).toBe(2);
    await m.sSet("state:dokumente", []); await m.sKopf("state:dokumente");
    expect(koepfe).toBe(3);
  });
});
