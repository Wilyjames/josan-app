// Le jour d'une Schicht vu par la main : `monday` arrive parfois comme minuit LOCAL en ISO (la veille en UTC, l'hiver comme l'été).
import { describe, it, expect } from "vitest";
import { tagIso } from "../form.js";

describe("hand · tagIso", () => {
  it("un lundi écrit comme jour, ou comme minuit local en ISO, donne le même jour", () => {
    for (const [j, m, t] of [[2026, 11, 21], [2026, 5, 15], [2026, 9, 26]]) {
      const lokal = new Date(j, m, t), jour = `${j}-${String(m + 1).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
      expect(tagIso(lokal.toISOString(), 0)).toBe(jour);
      expect(tagIso(jour, 0)).toBe(jour);
      expect(tagIso(lokal.toISOString(), 3)).toBe(tagIso(jour, 3));
    }
  });
});
