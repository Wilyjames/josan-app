// 27.10.2026 (Release 3.1) — la bascule du vieux Brett au démarrage ne part que
// d'une session qui peut écrire les Aushänge (ou dont l'acteur n'est pas encore
// connu : la base juge). La porte migriereVomLegacy reste inchangée.
import { describe, it, expect, afterEach } from "vitest";
import { brettMigrationErlaubt } from "../logic.js";
import { setSchreibRechteAktuell, SCHREIB_BEREICHE, ALLE_PROFILE } from "../../../lib/roles.js";

afterEach(() => setSchreibRechteAktuell(null));

describe("brettMigrationErlaubt", () => {
  it("les profils du domaine anschlaege migrent, les autres non", () => {
    for (const d of ALLE_PROFILE)
      expect(brettMigrationErlaubt({ drole: d }), d).toBe(SCHREIB_BEREICHE.anschlaege.standard.includes(d));
  });
  it("le Mitarbeiter ne migre pas ; un acteur inconnu n'est pas jugé ici", () => {
    expect(brettMigrationErlaubt({ drole: "mitarbeiter" })).toBe(false);
    expect(brettMigrationErlaubt(null)).toBe(true);
    expect(brettMigrationErlaubt({ drole: "" })).toBe(true);
  });
  it("la surcharge des Schreibrechte compte", () => {
    expect(brettMigrationErlaubt({ drole: "lohn" })).toBe(false);
    setSchreibRechteAktuell({ anschlaege: ["master", "lohn"] });
    expect(brettMigrationErlaubt({ drole: "lohn" })).toBe(true);
  });
});
