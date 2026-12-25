// Z0 · 25.12.2026 (examen) : le nom de la maison ne mange pas les mots d'à côté.
import { it, expect } from "vitest"; import { namenRichten } from "../../lib/assistent/namen1224.js";
const W = { personen: ["Enno Sandmark", "Sverre Morgental", "Cleo Musterfeld"] };
it.each([["streich em enno sei fahrt morga, er brauchts net", /fahrt morga/], ["hat enno sein auto morgen", /auto morgen/], ["enno soll am markt halten", /am markt/]])("%s", (q, re) => expect(namenRichten(q, W).text).toMatch(re));
it("mal gehört, trotzdem erkannt", () => expect(namenRichten("Trag cleo muss der feld morgen ein", W).text).toBe("Trag Cleo Musterfeld morgen ein"));
