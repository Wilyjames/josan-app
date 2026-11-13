// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw) — BANC DE RENDU de verlauf:austritt_satz_maske = "an" (migration 432360).
//  Les deux mondes : verlauf:lohnsatz_maske = "an" (état de prod) et une sortie INVENTÉE avec Stundenlohn 17.5.
//  L'écran masque déjà (lohnMaske.js) : la clé change ce que le SERVEUR envoie. Jugé ici, Verlauf à 390 px :
//  teamleiter et qm : le Stundenlohn est dans les réponses REST sous AUS (témoin), ABSENT sous EIN ;
//  lohn et master : réponses inchangées ; texte de l'écran identique AUS / EIN pour les 4 ; rien de neuf ; 0 sortie.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { laufen, finde, gemeinsam, schluessel } from "./rendu-serveur-hilfe.js";

let aus, ein;
beforeAll(() => { ({ aus, ein } = laufen("austritt")); }, 3600000);

describe("austritt_satz_maske : le monde porte la clé seule (et le masque écran des deux côtés)", () => {
  it("EIN : an ; AUS : absente ; lohnsatz_maske = an des deux côtés", () => {
    schluessel(aus, ein, "verlauf:austritt_satz_maske", "an");
    expect(aus.readFrom["verlauf:lohnsatz_maske"]).toBe("an");
    expect(ein.readFrom["verlauf:lohnsatz_maske"]).toBe("an");
  });
});

describe("austritt_satz_maske : Verlauf à 390 px", () => {
  for (const d of ["teamleiter", "qm", "lohn", "master"]) {
    it(`austritt-${d} : ouvert, propre, 0 appel REST en erreur neuf, 0 sortie, texte identique AUS / EIN`, () => {
      const { e, a } = gemeinsam(aus, ein, "austritt-" + d);
      expect(e.text, `texte du Verlauf (${d})`).toBe(a.text);
    });
  }
  for (const d of ["teamleiter", "qm"]) {
    it(`austritt-${d} : Stundenlohn envoyé sous AUS (témoin), plus envoyé sous EIN`, () => {
      expect(finde(aus, "austritt-" + d).lohnGesehen, "AUS : témoin de la fuite").toBe(true);
      expect(finde(ein, "austritt-" + d).lohnGesehen, "EIN : plus de Stundenlohn dans les réponses").toBe(false);
    });
  }
  for (const d of ["lohn", "master"]) {
    it(`austritt-${d} : réponses inchangées (Stundenlohn présent sous AUS et sous EIN)`, () => {
      expect(finde(aus, "austritt-" + d).lohnGesehen).toBe(true);
      expect(finde(ein, "austritt-" + d).lohnGesehen).toBe(true);
    });
  }
});
