// CSS-BUERO 25.12.2026 — « Start » s'ouvre avant le Wochenplan : le calcul fait d'abord lire la semaine ; déjà lue, il ne la relit pas.
import { beforeEach, describe, expect, it, vi } from "vitest";
const Z = vi.hoisted(() => ({ stand: null, stoss: 0, nach: null }));
vi.mock("../../../v2/anschluss/appStand.js", async (o) => ({ ...(await o()), appStand: () => Z.stand }));
vi.mock("../../../v2/anschluss/wocheSelbst1221.js", async (o) => ({ ...(await o()), wocheSelbstAnstossen: async () => { Z.stoss += 1; Z.stand = Z.nach; return !!Z.nach; }, standMitWoche: async () => { if (!Z.stand) { Z.stoss += 1; Z.stand = Z.nach; } return Z.stand; } }));
vi.mock("../../../../lib/v2Zufuhr.js", async (o) => ({ ...(await o()), v2ZusatzLaden: async () => null }));
import { besterPlanRechnen } from "../rechnen.js";
import { eingangHolen } from "../../../zwillingNacht/rechnen.js";
const WOCHE = { weeks: [], sd: null };

describe("Smart ohne geöffneten Wochenplan", () => {
  beforeEach(() => { Z.stand = null; Z.stoss = 0; Z.nach = WOCHE; });
  it("der beste Plan lässt die Woche lesen", async () => { const r = await besterPlanRechnen({}); expect(Z.stoss).toBe(1); expect(r && r.stand).toBe(WOCHE); });
  it("die Ersatzpläne auch", async () => { const r = await eingangHolen({}); expect(Z.stoss).toBe(1); expect(r).not.toBe(null); });
  it("schon gelesen : nicht noch einmal", async () => { Z.stand = WOCHE; await besterPlanRechnen({}); await eingangHolen({}); expect(Z.stoss).toBe(0); });
  it("nicht lesbar : null, kein erfundener Plan", async () => { Z.nach = null; expect(await besterPlanRechnen({})).toBe(null); expect(await eingangHolen({})).toBe(null); });
});
