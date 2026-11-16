// F7 — « ich komme » s'écrivait au nom de n'importe qui, et le conducteur recevait « X kommt mit ».
import { describe, it, expect, beforeEach } from "vitest";
import { fahrgemeinschaftenRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { leeren, vorschlag } from "./_welt.js";
beforeEach(leeren);
describe("F7 · la Zusage ne se donne que dans sa propre voiture", () => {
  it("un homme hors équipage est refusé, rien ne s'écrit", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(vorschlag(), "EL");
    await expect(fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { maId: "ma-fremd", name: "Fritz Fremd" }, "Fritz Fremd"))
      .rejects.toThrow(/fährt in dieser Fahrgemeinschaft nicht mit/);
    expect((await fahrgemeinschaftenRepository.liste())[0].empfangen).toBeUndefined();
  });
  it("le passager (par id, ou par son nom seul) et le conducteur confirment toujours", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(vorschlag(), "EL");
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { maId: "ma-b", name: "Bruno Muster" }, "Bruno Muster");
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { maId: "ma-a", name: "Anton Beispiel" }, "Anton Beispiel");
    const nach = (await fahrgemeinschaftenRepository.liste())[0];
    expect(Object.keys(nach.empfangen).sort()).toEqual(["ma-a", "ma-b"]);
    const fg2 = await fahrgemeinschaftenRepository.bestaetigen(vorschlag({ datum: "2026-09-08" }), "EL");
    const r = await fahrgemeinschaftenRepository.empfangBestaetigen(fg2.id, { name: " bruno  muster " }, "Bruno Muster");
    expect(Object.keys(r.empfangen).length).toBe(1);
  });
});
