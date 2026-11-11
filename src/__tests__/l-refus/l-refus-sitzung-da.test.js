// ============================================================
//  L-REFUS (11.11.2026) — sitzungsPoll.js : `sitzungDa(auth)`, la garde
//  commune des lecteurs (rechte.js, backendFlag.js, planung.js:131/637).
//  ROUGE AVANT : la fonction n'existe pas.
// ============================================================
import { describe, it, expect } from "vitest";
import * as P from "../../data/sitzungsPoll.js";

describe("L-REFUS · sitzungDa", () => {
  it("existe", () => { expect(typeof P.sitzungDa).toBe("function"); });
  it("sans session → false ; avec → true", async () => {
    expect(await P.sitzungDa({ getSession: async () => ({ data: { session: null } }) })).toBe(false);
    expect(await P.sitzungDa({ getSession: async () => ({ data: { session: { user: { id: "u" } } } }) })).toBe(true);
  });
  it("getSession qui tombe → false (pas de requête sur un doute)", async () => {
    expect(await P.sitzungDa({ getSession: async () => { throw new Error("lock"); } })).toBe(false);
  });
  it("client sans API d'auth (outil, banc) → true, comme avant", async () => {
    expect(await P.sitzungDa(undefined)).toBe(true);
    expect(await P.sitzungDa({})).toBe(true);
  });
});
