// M9 (MA-C1, 08.11) : les classes .mx-prof-* de ProfilMaquette.jsx vivent dans ma-profil/profilStil.js. Ce banc-ci les juge
// TOUTES (même en compagnie d'une autre classe), à côté de design.klassen-existieren (qui lit la même feuille via STYLE_MA).
// Mutant : une classe retirée de la feuille → ROUGE. (Fichier à part : la fusion avec B1/B2/B3 ne touche pas leur banc.)
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { describe, it, expect } from "vitest";

const lire = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const BLATT = lire("src/modules/ma-profil/profilStil.js");
const JSX = lire("src/modules/ma-profil/ProfilMaquette.jsx");
const KLASSEN = [...new Set([...JSX.matchAll(/\bmx-prof-[a-z0-9-]+/g)].map((m) => m[0]).filter((k) => !k.endsWith("-")))];
const fehlt = (sheet) => KLASSEN.filter((k) => !new RegExp(`\\.${k}(?![a-z0-9-])`).test(sheet));

describe("M9 · .mx-prof-* de ProfilMaquette ↔ profilStil.js", () => {
  it("toutes les classes .mx-prof-* du JSX sont définies par la feuille", () => {
    expect(KLASSEN.length).toBeGreaterThanOrEqual(10);
    expect(fehlt(BLATT)).toEqual([]);
  });
  it("mutant : une classe retirée de la feuille → ROUGE", () => {
    const k = KLASSEN[0];
    expect(fehlt(BLATT.replace(new RegExp(`\\.${k}(?![a-z0-9-])`, "g"), ".mx-prof-weg"))).toContain(k);
  });
});
