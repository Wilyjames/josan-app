// AUDIT ZEITERFASSUNG · Mineurs (T41 · P1 P17, source coord/zf-mineurs). DONNÉES INVENTÉES.
// ZF-m1 sous read_from["zeit:zf_mineurs"] (AUS par défaut). ZF-m2 (nachweis.js) est porté hors de ce lot.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));   // T41 VERLAUF n°4 : l'interrupteur se lit au lecteur pur
const { abwesenheitUeberschneidung } = await import("../../modules/abwesenheit/logic.js");
const { ZF_MINEURS_SCHALTER, zfMineursAn } = await import("../../modules/zeitbefund/zfMineurs.js");

describe("ZF-m1 · le garde-fou « un jour ne compte jamais deux fois » et la graphie", () => {
  beforeEach(() => { schalter.clear(); schalter.add(ZF_MINEURS_SCHALTER); });
  const da = [{ id: "u1", typ: "urlaub", name: "Anna Muster", maId: "m-1", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" }];
  it("l'interrupteur s'appelle zeit:zf_mineurs", () => { expect(ZF_MINEURS_SCHALTER).toBe("zeit:zf_mineurs"); expect(zfMineursAn()).toBe(true); });
  it("témoin : même graphie → conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", von: "2026-11-18", bis: "2026-11-18" })).not.toBe(null);
  });
  it("double espace (saisie bureau) → conflit aussi", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna  Muster", von: "2026-11-18", bis: "2026-11-18" })).not.toBe(null);
  });
});
