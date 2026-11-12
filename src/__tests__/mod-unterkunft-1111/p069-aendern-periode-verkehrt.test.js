// P069-03 · porte « Ändern » — TRANCHÉ selon la recommandation (délégation de
// le propriétaire du 10.11) : une correction qui laisse le bail inversé se refuse
// avant d'écrire ; une correction qui ne touche pas les dates passe toujours.
import { describe, it, expect } from "vitest";
import { vertragsPeriodeFehler, hausAenderungPatch } from "../../modules/unterkunft/anlegenMitVertrag.js";

const ALT = { name: "Haus A", kostenMonat: 900, vertragsBeginn: "2026-12-01", vertragsEnde: "2027-05-31", notiz: "" };

describe("P069-03 · Ändern : période de bail inversée", () => {
  it("fin déplacée avant le début → refus", () => {
    const patch = hausAenderungPatch(ALT, { ...ALT, vertragsEnde: "2026-11-01" });
    expect(vertragsPeriodeFehler(ALT, patch)).toBe("Vertragsende liegt vor dem Beginn");
  });
  it("début déplacé après la fin, saisi « 01.06.2027 » → refus", () => {
    expect(vertragsPeriodeFehler(ALT, { vertragsBeginn: "01.06.2027" })).toBe("Vertragsende liegt vor dem Beginn");
  });
  it("période juste, fin vidée, ou même jour → passe", () => {
    expect(vertragsPeriodeFehler(ALT, { vertragsEnde: "2027-06-30" })).toBe("");
    expect(vertragsPeriodeFehler(ALT, { vertragsEnde: "" })).toBe("");
    expect(vertragsPeriodeFehler(ALT, { vertragsEnde: "2026-12-01" })).toBe("");
  });
  it("fiche ancienne déjà inversée : corriger la Notiz passe (rien bloqué en silence)", () => {
    const alt = { ...ALT, vertragsEnde: "2026-11-01" };
    expect(vertragsPeriodeFehler(alt, hausAenderungPatch(alt, { ...alt, notiz: "Schlüssel beim Nachbarn" }))).toBe("");
  });
});
