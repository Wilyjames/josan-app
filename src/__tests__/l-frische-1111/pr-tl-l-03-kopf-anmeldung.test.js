// PR-tl-l-03 (M2.p-tl-l) — à la connexion, la tête de state:dokumente est lue 3 fois DE SUITE (ablage.js dokumenteZaehlen,
// planFolger.js, kopfStand.js) : le partage en vol (a/l-storage d5986d3422) ne couvre pas des appels en série.
// ALLUMÉ (lesen:frische_15s) : 1 lecture. ÉTEINT : 3, comme avant.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
let an = false;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => an && d === "lesen:frische_15s" }));
let echtesFenster, koepfe, m;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
  koepfe = 0; echtesFenster = globalThis.window;
  globalThis.window = { storage: { async get() { return null; }, async set() { return { version: 8 }; },
    async kopf() { koepfe++; await new Promise((r) => setTimeout(r, 5)); return { da: true, version: 7, am: "t" }; } } };
  m = await import("../../lib/storage.js"); m.setDemo(false); m.kontoWerteVergessen();
});
afterEach(() => { an = false; globalThis.window = echtesFenster; vi.useRealTimers(); });
const drei = async () => { const a = await m.sKopf("state:dokumente"); const b = await m.sKopf("state:dokumente"); const c = await m.sKopf("state:dokumente"); return [a, b, c]; };
describe("PR-tl-l-03 — la tête de state:dokumente, 3 lecteurs en série à la connexion", () => {
  it("ALLUMÉ : 1 lecture, mêmes réponses, chacun sa copie", async () => {
    an = true;
    const [a, b, c] = await drei();
    expect({ koepfe, a, gleich: b.v === 7 && c.v === 7, kopie: a !== b && b !== c }).toEqual({ koepfe: 1, a: { key: "state:dokumente", da: true, v: 7, am: "t" }, gleich: true, kopie: true });
  });
  it("ÉTEINT : 3 lectures, comme avant", async () => {
    await drei();
    expect(koepfe).toBe(3);
  });
  it("ALLUMÉ : une autre clé (file:*) n'est pas gardée", async () => {
    an = true;
    await m.sKopf("file:x"); await m.sKopf("file:x");
    expect(koepfe).toBe(2);
  });
  it("ALLUMÉ : « je ne sais pas » (null) n'est pas gardé", async () => {
    an = true;
    globalThis.window.storage.kopf = async () => { koepfe++; return null; };
    await m.sKopf("state:dokumente"); await m.sKopf("state:dokumente");
    expect(koepfe).toBe(2);
  });
});
