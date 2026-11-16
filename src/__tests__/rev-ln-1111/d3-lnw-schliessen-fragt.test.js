// REV-LN 1111 · D3 — LnwBearbeiten : « Schließen » avec des changements ouverts
// jetait la saisie sans un mot. Désormais la boîte demande ; « Weiter bearbeiten »
// garde la fenêtre (et la saisie) ouverte. Sans changement : on ferme comme avant.
import { describe, it, expect, vi } from "vitest";
import { schliessenMitFrage } from "../../modules/ln/lnwSchliessen.js";

describe("D3 · Schließen avec des modifications ouvertes", () => {
  it("2 changements, « Weiter bearbeiten » → rien n'est fermé", async () => {
    const frage = vi.fn(async () => false), fertig = vi.fn();
    expect(await schliessenMitFrage(2, frage, fertig)).toBe(false);
    expect(frage).toHaveBeenCalledTimes(1);
    expect(frage.mock.calls[0][0].text).toMatch(/^2 Änderungen sind noch nicht gespeichert/);
    expect(fertig).not.toHaveBeenCalled();
  });
  it("1 changement, « Verwerfen und schließen » → fermé", async () => {
    const frage = vi.fn(async () => true), fertig = vi.fn();
    expect(await schliessenMitFrage(1, frage, fertig)).toBe(true);
    expect(frage.mock.calls[0][0].text).toMatch(/^1 Änderung ist noch nicht gespeichert/);
    expect(fertig).toHaveBeenCalledTimes(1);
  });
  it("aucun changement → fermé sans question", async () => {
    const frage = vi.fn(), fertig = vi.fn();
    expect(await schliessenMitFrage(0, frage, fertig)).toBe(true);
    expect(frage).not.toHaveBeenCalled();
    expect(fertig).toHaveBeenCalledTimes(1);
  });
});
