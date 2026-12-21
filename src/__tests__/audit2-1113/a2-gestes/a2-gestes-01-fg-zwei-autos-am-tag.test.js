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
  // ① RÉÉCRIT le 13.11 (OUI écrit de M1, 05:46Z). L'ancien cas disait « le CONDUCTEUR d'une FG confirmée ne peut pas
  //   être Fahrer d'une Fahrt le même jour » ; il contredisait la règle établie du banc vt10f-g4-fahrgemeinschaft ③
  //   (la Fahrt du conducteur d'une FG est « la même voiture », exception G-01), qui l'emporte. Le fait vérifié reste
  //   « une personne, une voiture par jour » : le PASSAGER d'une FG confirmée ne devient pas Fahrer d'une autre voiture.
  it("① le passager d'une FG confirmée ne devient pas Fahrer d'une Fahrt le même jour", async () => {
    await fahrgemeinschaftenRepository.bestaetigen({ datum: TAG, baustelle: "Worms Hbf",
      fahrer: { maId: "ma-a", name: "MA A" }, mitfahrer: [{ maId: "ma-b", name: "MA B" }], plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Bingen",
      fahrerId: "ma-b", fahrerName: "MA B", plaetze: 3 }, "EL")).rejects.toThrow();
  });

  it("② une FG ne se confirme pas avec un passager déjà assis dans une Fahrt du même jour", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Mainz Hbf",
      fahrerId: "ma-c", fahrerName: "MA C", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-d", name: "MA D" }, "EL");
    await expect(fahrgemeinschaftenRepository.bestaetigen({ datum: TAG, baustelle: "Alzey",
      fahrer: { maId: "ma-e", name: "MA E" }, mitfahrer: [{ maId: "ma-d", name: "MA D" }], plaetze: 3 }, "EL"))
      .rejects.toThrow();
  });
});
