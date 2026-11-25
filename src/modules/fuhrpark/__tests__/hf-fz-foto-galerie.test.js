// Hotfix 25.11.2026 — Übergabe / Rückgabe du véhicule : la photo doit pouvoir
// être CHOISIE (galerie, fichier), pas seulement prise à la caméra.
// `capture="environment"` force l'appareil photo sur téléphone et retire la
// galerie : aucun champ photo du véhicule ne doit le porter.
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

const FICHIERS = [
  "src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx",
  "src/modules/fuhrpark/josanSheet.jsx",
  "src/modules/fuhrpark/components/SchadenMelden.jsx",
  "src/modules/ma-profil/ProfilMaquette.jsx",
];

describe("hotfix fuhrpark : photo du véhicule depuis la galerie", () => {
  for (const f of FICHIERS) {
    it(`${f} : champ photo présent, sans capture forcée`, () => {
      const src = readFileSync(f, "utf8");
      expect(src).toMatch(/type="file"[^>]*accept="image\/\*"/);
      expect(src).not.toMatch(/capture=/);
    });
  }
});
