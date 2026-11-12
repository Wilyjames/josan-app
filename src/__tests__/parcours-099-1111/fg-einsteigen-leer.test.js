// ROUGE VOULU : « Einsteigen » sans Mitarbeiter choisi assied un passager VIDE ({maId:null,name:""}) et mange une place — à verdir par la correction dans src/modules/fahrgemeinschaft/repository.js:287
//
// Parcours 099 (Administrator, téléphone 390×844, 11.11.2026) : Fahrgemeinschaften › Fahrten,
// une Fahrt de 4 places ; « + Mitfahrer » → on ne choisit personne → « Einsteigen ».
// Obtenu : toast « Eingestiegen ✓ », la carte montre « 👷 » sans nom, « 2 Platz/Plätze frei »,
// en base `mitfahrer: [..., {"maId":null,"name":""}]`. Attendu : refus « Mitarbeiter wählen. », rien d'écrit.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { freiePlaetze } from "../../modules/fahrgemeinschaft/logic.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("parcours 099 · Fahrgemeinschaft — Einsteigen sans personne", () => {
  it("refuse un passager sans Mitarbeiter et ne prend aucune place", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: "2026-11-11", baustelle: "BÜ Testdorf",
      fahrerName: "Fahrer Test", plaetze: 4 }, "Admin");
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: "", name: "" }, "Admin"))
      .rejects.toThrow(/Mitarbeiter wählen/);
    const [etat] = await fahrgemeinschaftRepository.liste();
    expect(etat.mitfahrer || []).toEqual([]);
    expect(freiePlaetze(etat)).toBe(4);
  });
});
