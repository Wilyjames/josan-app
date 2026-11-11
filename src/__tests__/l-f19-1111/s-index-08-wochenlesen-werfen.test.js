// ============================================================
//  S-INDEX-08 (M2.s-index → A.l-f19) — planung.js `wochenLesen` AVALAIT
//  l'échec d'une semaine en `null`. Le filet de 120 s (App.jsx, A.u-app2) a
//  besoin que l'échec REMONTE pour ne pas avancer `indexStand`.
//  ROUGE avant : `{ werfen: true }` rend [w, null] au lieu de lever.
//  VERT après : avec `werfen`, la première erreur remonte ; sans, rien ne change.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));
import * as P from "../../data/repositories/planung.js";

const W = { tag: "a", blocks: [] };
afterEach(() => vi.restoreAllMocks());
function lesbar() {
  return vi.spyOn(P.planungRepository, "readWeek").mockImplementation(async (t) => {
    if (t === "b") throw Object.assign(new Error("Die Woche b konnte nicht gelesen werden"), { planLesungGefallen: true });
    return { ...W, tag: t };
  });
}

describe("S-INDEX-08 · wochenLesen({ werfen })", () => {
  it("① sans option : la semaine illisible rend null (appelants actuels inchangés)", async () => {
    lesbar();
    const r = await P.wochenLesen(["a", "b"]);
    expect(r.map((w) => w && w.tag)).toEqual(["a", null]);
  });
  it("② werfen:true : l'échec remonte", async () => {
    lesbar();
    await expect(P.wochenLesen(["a", "b"], { basis: false, werfen: true })).rejects.toThrow(/Woche b/);
  });
  it("③ werfen:true sans échec : même rendu", async () => {
    lesbar();
    const r = await P.wochenLesen(["a", "c"], { basis: false, werfen: true });
    expect(r.map((w) => w && w.tag)).toEqual(["a", "c"]);
  });
});
