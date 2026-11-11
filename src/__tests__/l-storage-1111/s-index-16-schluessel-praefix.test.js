// S-INDEX-16 (M2.s-index, relayée par A.l-f12) — part de src/lib/storage.js.
// LE FAIT : `h3AlteTeileLeeren` (src/lib/backup.js:2203) appelle `sGetPraefix("backup:vor_wiederherstellung:g:")`
// et ne lit que `z.key` : toutes les VALEURS des morceaux du filet (une photo entière de la maison) sont
// rapatriées pour rien, après chaque restauration.
// LA PORTE : `sSchluesselPraefix(praefix)` → `{ zeilen: [{ key }], abgeschnitten }` — mêmes gardes et mêmes noms
// de clés (roh) que `sGetPraefix`. Quand l'hôte sait rendre les clés seules (`window.storage.schluesselPraefix`,
// à poser dans src/supabase.js par son propriétaire), aucune valeur ne voyage ; sinon le repli lit comme avant.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const P = "backup:vor_wiederherstellung:g:";
let S, host;
beforeEach(async () => {
  host = { get: vi.fn(async () => null), set: vi.fn(async () => ({ version: 1 })), subscribe: () => () => {}, sitzungBeenden() {} };
  vi.stubGlobal("window", { storage: host });
  const m = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  S = await import("../../lib/storage.js");
  S.setDemo(false); window.storage = host;
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("S-INDEX-16 · lire les clés d'une famille sans rapatrier les valeurs", () => {
  it("① l'hôte sait rendre les clés seules : elles sont rendues triées, AUCUNE valeur n'est lue", async () => {
    host.getPraefix = vi.fn(async () => { throw new Error("ne doit pas être appelée"); });
    host.schluesselPraefix = vi.fn(async () => ({ schluessel: [P + "2", P + "1", "autre:famille", null], abgeschnitten: false }));
    const r = await S.sSchluesselPraefix(P);
    expect(host.schluesselPraefix).toHaveBeenCalledWith(P);
    expect(host.getPraefix).not.toHaveBeenCalled();
    expect(r).toEqual({ zeilen: [{ key: P + "1" }, { key: P + "2" }], abgeschnitten: false });
  });
  it("② la réponse coupée se dit", async () => {
    host.schluesselPraefix = async () => ({ schluessel: [P + "1"], abgeschnitten: true });
    expect((await S.sSchluesselPraefix(P)).abgeschnitten).toBe(true);
  });
  it("③ hôte sans la porte des clés : repli sur la lecture par préfixe d'avant, mêmes clés", async () => {
    host.getPraefix = vi.fn(async () => ({ zeilen: [{ key: P + "1", value: JSON.stringify({ gross: "x".repeat(100) }) }], abgeschnitten: false }));
    const r = await S.sSchluesselPraefix(P);
    expect(host.getPraefix).toHaveBeenCalledTimes(1);
    expect(r).toEqual({ zeilen: [{ key: P + "1" }], abgeschnitten: false });
  });
  it("④ la porte des clés TOMBE : l'erreur remonte (une famille illisible n'est pas une famille vide)", async () => {
    host.schluesselPraefix = async () => { throw new TypeError("Failed to fetch"); };
    await expect(S.sSchluesselPraefix(P)).rejects.toThrow(/Failed to fetch/);
  });
  it("⑤ préfixe vide : refusé, comme sGetPraefix", async () => {
    await expect(S.sSchluesselPraefix("")).rejects.toThrow(/préfixe vide/);
  });
  it("⑥ démo : les clés de la mémoire, sous leur nom roh (sans « demo: »)", async () => {
    S.setDemo(true);
    await S.sSet(P + "1", { a: 1 }); await S.sSet(P + "2", { a: 2 }); await S.sSet("autre", 1);
    const r = await S.sSchluesselPraefix(P);
    expect(r.zeilen.map((z) => z.key)).toEqual([P + "1", P + "2"]);
    expect((await S.sGetPraefix(P)).zeilen.map((z) => z.key), "mêmes noms que sGetPraefix").toEqual(r.zeilen.map((z) => z.key));
  });
});
