// AUDIT2-1113 · A2-gestes-01 (MAJEUR) — banc ROUGE sur ee18deeb2c.
// Un même homme est casé dans DEUX voitures le même jour : les portes `anlegen`
// (Fahrten, state:fahrgemeinschaft) et `bestaetigen` (FG confirmées,
// state:fahrgemeinschaften) ne regardent que leur propre registre.
// (Le sens `einsteigen` est G-01, connu, porteur ba-05 : il n'est PAS testé ici.)
// Vert quand chaque porte refuse l'homme déjà en route ailleurs ce jour-là.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../../../modules/fahrgemeinschaft/repository.js";

const TAG = "2026-11-16";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("A2-gestes-01 · une personne, une voiture par jour, quel que soit le registre", () => {
  it("① le conducteur d'une FG confirmée ne peut pas être Fahrer d'une Fahrt le même jour", async () => {
    await fahrgemeinschaftenRepository.bestaetigen({ datum: TAG, baustelle: "Worms Hbf",
      fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }], plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Bingen",
      fahrerId: "ma-a", fahrerName: "Anton", plaetze: 3 }, "EL")).rejects.toThrow();
  });

  it("② une FG ne se confirme pas avec un passager déjà assis dans une Fahrt du même jour", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Mainz Hbf",
      fahrerId: "ma-c", fahrerName: "Cem", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-d", name: "Dora" }, "EL");
    await expect(fahrgemeinschaftenRepository.bestaetigen({ datum: TAG, baustelle: "Alzey",
      fahrer: { maId: "ma-e", name: "Emil" }, mitfahrer: [{ maId: "ma-d", name: "Dora" }], plaetze: 3 }, "EL"))
      .rejects.toThrow();
  });
});
