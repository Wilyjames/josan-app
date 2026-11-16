// =============================================================================
// EXT-33 · A04 (Audit 26.10), Rest „Backend-Wechsel“ — Entscheid des
// Koordinators 28.10 (#20, Punkt 6) : wechselt ein Wert von `read_from`
// (Relecture toutes les 5 min, ou bascule par System-Health), le cache
// TanStack est vidé et les lectures en vol annulées. Les queryKeys ne portent
// pas le backend : sans cela, une vue pouvait rendre jusqu'à 30 s (staleTime)
// la réponse de l'ANCIENNE source après la bascule d'un domaine.
// Même identité, même RLS : pas de données d'autrui — la question est la
// source, pas les droits. Une relecture SANS changement ne touche à rien.
// =============================================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const stand = { readFrom: { planung: "kv" }, fehler: null };
vi.mock("../supabase.js", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        in: async () => (stand.fehler
          ? { data: null, error: stand.fehler, status: 500 }
          : { data: [{ key: "read_from", value: { ...stand.readFrom } }], error: null, status: 200 }),
      }),
    }),
    functions: {
      invoke: async (_n, { body }) => ({ data: { read_from: { ...stand.readFrom, [body.domain]: body.wert } }, error: null }),
    },
  },
}));

const warte = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

describe("A04 · le cache TanStack suit aussi le BACKEND (read_from)", () => {
  let qc; let bf;
  beforeEach(async () => {
    vi.resetModules();
    vi.useFakeTimers();
    stand.readFrom = { planung: "kv" }; stand.fehler = null;
    globalThis.window = globalThis.window || {};
    window.storage = window.storage || { get: async () => null, set: async () => null };
    qc = await import("../data/queryClient.js");
    bf = await import("../data/backendFlag.js");
    qc.queryClient.clear();
    // gcTime vaut 5 min, comme l'intervalle de relecture : sans observateur,
    // la donnée de banc tomberait au ramasse-miettes et non à la bascule.
    qc.queryClient.setQueryDefaults(["dokumente"], { gcTime: Infinity });
  });
  afterEach(() => { vi.useRealTimers(); });

  const fuellen = () => qc.queryClient.setQueryData(["dokumente"], [{ id: "x" }]);
  const voll = () => qc.queryClient.getQueryData(["dokumente"]) !== undefined;

  it("première lecture : rien n'est vidé", async () => {
    fuellen();
    expect(bf.backendFuer("planung")).toBe("kv");
    await warte();
    expect(voll()).toBe(true);
  });

  it("relecture SANS changement (5 min) : le cache reste", async () => {
    bf.backendFuer("planung"); await warte();
    fuellen();
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000); await warte();
    expect(voll()).toBe(true);
  });

  it("relecture AVEC changement (kv → tables) : cache vidé, lectures annulées", async () => {
    bf.backendFuer("planung"); await warte();
    fuellen();
    const abbruch = vi.spyOn(qc.queryClient, "cancelQueries");
    stand.readFrom = { planung: "tables" };
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000); await warte();
    expect(bf.backendFuer("planung")).toBe("tables");
    expect(voll()).toBe(false);
    expect(abbruch).toHaveBeenCalled();
  });

  it("bascule par System-Health (setzeReadFrom) : cache vidé tout de suite", async () => {
    bf.backendFuer("planung"); await warte();
    fuellen();
    await bf.setzeReadFrom("planung", "tables");
    expect(voll()).toBe(false);
  });

  it("l'ordre des clés ne compte pas comme un changement", async () => {
    stand.readFrom = { planung: "kv", chat: "tables" };
    bf.backendFuer("planung"); await warte();
    fuellen();
    stand.readFrom = { chat: "tables", planung: "kv" };
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000); await warte();
    expect(voll()).toBe(true);
  });
});
