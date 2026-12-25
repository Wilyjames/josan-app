// ============================================================
//  KOLLISIONS-SPUR · CLIENT (29.10.2026, K3-KOLLISION-SPUR ; Koordinator #20
//  6491754570) — lib/kollisionSpur.js et ses deux prises :
//   ① Schalter AUS (défaut) : une collision dans `mitWiederholung` ne laisse
//     rien en mémoire, et AUCUN appel ne part ;
//   ② AN : la clé est retenue, envoyée en UN appel au bout d'une minute, au
//     plus 20 clés par appel, au plus un appel par minute ; une clé en double
//     ne part qu'une fois ;
//   ③ une RPC qui répond `{grund:'kollision'}` (dokument_setzen, supabase.js
//     setTeil ; dokumente_entfernen, storage.js sEntfernen) est retenue aussi ;
//   ④ un envoi qui échoue (rejet, ou exception immédiate) ne bloque ni ne fait
//     tomber l'écriture ;
//   ⑤ backendFlag.js lit `kollision_spur` avec `read_from`, dans la MÊME lecture.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  kollisionSpurSetzen, kollisionMerken, kollisionSpurOffen, kollisionSpurZuruecksetzen, kollisionSpurSenden,
  SPUR_TAKT_MS, SPUR_MAX_JE_AUFRUF,
} from "../../lib/kollisionSpur.js";

const kollision = (key) => { const k = new Error("Kollision: " + key); k.kollision = true; return k; };
/** Un rappel qui se heurte `n` fois puis passe — ce que `mitWiederholung` rejoue. */
const stoesst = (key, n) => { let i = 0; return async () => { if (i++ < n) throw kollision(key); return "ok"; }; };

let storage, aufrufe, echtesStorage;
beforeEach(async () => {
  kollisionSpurZuruecksetzen();
  aufrufe = [];
  echtesStorage = globalThis.window;
  globalThis.window = { storage: {} };
  window.storage = { kollisionZaehlen: async (keys) => { aufrufe.push(keys); return { ok: true }; } };
  storage = await import("../../lib/storage.js?spur=" + Math.random());
});
afterEach(() => { vi.useRealTimers(); kollisionSpurZuruecksetzen(); globalThis.window = echtesStorage; });

