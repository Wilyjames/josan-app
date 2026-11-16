// B3 · KA-<n> (250900) : die Nummer kommt vom Server über kraftstoff_anfrage_nummern_lesen({p_ids}) ; in der Demo / Palette KEIN Serveraufruf ;
// eine Anfrage ohne Nummer behält den Rückfall. Mutant : ohne den Demo-Wächter wäre der Aufruf da → ROT.
import { describe, it, expect, vi, beforeEach } from "vitest";

const rpc = vi.fn();
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));

const { setDemo } = await import("../../../lib/storage.js");
const { anfrageNummernLesen } = await import("../../kraftstoff/repository.js");
const { mitNummern } = await import("../useKaNummern.js");

beforeEach(() => { rpc.mockReset(); setDemo(false); });

describe("KA-Nummer", () => {
  it("echt : ein Aufruf mit p_ids, Ergebnis nach anfrage_id", async () => {
    rpc.mockResolvedValue({ data: [{ anfrage_id: "u1", nummer: "KA-17" }], error: null });
    expect(await anfrageNummernLesen(["u1", "u2", "u1"])).toEqual({ u1: "KA-17" });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("kraftstoff_anfrage_nummern_lesen", { p_ids: ["u1", "u2"] });
  });
  it("Demo / Palette : KEIN Serveraufruf", async () => {
    setDemo(true);
    expect(await anfrageNummernLesen(["u1"])).toEqual({});
    expect(rpc).not.toHaveBeenCalled();
  });
  it("Fehler oder leere Liste : {} ohne Wurf ; keine ids → kein Aufruf", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "x" } });
    expect(await anfrageNummernLesen(["u1"])).toEqual({});
    rpc.mockRejectedValue(new Error("netz"));
    expect(await anfrageNummernLesen(["u1"])).toEqual({});
    rpc.mockReset();
    expect(await anfrageNummernLesen([])).toEqual({});
    expect(rpc).not.toHaveBeenCalled();
  });
  it("mitNummern : setzt die Nummer, behält die vorhandene, lässt die ohne Nummer ohne", () => {
    const r = mitNummern([{ id: "u1" }, { id: "u2", nummer: "KA-124" }, { id: "u3" }], { u1: "KA-17", u2: "KA-99" });
    expect(r.map((a) => a.nummer)).toEqual(["KA-17", "KA-124", undefined]);
  });
  it("MUTANT : ohne den Demo-Wächter ruft die Demo den Server → ROT", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../../kraftstoff/repository.js", import.meta.url), "utf8");
    const waechter = (q) => /\|\| DEMO\) return \{\};/.test(q);
    expect(waechter(src)).toBe(true);
    expect(waechter(src.replace("|| DEMO", ""))).toBe(false);   // der Mutant : Wächter weg → dieser Test (und der Demo-Test oben) wird ROT
  });
});
