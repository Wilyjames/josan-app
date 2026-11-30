// VAGUE 3 · F3 (C22, 30.11.2026) — le client ne lit plus la voie team_tausch_* archivée : aucune RPC ne part,
// la forme d'avant ({ sicht, eintraege }) reste, vide. Rouge sur la base : lesen() appelait team_tausch_lesen.
import { describe, it, expect, vi } from "vitest";

const rufe = [];
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name) => { rufe.push(name); return { data: { sicht: "ma", eintraege: [] }, error: null }; } } }));

describe("C22 · tauschRepository.lesen", () => {
  it("rend une lecture vide, sans RPC", async () => {
    const { tauschRepository, tauschFuerDich } = await import("../../modules/anforderungen/tauschRepository.js");
    const l = await tauschRepository.lesen();
    expect(l).toMatchObject({ eintraege: [] });
    expect(tauschFuerDich(l)).toEqual([]);
    expect(rufe).toEqual([]);
    const l2 = await tauschRepository.lesen();
    expect(l2).not.toBe(l);
  });
});
