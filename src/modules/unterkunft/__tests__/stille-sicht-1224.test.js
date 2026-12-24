// S2 24.12 — `ohneStille` est chargé par les écrans du Mitarbeiter et par des calculs en arrière-plan (Worker) : son fichier ne doit rien importer.
// Avec l'import du dépôt dans le même fichier, `vite build` prenait plus de 13 Go et était tué (train 34).
import { describe, it, expect } from "vitest"; import fs from "node:fs"; import { ohneStille } from "../stilleSicht.js"; import { ohneStille as alt } from "../stilleBetten.js";
describe("stilleSicht.js", () => {
  it("n'importe rien, et reste la même fonction que chez stilleBetten.js", () => { expect(fs.readFileSync("src/modules/unterkunft/stilleSicht.js", "utf8")).not.toMatch(/\bimport\b\s*[({"'\p{L}]/u); expect(alt).toBe(ohneStille); });
  it("les lecteurs du Mitarbeiter ne passent pas par stilleBetten.js", () => { for (const f of ["zwillingMa/quellen.js", "maHeute/nurIch1219.js", "ma-profil/ProfilMaquette.jsx", "unterkunft/components/MaUnterkunftKommend.jsx"]) expect(fs.readFileSync(`src/modules/${f}`, "utf8"), f).not.toMatch(/stilleBetten\.js"/u); });
});
