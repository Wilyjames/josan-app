// K-CORR-PREEX-A (20.12.2026) — preuve pour ecrans-172-1217 : V2Selbst passe à vergleichDazu `echtesRpc` (selbst/SelbstFaelle.jsx)
// au lieu de son ancienne fonction en ligne. Les deux chargent LE MÊME module (src/supabase.js), appellent supabase.rpc(n, a) avec
// les MÊMES arguments, rendent `data`, lèvent `error`. Ici : le client est un bouchon (vi.mock), aucune base, aucune paie.
import { describe, it, expect, vi, beforeEach } from "vitest";
import path from "node:path";

const rpc = vi.fn();
vi.mock("../../../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
import { echtesRpc } from "../SelbstFaelle.jsx";

// l'ancienne fonction de V2Selbst.jsx (77ea9e28db), mot pour mot, son import résolu depuis ansicht/
const alt = async (n, a) => { const { supabase } = await import("../../../../../supabase.js"); const { data, error } = await supabase.rpc(n, a); if (error) throw error; return data; };

beforeEach(() => rpc.mockReset());

describe("echtesRpc = l'ancien rpc en ligne de V2Selbst", () => {
  it("même module : ../../../supabase.js depuis ansicht/ et ../../../../supabase.js depuis ansicht/selbst/ sont src/supabase.js", () => {
    const ansicht = path.resolve("src/modules/v2/ansicht");
    expect(path.resolve(ansicht, "../../../supabase.js")).toBe(path.resolve("src/supabase.js"));
    expect(path.resolve(ansicht, "selbst", "../../../../supabase.js")).toBe(path.resolve("src/supabase.js"));
  });
  it("mêmes arguments, même valeur rendue", async () => {
    for (const [n, a] of [["zwilling_katalog_lesen", {}], ["zwilling_autonomie_lesen", {}], ["x", { p: 1 }]]) {
      rpc.mockResolvedValue({ data: { n }, error: null });
      const neu = await echtesRpc(n, a); const v = rpc.mock.calls.at(-1);
      const vorher = await alt(n, a); const w = rpc.mock.calls.at(-1);
      expect(v).toEqual([n, a]); expect(w).toEqual(v); expect(neu).toEqual(vorher);
    }
  });
  it("même erreur levée", async () => {
    const err = { code: "42883", message: "fehlt" };
    rpc.mockResolvedValue({ data: null, error: err });
    await expect(echtesRpc("x", {})).rejects.toBe(err);
    await expect(alt("x", {})).rejects.toBe(err);
  });
});
