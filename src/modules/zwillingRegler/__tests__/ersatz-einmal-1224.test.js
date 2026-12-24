// 24.12.2026 — « Anträge » : la même Schicht, une seule demande de remplaçants.
import { describe, it, expect, vi } from "vitest";
import { einmal, ersatzMerken, ersatzNachWirkung, EINMAL_MS } from "../verhalten/ersatzNachWirkung.js";

describe("zwilling_ersatz_optionen : une fois par Schicht", () => {
  it("en route : partagée ; liste ouverte : la réponse sert ; une autre Schicht : sa propre question", async () => {
    const zu = ersatzMerken(), frage = vi.fn(async () => ({ optionen: [1] }));
    const [a, b] = await Promise.all([einmal("k1", frage), einmal("k1", frage)]); expect(a).toBe(b); await einmal("k1", frage); expect(frage).toHaveBeenCalledTimes(1);
    await einmal("k2", frage); expect(frage).toHaveBeenCalledTimes(2); zu();
  });
  it("page quittée, ou une minute passée : relue ; fermer deux fois ne compte qu'une fois", async () => {
    let t = 0; const uhr = () => t, frage = vi.fn(async () => ({ optionen: [] })), zu = ersatzMerken(), zwei = ersatzMerken();
    await einmal("k", frage, uhr); t = EINMAL_MS - 1; await einmal("k", frage, uhr); expect(frage).toHaveBeenCalledTimes(1);
    t = EINMAL_MS + 1; await einmal("k", frage, uhr); expect(frage).toHaveBeenCalledTimes(2);
    zu(); zu(); await einmal("k", frage, uhr); expect(frage).toHaveBeenCalledTimes(2); zwei(); await einmal("k", frage, uhr); expect(frage).toHaveBeenCalledTimes(3);
    await einmal("k", frage, uhr); expect(frage).toHaveBeenCalledTimes(4);   // aucune liste ouverte : rien n'est gardé
  });
  it("un échec ne se garde pas", async () => {
    const zu = ersatzMerken(), frage = vi.fn().mockResolvedValueOnce({ fehler: true, code: "" }).mockResolvedValue({ optionen: [] });
    expect((await einmal("f", frage)).fehler).toBe(true); expect((await einmal("f", frage)).optionen).toEqual([]); zu();
  });
  it("banc avec sa propre porte : jamais partagé", async () => {
    const rpc = vi.fn(async () => ({ optionen: [] })), z = { tag: "21.12-27.12.26", block: 0, tagnr: 1, pi: 0 }; await ersatzNachWirkung(z, { rpc }); await ersatzNachWirkung(z, { rpc }); expect(rpc).toHaveBeenCalledTimes(2);
  });
});
