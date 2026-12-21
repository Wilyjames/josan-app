// ROUGE VOULU (audit transverse 11.11) : src/modules/assistent/kiFluss.js ~l.107.
// Le « heute » envoyé à l'IA est `(jetzt).toISOString().slice(0,10)` = le jour UTC.
// Entre minuit et 1 h (hiver) / 2 h (été) à Berlin, l'IA reçoit la veille : « morgen »
// est résolu un jour trop tôt. À verdir : le jour de Berlin (berlinTag).
import { describe, it, expect } from "vitest";
import { kiNachdenken } from "../../modules/assistent/kiFluss.js";

describe("T-04 · kiFluss : « heute » est le jour de Berlin", () => {
  it("00:30 le 12.11 à Berlin → heute = 2026-11-12", async () => {
    let opt = null;
    await kiNachdenken({ ki: async (_q, o) => { opt = o; return null; }, q: "Plane X morgen", w0: {}, sprache: "de",
      jetzt: new Date("2026-11-11T23:30:00Z"), gross: false, zaehler: { current: 0 },
      setFaden() {}, setText() {}, setErgebnis() {}, setReiter() {}, stellen() {}, handbuchStatt: () => null });
    expect(opt.heute).toBe("2026-11-12");
  });
});
