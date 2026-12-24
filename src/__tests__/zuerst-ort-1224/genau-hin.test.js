// LOTS-RESTES 24.12.2026 — « Zuerst: … » de la bande d'un écran mène à l'endroit de la chose, jamais au même écran sans rien faire.
import { describe, expect, it } from "vitest";
import { genauHin } from "../../modules/zwillingRegler/etape5/genauHin1224.js";

describe("genauHin", () => {
  const R = { regel: "rechnung_ueberfaellig", sicht: "finanzen", anker: null };
  it("Finanzen, facture en retard : l'onglet « Rechnungen » du LN-Management", () => { const [v, z] = genauHin(R, "finanzen", "chefin"); expect(v).toBe("ln"); expect(z).toMatchObject({ unteransicht: "rechnung" }); });
  it("un autre écran, un endroit déjà nommé, un fait sans règle : comme hier", () => {
    expect(genauHin(R, "lage", "chefin")).toEqual(["finanzen", undefined]); expect(genauHin({ ...R, anker: "x" }, "finanzen", "chefin")).toEqual(["finanzen", { anker: "x" }]);
    expect(genauHin({ sicht: "plan" }, "plan", "chefin")).toEqual(["plan", undefined]); expect(genauHin(null, "plan", "chefin")).toEqual(["plan", undefined]);
  });
  it("un profil qui n'a pas le LN-Management n'y est jamais envoyé", () => { for (const p of ["mitarbeiter", "kraftstoff", ""]) expect(genauHin(R, "finanzen", p)[0]).not.toBe("ln"); });
});
