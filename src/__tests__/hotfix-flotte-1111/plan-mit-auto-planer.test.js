// HOTFIX-FLOTTE 11.11 (A.l-revue-c) — `sonder.plan_mit_auto` : le défaut passe de [kraftstoff] à kraftstoff + les rôles
// qui PLANIFIENT (ceux de `schreiben.plan` : master, chefin, einsatzleiter). Ajout de droit voulu par le propriétaire.
// Rouge avant : le défaut était ["kraftstoff"]. Aucun autre droit du catalogue ne change.
import { describe, it, expect } from "vitest";
import { rechteKatalog } from "../../lib/rechteKatalog.js";

const eintrag = (r) => rechteKatalog().find((e) => e.recht === r);

describe("HOTFIX-FLOTTE · plan_mit_auto pour le planificateur", () => {
  it("le défaut contient kraftstoff et les rôles de planification", () => {
    expect([...eintrag("sonder.plan_mit_auto").standard].sort()).toEqual(["chefin", "einsatzleiter", "kraftstoff", "master"]);
  });
  it("les rôles ajoutés sont exactement ceux qui écrivent le plan", () => {
    const planer = eintrag("schreiben.plan").standard;
    expect(eintrag("sonder.plan_mit_auto").standard.filter((r) => r !== "kraftstoff").sort()).toEqual([...planer].sort());
  });
});
