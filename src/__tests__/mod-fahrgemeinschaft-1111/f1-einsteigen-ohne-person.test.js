// F1 — « Einsteigen » sans personne choisie asseyait un fantôme { maId:null, name:"" }.
import { describe, it, expect, beforeEach } from "vitest";
import { fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { freiePlaetze } from "../../modules/fahrgemeinschaft/logic.js";
import { leeren, TAG, BS } from "./_welt.js";
beforeEach(leeren);
describe("F1 · personne choisi = personne ne monte", () => {
  it("le clic sans choix est refusé, la place reste libre, rien ne s'écrit", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: BS, fahrerId: "ma-a", fahrerName: "Anton Beispiel", plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: "", name: "" }, "EL")).rejects.toThrow(/Mitarbeiter wählen/);
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, {}, "EL")).rejects.toThrow(/Mitarbeiter wählen/);
    const [nach] = await fahrgemeinschaftRepository.liste();
    expect(nach.mitfahrer).toEqual([]);
    expect(freiePlaetze(nach)).toBe(3);
  });
  it("un vrai passager monte toujours — par id, ou par nom seul", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: BS, fahrerId: "ma-a", fahrerName: "Anton Beispiel", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "Bruno Muster" }, "EL");
    const n = await fahrgemeinschaftRepository.einsteigen(f.id, { name: "Cem Probe" }, "EL");
    expect(n.mitfahrer.map((m) => m.name)).toEqual(["Bruno Muster", "Cem Probe"]);
  });
});
