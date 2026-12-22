// Le plan n'est relu que si le plan ou les réponses ont changé (la ville se redessine toutes les quelques secondes : 2 s de calcul à chaque fois).
import { beforeEach, describe, expect, it, vi } from "vitest";
const Z = vi.hoisted(() => ({ n: 0, zeilen: [] }));
vi.mock("../../../../../zwillingRegler/conceptReste/plan.js", async (o) => ({ ...(await o()), planSchichten: () => { Z.n += 1; return Z.zeilen; } }));
import { zelleAus } from "../quellen1222.js";
import { einsatzWeltGeaendert } from "../../../../../../lib/einsatzWelt.js";
describe("zelleAus", () => {
  beforeEach(() => { Z.n = 0; Z.zeilen = [{ id: "a", sid: "s1", bestaetigt: false }]; });
  it("même plan : une lecture ; réponses ou plan changés : relu, valeur neuve", () => {
    const w = [{}]; expect(zelleAus(w)({ sid: "s1" }).bestaetigt).toBe(false); zelleAus(w)({ sid: "s1" }); expect(Z.n).toBe(1);
    Z.zeilen = [{ id: "a", sid: "s1", bestaetigt: true }]; einsatzWeltGeaendert("probe"); expect(zelleAus(w)({ sid: "s1" }).bestaetigt).toBe(true); expect(Z.n).toBe(2);
    zelleAus([{}])({ sid: "s1" }); expect(Z.n).toBe(3);
  });
});
