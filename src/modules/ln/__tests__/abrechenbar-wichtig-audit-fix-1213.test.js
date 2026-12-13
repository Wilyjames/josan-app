// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 (audit business HAUT 7) — la cloche « LN akzeptiert —
//  abrechenbar » est « wichtig », plus « normal ».
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "ln:abrechenbar_glocke_1130" }));
const { abrechenbarGlocke } = await import("../abrechenbarGlocke.js");

describe("Z1 audit-fix 13.12 — abrechenbar wichtig", () => {
  it("priorité « wichtig »", () => {
    const g = abrechenbarGlocke({ key: "ln-1", title: "Baustelle X", bi: 0, d: 1 }, { weekTag: "w1", datum: "01.12.2026" });
    expect(g).toBeTruthy();
    expect(g.prioritaet).toBe("wichtig");
    expect(g.typ).toBe("ln_abrechenbar");
  });
});
