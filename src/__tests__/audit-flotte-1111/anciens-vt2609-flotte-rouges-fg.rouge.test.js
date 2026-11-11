// AUDIT-1111 Flotte — anciens constats VT2609 (app-befunde AB-60, AB-98, AB-122, AB-124, AB2-3, AB2-6) ENCORE PRÉSENTS sur 32i. Cas inventés. AB-122 et AB2-6 lisent le source (esquisses à remplacer par un banc de rendu).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY } from "../../modules/fahrgemeinschaft/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
describe("AB2-3 FG §23b", () => {
  it("un profil sans droit fahrgemeinschaft ne termine pas une Fahrgemeinschaft confirmée", async () => {
    const liste = [{ id: "fg1", datum: "2026-11-20", baustelle: "B", status: "Bestätigt", fahrer: { maId: "m1", name: "A" }, mitfahrer: [] }];
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: liste });
    await expect(fahrgemeinschaftenRepository.statusSetzen("fg1", "Beendet", "Lohn", "test", { rolle: "lohn", schreibRechte: null }))
      .rejects.toThrow(/Recht|darf|Berechtigung/i);
  });
});
