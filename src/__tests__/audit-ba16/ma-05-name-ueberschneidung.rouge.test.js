// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — FAUTE-MA-05, banc ROUGE, aucun correctif.
//  « Même personne » a deux définitions : gleicherName (lib/format.js:105, celle de
//  la liste du MA, via clean = espaces intérieurs réduits) et la comparaison nue
//  trim().toLowerCase() de abwesenheitUeberschneidung (logic.js:675/683) et de
//  zurueckziehen (repository.js:217-218). Un nom saisi avec un double espace :
//  la liste du MA montre la demande comme la sienne, mais le chevauchement ne
//  la voit pas (deux Urlaub sur les mêmes jours), et le retrait répond « gehört nicht dir ».
//  Pur JS, noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { gleicherName } from "../../lib/format.js";
import { abwesenheitUeberschneidung } from "../../modules/abwesenheit/logic.js";

const ALT = { id: "a1", typ: "urlaub", name: "P-Audit  Anna", status: "genehmigt", von: "2026-12-01", bis: "2026-12-05" };
describe("FAUTE-MA-05 · le chevauchement juge la personne comme la liste du MA", () => {
  it("la liste dit « même personne »", () => { expect(gleicherName(ALT.name, "P-Audit Anna")).toBe(true); });
  it("le chevauchement doit voir l'Urlaub accordé (aujourd'hui : null, la 2e demande passe)", () => {
    expect(abwesenheitUeberschneidung([ALT], { typ: "urlaub", name: "P-Audit Anna", von: "2026-12-02", bis: "2026-12-03" })).not.toBeNull();
  });
});
