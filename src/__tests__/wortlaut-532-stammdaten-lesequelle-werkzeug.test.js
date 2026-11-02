// Wortlaut 532, domaine 3 — l'outil de l'interrupteur des fiches refuse ce qu'il doit.
import { describe, it, expect } from "vitest";
import { argumenteFehler, WERTE } from "../../scripts/v10/balayage/stammdaten-lesequelle.mjs";

describe("532 · stammdaten-lesequelle.mjs, sa garde", () => {
  it("les deux valeurs que backendFuer connaît, et rien d'autre", () => {
    expect(WERTE).toEqual(["kv", "tables"]);
    expect(argumenteFehler({ welt: "staging", wert: "dual" })).toMatch(/Wert muss/);
  });
  it("un monde nommé, jamais deviné", () => {
    expect(argumenteFehler({ welt: "prod", wert: "kv" })).toMatch(/Welt muss/);
  });
  it("la production exige sa confirmation pour aller vers la table", () => {
    expect(argumenteFehler({ welt: "staging", wert: "tables", anwenden: true })).toBeNull();
    expect(argumenteFehler({ welt: "production", wert: "tables", anwenden: false })).toBeNull();
    expect(argumenteFehler({ welt: "production", wert: "tables", anwenden: true })).toMatch(/produktion-bestaetigt/);
    expect(argumenteFehler({ welt: "production", wert: "tables", anwenden: true, produktionBestaetigt: true })).toBeNull();
  });
  it("le retour arrière (« kv ») n'est jamais bloqué, même en production", () => {
    expect(argumenteFehler({ welt: "production", wert: "kv", anwenden: true })).toBeNull();
  });
});
