// 08.11.2026 · KOMM-DESIGN-8 — B6–B9 : placement des menus (showMenu de la palette) et recherche du fil (searchRes).
import { describe, it, expect } from "vitest";
import { menuPlatz, suchTreffer } from "../komm/kommMenue.js";

describe("menuPlatz (showMenu)", () => {
  it("sous l'ancre, aligné à droite", () => {
    expect(menuPlatz({ left: 900, right: 940, top: 80, bottom: 120 }, 220, 160, 1440, 900)).toEqual({ x: 720, y: 124 });
  });
  it("au-dessus de l'ancre s'il n'y a pas la place dessous ; jamais hors de la fenêtre", () => {
    expect(menuPlatz({ left: 300, right: 340, top: 800, bottom: 830 }, 220, 160, 390, 844)).toEqual({ x: 120, y: 636 });
    expect(menuPlatz({ left: 4, right: 30, top: 10, bottom: 40 }, 220, 100, 390, 844).x).toBe(8);
  });
});

describe("suchTreffer (searchRes)", () => {
  const e = [{ tag: "Heute" }, { m: { id: "a", text: "Ab 8 Uhr" } }, { m: { id: "b", text: "nichts" } }, { m: { id: "c", text: "14 UHR", zurueckgezogen: true } },
    { m: { id: "d", text: "", event: { titel: "Uhrenvergleich" } } }];
  it("insensible à la casse, sans les messages retirés, les plus récents d'abord", () => {
    expect(suchTreffer(e, " uhr ").map((m) => m.id)).toEqual(["d", "a"]);
  });
  it("recherche vide = aucun résultat", () => { expect(suchTreffer(e, "  ")).toEqual([]); });
});
