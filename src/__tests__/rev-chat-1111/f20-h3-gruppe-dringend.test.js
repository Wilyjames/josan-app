// rev-chat-1111 · F20-H3 — gruppenServer.senden n'avait pas de « dringend » alors que le serveur
// (20261108270300, team_gruppe_dringend_senden, Verwalter seul) le sait. 6ᵉ argument : la RPC dédiée ;
// avec citation ou Bestätigung (que cette RPC ne porte pas) → refus 22023, jamais un message ordinaire.
import { describe, it, expect, vi, beforeEach } from "vitest";

const rpc = vi.fn(async () => ({ data: null, error: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
beforeEach(() => rpc.mockClear());

describe("F20-H3 · Dringend dans un groupe Team", () => {
  it("dringend → team_gruppe_dringend_senden, avec les seuls trois arguments du serveur", async () => {
    const { _gruppenRpc } = await import("../../modules/chat/gruppen.js");
    await _gruppenRpc.senden("g-1", "g_x1", "Gleis 3 gesperrt", false, null, true);
    expect(rpc).toHaveBeenCalledWith("team_gruppe_dringend_senden", { p_gruppe: "g-1", p_id: "g_x1", p_text: "Gleis 3 gesperrt" });
  });
  it("sans dringend : rien ne change (team_gruppe_senden / team_gruppe_zitat_senden)", async () => {
    const { _gruppenRpc } = await import("../../modules/chat/gruppen.js");
    await _gruppenRpc.senden("g-1", "g_x2", "Hallo", false);
    await _gruppenRpc.senden("g-1", "g_x3", "Ja", true, "g_x2");
    expect(rpc.mock.calls.map((c) => c[0])).toEqual(["team_gruppe_senden", "team_gruppe_zitat_senden"]);
    expect(rpc.mock.calls[1][1]).toEqual({ p_gruppe: "g-1", p_id: "g_x3", p_text: "Ja", p_zitat: "g_x2", p_bestaetigung: true });
  });
  it("dringend + citation ou Bestätigung → refus 22023, aucun appel", async () => {
    const { _gruppenRpc } = await import("../../modules/chat/gruppen.js");
    await expect(_gruppenRpc.senden("g-1", "g_x4", "x", false, "g_x2", true)).rejects.toMatchObject({ code: "22023" });
    await expect(_gruppenRpc.senden("g-1", "g_x5", "x", true, null, true)).rejects.toMatchObject({ code: "22023" });
    expect(rpc).not.toHaveBeenCalled();
  });
});
