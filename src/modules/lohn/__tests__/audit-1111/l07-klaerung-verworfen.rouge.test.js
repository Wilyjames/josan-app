// AUDIT-1111 Lohn · L07 (MINEURE) — src/modules/lohn/klaerung.js:519-524 fragen (et :573-578 antworten) acceptent
// un cas « verworfen » ; geklaert et freigeben le refusent (S166-7). Voisine de PR-gf-c-09 (autre garde).
// ATTENDU : refus « verworfen ». DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { lohnKlaerungRepository } from "../../klaerung.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L07 .rouge · Klärung écartée fermée aux questions", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  it("fragen sur un cas verworfen est refusé", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-10", grund: "unklar" }, "Test A");
    await lohnKlaerungRepository.fallVerwerfen(f.id, "doppelt", "Test A", "master");
    await expect(lohnKlaerungRepository.fragen(f.id, "Wie war das?", "Test A")).rejects.toThrow(/verworfen/);
  });
});
