// Wortlaut 532 — l'outil de l'interrupteur du planning refuse ce qu'il doit.
import { describe, it, expect } from "vitest";
import { argumenteFehler, WERTE } from "../../scripts/v10/balayage/planung-lesequelle.mjs";

describe("532 · planung-lesequelle.mjs, sa garde", () => {
  it("les trois valeurs de M1, et rien d'autre", () => {
    expect(WERTE).toEqual(["kv", "dual", "tables"]);
    expect(argumenteFehler({ welt: "staging", wert: "zeilen" })).toMatch(/Wert muss/);
  });
  it("un monde nommé, jamais deviné", () => {
    expect(argumenteFehler({ welt: "prod", wert: "kv" })).toMatch(/Welt muss/);
  });
  it("le staging se bascule ; la production exige sa confirmation explicite pour écrire", () => {
    expect(argumenteFehler({ welt: "staging", wert: "tables", anwenden: true })).toBeNull();
    expect(argumenteFehler({ welt: "production", wert: "tables", anwenden: false })).toBeNull();
    expect(argumenteFehler({ welt: "production", wert: "tables", anwenden: true })).toMatch(/produktion-bestaetigt/);
    expect(argumenteFehler({ welt: "production", wert: "kv", anwenden: true, produktionBestaetigt: true })).toBeNull();
    expect(argumenteFehler({ welt: "production", wert: "dual", anwenden: true })).toMatch(/produktion-bestaetigt/);
  });
  it("le retour arrière (« kv ») n'est jamais bloqué, même en production", () => {
    expect(argumenteFehler({ welt: "production", wert: "kv", anwenden: true })).toBeNull();
  });
});
