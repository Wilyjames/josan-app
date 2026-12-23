// 23.12.2026 · K11 — le curseur posé dans un champ ne défait plus ce qu'un collègue vient d'y écrire. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { feldStart, feldSchritt, feldHaelt } from "../geduldigesFeld.js";
const aussen = (z, wert, halt = feldHaelt(z, true)) => feldSchritt(z, { art: "aussen", wert, hatFokus: halt });
describe("Feld mit Cursor, ohne Eingabe", () => {
  it("le champ suit le collègue, le quitter n'écrit rien", () => {
    const z = feldSchritt(aussen(feldStart("Alt"), "Kollege"), { art: "verlassen" }); expect(z.text).toBe("Kollege"); expect(z.schreibungen).toEqual([]);
  });
  it("témoin : gardé au seul focus, le quitter renvoyait l'ancien texte", () => {
    expect(feldSchritt(aussen(feldStart("Alt"), "Kollege", true), { art: "verlassen" }).schreibungen).toEqual(["Alt"]);
  });
  it("ce qui est tapé reste, et la collision se dit comme avant", () => {
    const z = feldSchritt(aussen(feldSchritt(feldStart("Alt"), { art: "tippen", text: "Meins" }), "Kollege"), { art: "verlassen" }); expect(z.text).toBe("Meins"); expect(z.schreibungen).toEqual([]); expect(z.hinweis).toMatch(/Kollege/);
  });
  it("GeduldigesFeld passe par cette règle", () => {
    expect(fs.readFileSync("src/components/GeduldigesFeld.jsx", "utf8")).toMatch(/hatFokus: feldHaelt\(z, hatFokus\.current\) \|\| entwurf != null/);
  });
});
