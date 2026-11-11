// AUDIT 1111 · aup-pj-05 — naechsteNachtragNr (projekte/logic.js:483) vaut
// « nombre de Nachträge du projet + 1 », sans regarder les numéros pris.
// Un trou (Nachtrag resté au Papierkorb après la restauration du projet :
// papierkorb/ganz.js « bitte einzeln wiederherstellen ») donne un numéro
// déjà porté — puis deux N-002 quand le premier revient.
import { describe, it, expect } from "vitest";
import { naechsteNachtragNr } from "../../modules/projekte/logic.js";

describe("aup-pj-05 · un numéro de Nachtrag n'est jamais donné deux fois", () => {
  it("N-001 au Papierkorb, N-002 présent : le suivant n'est pas N-002", () => {
    expect(naechsteNachtragNr([{ projektId: "P", nr: "N-002" }], "P")).not.toBe("N-002");
  });
});
