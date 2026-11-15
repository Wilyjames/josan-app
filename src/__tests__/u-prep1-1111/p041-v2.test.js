// P041-V2 (PATCHS-APPJSX/P041-V2.md) — Wochen-Übersicht › « Mitarbeiter suchen » : les espaces ne cachent plus personne.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

const z = zeile("grid.rows.filter(r=>");
const suchen = (q, rows = [{ name: "Enno Sandmark" }, { name: "Sverre  Morgental" }, { name: "Jo Berg" }]) =>
  ausfuehren(z + "\nreturn rows;", { grid: { rows }, q }).map((r) => r.name);

describe("A.u-prep1 · P041-V2 — recherche de la Wochen-Übersicht", () => {
  it("espaces seuls : tout le monde reste (comme le champ vide)", () => {
    expect(suchen("  ")).toEqual(suchen(""));
    expect(suchen("  ").length).toBe(3);
  });
  it("espaces autour et espaces doubles : la personne est trouvée", () => {
    expect(suchen(" enno ")).toEqual(["Enno Sandmark"]);
    expect(suchen("Enno  Sandmark")).toEqual(["Enno Sandmark"]);
    expect(suchen("sverre morgental")).toEqual(["Sverre  Morgental"]);
  });
  it("une ligne sans nom ne casse pas l'écran", () => {
    expect(suchen("enno", [{ name: null }, { name: "Enno Sandmark" }])).toEqual(["Enno Sandmark"]);
  });
  it("témoins : la casse est ignorée, un autre nom ne passe pas", () => {
    expect(suchen("SAND")).toEqual(["Enno Sandmark"]);
    expect(suchen("xyz")).toEqual([]);
  });
});
