// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : l'avatar de « Mein Konto » (et partout où `initials` sert : App.jsx Avatar, listes de
// personnes) affiche « M� » quand le nom porte un emoji : `initials` prend `w[0]`, c'est-à-dire la MOITIÉ
// d'une paire de substitution UTF-16 (« 😀 » = 😀) — un caractère cassé à l'écran — à verdir par
// la correction dans src/lib/format.js:243 : prendre le premier POINT DE CODE, pas la première unité :
//   export const initials=(n)=>clean(n).split(" ").filter(Boolean).map(w=>[...w][0]).join("").slice(0,2).toUpperCase();
// (`slice(0,2)` coupe aussi en unités : faire `[...<initiales>].slice(0,2).join("")`, ou ne garder que les
// mots qui commencent par une lettre, `\p{L}` — au choix du domaine).
//
// PARCOURS 050 (Verwaltung, téléphone 390×844, 11.11.2026), monde de banc local : Mein Konto › Name
// « Maximiliane-Theresa 😀 von … » › Speichern → avatar « M� ». Nom inventé.
import { describe, it, expect } from "vitest";
import { initials } from "../../lib/format.js";

describe("PARCOURS 050 · des initiales jamais coupées au milieu d'un caractère", () => {
  for (const name of ["Maximiliane 😀 Probe", "😀 Vera", "Vera 👷‍♀️"]) {
    it(`« ${name} » → une chaîne bien formée`, () => {
      const i = initials(name);
      expect(i.isWellFormed()).toBe(true);
      expect(i).not.toMatch(/�/);
    });
  }
  it("témoin : « Vera Probe » → « VP »", () => {
    expect(initials("Vera Probe")).toBe("VP");
  });
});