describe("Kollisions-Spur · Client", () => {
  it("① AUS (défaut) : la collision ne laisse rien, et aucun appel ne part", async () => {
    await expect(storage.sSeriell("state:dossiers", stoesst("state:dossiers", 2))).resolves.toBe("ok");
    expect(kollisionSpurOffen()).toEqual([]);
    vi.useFakeTimers();
    kollisionMerken("state:dossiers");
    await vi.advanceTimersByTimeAsync(5 * SPUR_TAKT_MS);
    expect(aufrufe).toEqual([]);
  });

  it("② AN : mitWiederholung retient la clé ; un appel groupé après une minute, pas avant", async () => {
    vi.useFakeTimers();
    kollisionSpurSetzen("an");
    const laeufe = Promise.all([storage.sSeriell("state:dossiers", stoesst("state:dossiers", 3)),
      storage.sSeriell("plan:praesenz:2026-W44", stoesst("plan:praesenz:2026-W44", 1))]);
    await vi.advanceTimersByTimeAsync(1000);   // les reprises (25 ms × i) passent
    await expect(laeufe).resolves.toEqual(["ok", "ok"]);
    expect(kollisionSpurOffen().sort()).toEqual(["plan:praesenz:2026-W44", "state:dossiers"]);
    await vi.advanceTimersByTimeAsync(SPUR_TAKT_MS - 1001);
    expect(aufrufe.length).toBe(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(aufrufe.length).toBe(1);
    expect(aufrufe[0].sort()).toEqual(["plan:praesenz:2026-W44", "state:dossiers"]);
    expect(kollisionSpurOffen()).toEqual([]);
  });

  it("② AN : au plus 20 clés par appel, au plus un appel par minute", async () => {
    vi.useFakeTimers();
    kollisionSpurSetzen("an");
    for (let i = 0; i < 25; i++) kollisionMerken("plan:praesenz:2026-W" + i);
    kollisionMerken("plan:praesenz:2026-W0");   // doublon : une seule fois
    await vi.advanceTimersByTimeAsync(SPUR_TAKT_MS - 1);
    expect(aufrufe.length).toBe(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(aufrufe.length).toBe(1);
    expect(aufrufe[0].length).toBe(SPUR_MAX_JE_AUFRUF);
    kollisionMerken("state:dokumente");
    await vi.advanceTimersByTimeAsync(SPUR_TAKT_MS - 1);
    expect(aufrufe.length).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(aufrufe.length).toBe(2);
    expect(aufrufe[1].length).toBe(6);
    await vi.advanceTimersByTimeAsync(10 * SPUR_TAKT_MS);
    expect(aufrufe.length).toBe(2);
  });

  it("② AN puis AUS avant l'envoi : rien ne part", async () => {
    vi.useFakeTimers();
    kollisionSpurSetzen("an");
    kollisionMerken("state:dossiers");
    kollisionSpurSetzen("aus");
    await vi.advanceTimersByTimeAsync(2 * SPUR_TAKT_MS);
    expect(aufrufe).toEqual([]);
  });

  it("③ les réponses RPC {grund:'kollision'} sont retenues (setTeil, sEntfernen)", () => {
    const sb = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
    const st = readFileSync(new URL("../../lib/storage.js", import.meta.url), "utf8");
    expect(sb).toMatch(/data\.grund === "kollision"\) kollisionMerken\(key\)/);
    expect(st).toMatch(/r\.grund==="kollision"\)kollisionMerken\(key\)/);
    expect(sb).toMatch(/kollisionZaehlen = async function kollisionZaehlen\(keys\)/);
    expect(sb).toMatch(/rpc\("kollision_zaehlen", \{ p_keys: keys \}\)/);
  });

  it("④ un envoi qui échoue ne bloque rien : rejet ou exception immédiate", async () => {
    kollisionSpurSetzen("an");
    window.storage = { kollisionZaehlen: () => { throw new Error("netz weg"); } };
    vi.useFakeTimers();
    kollisionMerken("state:dossiers");
    await vi.advanceTimersByTimeAsync(SPUR_TAKT_MS);
    vi.useRealTimers();
    window.storage = { kollisionZaehlen: () => Promise.reject(new Error("500")) };
    await expect(storage.sSeriell("state:dossiers", stoesst("state:dossiers", 2))).resolves.toBe("ok");
    expect(kollisionSpurOffen()).toEqual(["state:dossiers"]);
    expect(() => kollisionSpurSenden()).not.toThrow();   // le rejet est avalé (sinon : unhandled rejection, le banc tombe)
    await new Promise((r) => setTimeout(r, 0));
    await expect(storage.sSeriell("state:dossiers", stoesst("state:dossiers", 1))).resolves.toBe("ok");
    // une collision jusqu'au bout reste la collision d'aujourd'hui (pas avalée, pas changée)
    await expect(storage.sSeriell("state:x", stoesst("state:x", 99), 2)).rejects.toMatchObject({ kollision: true });
  });

  it("④ kollisionMerken ne lève jamais, même sans adaptateur", async () => {
    kollisionSpurSetzen("an");
    window.storage = undefined;
    vi.useFakeTimers();
    expect(() => kollisionMerken("state:dossiers")).not.toThrow();
    expect(() => kollisionMerken(null)).not.toThrow();
    await vi.advanceTimersByTimeAsync(SPUR_TAKT_MS);
    expect(kollisionSpurOffen()).toEqual([]);
  });

  it("⑤ backendFlag lit kollision_spur dans la même lecture que read_from", () => {
    const bf = readFileSync(new URL("../../data/backendFlag.js", import.meta.url), "utf8");
    expect(bf).toMatch(/\.in\("key", \["read_from", "kv_spiegel", "kollision_spur"(, "schreib_quittung")?(, \.\.\.BETRIEBSWERT_KEYS)?\]\)/);   // 30.10 K3-GPT-S03 : + la Schreib-Quittung, même lecture
    expect(bf).toMatch(/kollisionSpurSetzen\(zeile\("kollision_spur"\) \? zeile\("kollision_spur"\)\.value : null\)/);
  });
});
