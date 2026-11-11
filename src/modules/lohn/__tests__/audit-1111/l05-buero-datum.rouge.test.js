// AUDIT-1111 Lohn · L05 (MINEURE) — src/modules/lohn/buero.js:410 bearbeiten accepte « 2026-13-05 » (la ligne sort
// de tous les mois) ; :220 eintragen accepte « 2026-02-31 ». Le commentaire l.402-408 dit S161-7 corrigé.
// ATTENDU : refus « Datum ». DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { bueroRepository } from "../../buero.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L05 .rouge · Büro : dates impossibles refusées", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  it("eintragen 2026-02-31 et bearbeiten → 2026-13-05 refusés", async () => {
    await expect(bueroRepository.eintragen({ maId: "ma-l05", datum: "2026-02-31", stunden: 8, akteur: "Test A", clientRequestId: "l05a" })).rejects.toThrow(/Datum/);
    const e = await bueroRepository.eintragen({ maId: "ma-l05", datum: "2026-10-05", stunden: 8, akteur: "Test A", clientRequestId: "l05b" });
    await expect(bueroRepository.bearbeiten({ id: e.id, datum: "2026-13-05", grund: "x", akteur: "Test B", rolle: "lohn" })).rejects.toThrow(/Datum/);
  });
});
