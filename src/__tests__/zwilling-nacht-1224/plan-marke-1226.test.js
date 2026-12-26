// L'empreinte d'un plan que le prix a choisi garde les deux plans : avec les montants, et sans, pour qui n'a pas le droit de les voir. La base accepte seize signes au plus.
import { describe, it, expect } from "vitest";
import { planMarke, gleicherPlan, kurz } from "../../modules/zwillingNacht/merken.js";
describe("planMarke", () => {
  const nacht = planMarke({ abdruck: "A", abdruckOhne: "B" });
  it("tient dans la forme de la base", () => { expect(nacht).toMatch(/^[0-9a-z]{14}$/); expect(planMarke({ abdruck: "A" })).toBe(kurz("A")); expect(planMarke({ abdruck: "A", abdruckOhne: "A" })).toBe(kurz("A")); });
  it("avec ou sans le droit aux montants, le même plan est reconnu ; un autre ne l'est pas", () => {
    expect(gleicherPlan(nacht, { abdruck: "A", abdruckOhne: "B" })).toBe(true); expect(gleicherPlan(nacht, { abdruck: "B" })).toBe(true); expect(gleicherPlan(nacht, { abdruck: "C" })).toBe(false);
    expect(gleicherPlan(kurz("A"), { abdruck: "A" })).toBe(true); expect(gleicherPlan(kurz("A"), { abdruck: "B" })).toBe(false); expect(gleicherPlan("", { abdruck: "A" })).toBe(false);
  });
});
