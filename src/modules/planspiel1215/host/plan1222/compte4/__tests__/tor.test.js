import { describe, it, expect, vi } from "vitest";
import { compte4Anlegen, LOTS } from "../tor.js";

const ruhig = () => new Promise((r) => setTimeout(r, 0));

describe("compte 4 : branchement commun", () => {
  it("clé AUS : rien n'est chargé, app est le même objet", async () => {
    const laden = vi.fn(), app = Object.freeze({});
    expect(compte4Anlegen(app, { lots: [{ an: () => false, laden }, { an: () => "an", laden }] })).toBe(app);
    await ruhig(); expect(laden).not.toHaveBeenCalled();
  });
  it("clé AN : montieren reçoit app", async () => {
    const montieren = vi.fn(), app = {};
    expect(compte4Anlegen(app, { lots: [{ an: () => true, laden: async () => ({ montieren }) }] })).toBe(app);
    await ruhig(); expect(montieren).toHaveBeenCalledWith(app);
  });
  it("un paquet en erreur n'arrête pas les autres", async () => {
    const fehler = vi.spyOn(console, "error").mockImplementation(() => {}), montieren = vi.fn();
    compte4Anlegen({}, { lots: [
      { an: () => { throw new Error("a"); }, laden: vi.fn() },
      { an: () => true, laden: () => Promise.reject(new Error("b")) },
      { an: () => true, laden: async () => ({ montieren: () => { throw new Error("c"); } }) },
      { an: () => true, laden: async () => ({ montieren }) }] });
    await ruhig(); expect(montieren).toHaveBeenCalledTimes(1); expect(fehler).toHaveBeenCalledTimes(3); fehler.mockRestore();
  });
  it("sans app : rien", () => { expect(compte4Anlegen(null)).toBe(null); });
  it("chaque paquet posé a la bonne forme", () => { for (const l of LOTS) { expect(typeof l.an).toBe("function"); expect(typeof l.laden).toBe("function"); } });
});
