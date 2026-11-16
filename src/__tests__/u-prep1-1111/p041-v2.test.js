// P041-V2 (PATCHS-APPJSX/P041-V2.md) — Wochen-Übersicht › « Mitarbeiter suchen » : les espaces ne cachent plus personne.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

const z = zeile("grid.rows.filter(r=>");
const suchen = (q, rows = [{ name: "Dorian Hellmann" }, { name: "Milan  Alder" }, { name: "Jo Berg" }]) =>
  ausfuehren(z + "\nreturn rows;", { grid: { rows }, q }).map((r) => r.name);

describe("A.u-prep1 · P041-V2 — recherche de la Wochen-Übersicht", () => {
  it("espaces seuls : tout le monde reste (comme le champ vide)", () => {
    expect(suchen("  ")).toEqual(suchen(""));
    expect(suchen("  ").length).toBe(3);
  });
  it("espaces autour et espaces doubles : la personne est trouvée", () => {
    expect(suchen(" dorian ")).toEqual(["Dorian Hellmann"]);
    expect(suchen("Dorian  Hellmann")).toEqual(["Dorian Hellmann"]);
    expect(suchen("milan alder")).toEqual(["Milan  Alder"]);
  });
  it("une ligne sans nom ne casse pas l'écran", () => {
    expect(suchen("dorian", [{ name: null }, { name: "Dorian Hellmann" }])).toEqual(["Dorian Hellmann"]);
  });
  it("témoins : la casse est ignorée, un autre nom ne passe pas", () => {
    expect(suchen("HELL")).toEqual(["Dorian Hellmann"]);
    expect(suchen("xyz")).toEqual([]);
  });
});
