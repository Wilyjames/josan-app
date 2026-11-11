// rev-mateam : depuis mod-mateam 5, un groupe « pas encore lu » montre « Gruppe wird geladen … ». Si le serveur rend null
// (plus membre, groupe archivé), l'écran restait ainsi pour toujours. Une lecture vide est maintenant un échec dit.
import { describe, it, expect } from "vitest";
import { gruppeGelesen } from "../../modules/maTeamB2/useMaGruppe.js";

describe("rev-mateam · groupe lu vide", () => {
  it("null / non-objet → fehler (l'écran dit « Die Gruppe konnte nicht geladen werden. » avec Zurück)", () => {
    expect(gruppeGelesen("g1", null)).toMatchObject({ id: "g1", gruppe: null });
    expect(gruppeGelesen("g1", null).fehler).toBeInstanceOf(Error);
    expect(gruppeGelesen("g1", undefined).fehler).toBeInstanceOf(Error);
  });
  it("un groupe → lu, sans erreur (inchangé)", () => {
    const g = { id: "g1", nachrichten: [] };
    expect(gruppeGelesen("g1", g)).toEqual({ id: "g1", gruppe: g, fehler: null });
  });
});
