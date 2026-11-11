// BA-05 · AB-98 (M2.audit-flotte) : la reprise d'une dette carburant
// (`bewegung_storniert`, émis par le seul Kraftstoff) se lisait « Materialbewegung ».
import { describe, it, expect } from "vitest";
import { aktionLabel } from "../../verlauf/aktionen.js";
describe("AB-98", () => {
  it("bewegung_storniert ne parle pas de Material", () => { expect(aktionLabel("bewegung_storniert")).not.toMatch(/Material/); });
  it("il nomme le compte Kraftstoff", () => { expect(aktionLabel("bewegung_storniert")).toMatch(/Kraftstoff/); });
});
