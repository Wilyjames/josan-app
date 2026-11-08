// ============================================================
//  LAUF 4 · rappels-push · Relecture m2 (06.11.2026) — LE REPLI SE JOUE.
//  pushAbdeckungLesen (src/modules/notifications/pushAbdeckung.js) rend null,
//  et le client ne montre alors ni carte QR ni chiffre, quand :
//   ① la migration 150350 manque (PostgREST : fonction inconnue, PGRST202) ;
//   ② la RPC rend une réponse sans « eigen » (ou vide) ;
//   ③ l'appel jette (réseau, module) ;
//   ④ l'app tourne en démo : la RPC n'est même pas appelée.
//  Et rend la réponse telle quelle quand elle est bonne.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const rpc = vi.fn();
const laden = async ({ demo = false } = {}) => {
  vi.resetModules();
  vi.doMock("../../lib/storage.js", () => ({ DEMO: demo }));
  vi.doMock("../../supabase.js", () => ({ supabase: { rpc } }));
  return import("../../modules/notifications/pushAbdeckung.js");
};

beforeEach(() => { rpc.mockReset(); });

describe("pushAbdeckungLesen : le repli", () => {
  it("① migration absente (PGRST202) → null", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST202", message: "Could not find the function public.push_abdeckung without parameters" } });
    const { pushAbdeckungLesen } = await laden();
    expect(await pushAbdeckungLesen()).toBeNull();
    expect(rpc).toHaveBeenCalledWith("push_abdeckung");
  });
  it("①bis une erreur l'emporte même si des données l'accompagnent", async () => {
    rpc.mockResolvedValue({ data: { eigen: { geraete: 0, handy: false }, alle: null }, error: { code: "42501", message: "permission denied" } });
    const { pushAbdeckungLesen } = await laden();
    expect(await pushAbdeckungLesen()).toBeNull();
  });
  it("② réponse sans « eigen », vide, ou pas un objet → null", async () => {
    const { pushAbdeckungLesen } = await laden();
    for (const data of [{}, { alle: { konten: 1 } }, null, "x", 42]) {
      rpc.mockResolvedValueOnce({ data, error: null });
      expect(await pushAbdeckungLesen(), JSON.stringify(data)).toBeNull();
    }
  });
  it("③ l'appel jette → null, jamais une exception", async () => {
    rpc.mockRejectedValue(new Error("Failed to fetch"));
    const { pushAbdeckungLesen } = await laden();
    await expect(pushAbdeckungLesen()).resolves.toBeNull();
  });
  it("④ démo → null, sans appel", async () => {
    const { pushAbdeckungLesen } = await laden({ demo: true });
    expect(await pushAbdeckungLesen()).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("bonne réponse → rendue telle quelle", async () => {
    const data = { eigen: { geraete: 0, handy: false }, alle: null };
    rpc.mockResolvedValue({ data, error: null });
    const { pushAbdeckungLesen } = await laden();
    expect(await pushAbdeckungLesen()).toEqual(data);
  });
});
