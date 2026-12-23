// 23.12.2026 · K11 — le curseur posé dans un champ ne défait plus ce qu'un collègue vient d'y écrire (fix:feld_cursor_1223).
import { describe, it, expect } from "vitest";
import { feldStart, feldSchritt, feldHaelt } from "../geduldigesFeld.js";
const aussen = (z, wert, an) => feldSchritt(z, { art: "aussen", wert, hatFokus: feldHaelt(z, true, an) });
describe("Feld mit Cursor, ohne Eingabe", () => {
  it("AN : le champ suit le collègue, le quitter n'écrit rien", () => {
    const z = feldSchritt(aussen(feldStart("Alt"), "Kollege", true), { art: "verlassen" }); expect(z.text).toBe("Kollege"); expect(z.schreibungen).toEqual([]);
  });
  it("AUS, le défaut mesuré : le quitter renvoie l'ancien texte", () => {
    expect(feldSchritt(aussen(feldStart("Alt"), "Kollege", false), { art: "verlassen" }).schreibungen).toEqual(["Alt"]);
  });
  it("AN : ce qui est tapé reste, et la collision se dit comme avant", () => {
    const z = feldSchritt(aussen(feldSchritt(feldStart("Alt"), { art: "tippen", text: "Meins" }), "Kollege", true), { art: "verlassen" }); expect(z.text).toBe("Meins"); expect(z.schreibungen).toEqual([]); expect(z.hinweis).toMatch(/Kollege/);
  });
});
