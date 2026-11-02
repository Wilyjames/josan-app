// La règle qui répare « les ecriture beugent » sans casser la synchronisation.
import { describe, it, expect } from "vitest";
import { uebernehmen } from "../feldEcho.js";

describe("uebernehmen — écho vs frappe", () => {
  it("pendant la frappe : rien n'écrase le champ, même une valeur étrangère", () => {
    expect(uebernehmen({ extern: "Bau", letzteEmission: "Baustelle", hatFokus: true })).toBe(false);
    expect(uebernehmen({ extern: "Kollege", letzteEmission: "Baustelle", hatFokus: true })).toBe(false);
  });

  it("hors focus : notre PROPRE écho est ignoré (pas de re-render inutile)", () => {
    expect(uebernehmen({ extern: "Baustelle", letzteEmission: "Baustelle", hatFokus: false })).toBe(false);
  });

  it("hors focus : la valeur d'un COLLÈGUE est adoptée — la synchro vit", () => {
    expect(uebernehmen({ extern: "Kollege", letzteEmission: "Baustelle", hatFokus: false })).toBe(true);
  });

  it("effacement distant hors focus : adopté aussi (« » est une vraie valeur)", () => {
    expect(uebernehmen({ extern: "", letzteEmission: "Baustelle", hatFokus: false })).toBe(true);
  });
});
