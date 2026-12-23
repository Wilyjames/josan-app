// MA-2 · 23.12.2026 — « Tag nachmelden » und « Reklamieren » : kein Ziel am Server (team_einreichen_ziel), also kein Ruf, der immer 400 gibt.
import { describe, it, expect, vi } from "vitest";
const H = vi.hoisted(() => ({ rpc: null })); vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => H.rpc(...a) } }));
const { teamServer } = await import("../../modules/chat/teamRechte.js");
describe("team_eingang_melden", () => { it("nur für Arten mit Ziel", async () => {
  H.rpc = vi.fn(async () => ({ data: { id: "a" }, error: null })); await teamServer.eingangMelden("a", "nachmeldung", "a"); await teamServer.eingangMelden("a", "reklamation", "a");
  expect(H.rpc).not.toHaveBeenCalled(); await teamServer.eingangMelden("a", "urlaub", "a"); expect(H.rpc).toHaveBeenCalledTimes(1); }); });
