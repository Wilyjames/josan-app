// S5-LAGE (24.12.2026) — la Kette se lit pendant que l'app se construit (vorab1224.js) : seulement si l'ouverture mène à la Lage, une fois, dans le vrai monde.
import { describe, it, expect, vi } from "vitest";
import { fuehrtZurLage, vorabStarten } from "../../modules/zwillingRegler/leitstand/vorab1224.js";
import { leitstandVorab } from "../../modules/zwillingRegler/leitstand/laden.js";

const ort = (pathname, search = "") => ({ pathname, search });
const ruhe = () => new Promise((r) => setTimeout(r, 0));
const start = (o = {}) => { let melden = null; const vorab = vi.fn(async () => null);
  vorabStarten({ hier: () => true, vorab, akteur: (f) => { melden = f; return () => {}; }, poste: () => "", echt: async () => true, tag: () => "2026-12-24", ...o }); return { vorab: o.vorab || vorab, melden: (d) => melden(d ? { drole: d } : null) }; };

describe("où mène l'ouverture", () => {
  it("la Lage par son adresse, ou par le départ d'un poste qui commence par elle", () => {
    expect(fuehrtZurLage("chefin", ort("/lage"))).toBe(true); expect(fuehrtZurLage("chefin", ort("/"))).toBe(true);
    expect(fuehrtZurLage("chefin", ort("/plan"))).toBe(false); expect(fuehrtZurLage("chefin", ort("/", "?ort=x"))).toBe(false); expect(fuehrtZurLage("chefin", null)).toBe(false);
  });
});
describe("la lecture anticipée", () => {
  it("poste déjà connu : une lecture, et une seule même si le poste est redit", async () => {
    const s = start({ poste: () => "chefin" }); s.melden("chefin"); s.melden("lohn"); await ruhe();
    expect(s.vorab.mock.calls).toEqual([["2026-12-24", "chefin"]]);
  });
  it("poste pas encore connu : elle part quand il l'est", async () => { const s = start(); await ruhe(); expect(s.vorab).not.toHaveBeenCalled(); s.melden(null); s.melden("chefin"); await ruhe(); expect(s.vorab).toHaveBeenCalledTimes(1); });
  it("monde de démonstration allumé, ou pas lu, ou lecture tombée : rien", async () => {
    for (const echt of [async () => false, async () => null, async () => { throw new Error("503"); }]) { const s = start({ poste: () => "chefin", echt }); await ruhe(); await ruhe(); expect(s.vorab).not.toHaveBeenCalled(); }
  });
  it("une lecture anticipée qui tombe ne casse rien", async () => { const vorab = vi.fn(async () => { throw new Error("x"); }); start({ poste: () => "chefin", vorab }); await ruhe(); await ruhe(); expect(vorab).toHaveBeenCalledTimes(1); });
  it("autre écran : rien", async () => { const s = start({ poste: () => "chefin", hier: () => false }); await ruhe(); expect(s.vorab).not.toHaveBeenCalled(); });
  it("clé éteinte, ou poste sans la Kette : aucune lecture", async () => {
    const lauf = vi.fn(); for (const d of ["chefin", "lohn", "mitarbeiter", ""]) await leitstandVorab("2026-12-24", d, { lauf }); expect(lauf).not.toHaveBeenCalled();
  });
});
