// AUDIT-1111 Lohn · L08 (MINEURE) — src/modules/lohn/klaerung.js:478 anlegen ouvre un cas dans un mois clos ;
// :711 fallVerwerfen refuse ensuite de l'écarter (le point « Lohn-Klärungen » du mois clos redevient offen).
// ATTENDU : anlegen refuse aussi. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo, sSet } from "../../../../lib/storage.js";
import { lohnKlaerungRepository } from "../../klaerung.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L08 .rouge · pas de cas neuf dans un mois clos", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  it("anlegen dans 2026-10 clos est refusé", async () => {
    await sSet("state:monatsabschluss", { "2026-10": { monat: "2026-10", status: "geschlossen" } });
    await expect(lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-10", grund: "unklar" }, "Test A")).rejects.toThrow(/geschlossen/);
  });
});
