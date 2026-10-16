//  S037-6 (HIGH) — « Guten Morgen » deplacait la question a DEMAIN.
//
//  En allemand, « Morgen » est demain ET le matin. `RELATIV` testait le motif
//  de demain avant celui d'aujourd'hui, et sans frontiere de salutation : une
//  politesse ordinaire (« Guten Morgen, wer arbeitet heute? ») rendait la date
//  de demain, et « heute morgen » — ce matin — aussi. L'assistant repondait sur
//  le mauvais jour, sans un mot d'erreur.
import { describe, it, expect } from "vitest";
import { relativesDatum } from "../../../lib/assistent/lesehilfe.js";

//  Un lundi, a midi : aucun bord de jour en cause.
const JETZT = new Date("2026-05-10T12:00:00+02:00");

describe("S037-6 — une salutation n'est pas une date", () => {
  it("« Guten Morgen, wer arbeitet heute? » reste aujourd'hui", () => {
    expect(relativesDatum("Guten Morgen, wer arbeitet heute?", JETZT)).toBe("2026-05-10");
  });

  it("« heute morgen » (ce matin) reste aujourd'hui", () => {
    expect(relativesDatum("heute morgen", JETZT)).toBe("2026-05-10");
  });

  it("« Guten Morgen » seul ne nomme aucun jour", () => {
    expect(relativesDatum("Guten Morgen", JETZT)).toBe(null);
  });

  it("mais « morgen » seul est bien demain", () => {
    expect(relativesDatum("Wer arbeitet morgen?", JETZT)).toBe("2026-05-11");
    expect(relativesDatum("morgen frueh", JETZT)).toBe("2026-05-11");
  });

  it("et uebermorgen passe toujours devant morgen", () => {
    expect(relativesDatum("uebermorgen", JETZT)).toBe("2026-05-12");
    expect(relativesDatum("ubermorgen", JETZT)).toBe("2026-05-12");
  });

  it("les autres langues ne changent pas", () => {
    expect(relativesDatum("qui travaille demain", JETZT)).toBe("2026-05-11");
    expect(relativesDatum("who works today", JETZT)).toBe("2026-05-10");
    expect(relativesDatum("kim bugun calisiyor", JETZT)).toBe("2026-05-10");
  });
});
