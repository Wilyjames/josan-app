import { describe, it, expect } from "vitest";
import { teil } from "../teile/bs_alt.js";
import { kontextNeu } from "../kontext.js";
const mitK = (plan, innenLesen) => { const K = kontextNeu({ jetzt: Date.UTC(2026, 11, 30, 9) }); for (const [n, v] of Object.entries({ BSPLAN: plan, I: { innenLesen }, Q: {}, IQ: {} })) K.werte.set(n, v); return K; };
describe("planspielFassung · direkt · bs_alt", () => {
  it("liest jede leere Baustelle in ihrer letzten Woche; ohne Woche steht sie nicht da", async () => {
    const rufe = [], { BSALT } = await teil.rechne(mitK({ A: "2026-W51", B: null, C: "2026-W40" }, async (ref, o) => { rufe.push([ref.ziel, o.kw, o.heute]); return { art: "innen", modell: { modell1222: { titel: ref.ziel, objekte: [1] } } }; }));
    expect(rufe).toEqual([["A", "2026-W51", "2026-12-30"], ["C", "2026-W40", "2026-12-30"]]); expect(BSALT).toEqual({ A: { kwAlt: "2026-W51", titel: "A", objekte: [1] }, C: { kwAlt: "2026-W40", titel: "C", objekte: [1] } });
  });
  it("eine Lesung, die ausfällt, sagt es an ihrer Baustelle", async () => {
    const { BSALT } = await teil.rechne(mitK({ A: "2026-W51", B: "2026-W50", C: "2026-W49" }, async (ref) => { if (ref.ziel === "A") throw new Error("kein Netz"); return ref.ziel === "B" ? { art: "fehler" } : null; }));
    expect(BSALT).toEqual({ A: { kwAlt: "2026-W51", fehler: "kein Netz" }, B: { kwAlt: "2026-W50", fehler: "fehler" }, C: { kwAlt: "2026-W49", fehler: "nicht gelesen" } });
  });
  it("nichts leer: nichts gelesen", async () => { expect(await teil.rechne(mitK({}, async () => { throw new Error("nie"); }))).toEqual({ BSALT: {} }); });
});
