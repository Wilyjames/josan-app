// ============================================================
//  24.09.2026 (bloc BE) — LA SUPPRESSION D UNE PERIODE DEMANDE SON MOTIF.
//
//  Gate Sweep ⑤ (17 → 23.09) a rendu `grund` obligatoire dans
//  `zuordnungPeriodeLoeschen` (repository.js) et a mis a jour quatre des cinq
//  suppressions de l ecran (Fahrzeug, Ereignis, Kfz-Kosten, Versicherung) ;
//  `periodeEntfernen` posait encore `frage()` sans champ de saisie : le depot
//  refusait TOUJOURS, sans un mot pour l ecran (mesure : fuhrpark-periode-
//  loeschen, tour 4). Ce banc lit la source : la question porte un champ
//  obligatoire, le motif est transmis, et la porte le lit.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(HIER, "..", "components", "FuhrparkBereich.jsx"), "utf8");
const REPO = readFileSync(join(HIER, "..", "repository.js"), "utf8");

describe("FuhrparkBereich#periodeEntfernen — la boite demande un motif et le passe a la porte", () => {
  const debut = SRC.indexOf("const periodeEntfernen = async");
  const bloc = koerperAb(SRC, debut);
  it("la fonction existe", () => { expect(debut).toBeGreaterThan(0); });
  it("la question porte un champ obligatoire « Grund (Pflicht) »", () => {
    expect(bloc).toMatch(/eingabe:\s*\{\s*label:\s*tt\("Grund \(Pflicht\)"\),\s*pflicht:\s*true\s*\}/);
  });
  it("le motif saisi est transmis a periodeLoeschen", () => {
    expect(bloc).toMatch(/periodeLoeschen\(\{\s*id:\s*z\.id,\s*grund:/);
  });
  it("la porte du depot recoit le motif dans sa signature", () => {
    const i = REPO.indexOf("async zuordnungPeriodeLoeschen(");
    expect(i).toBeGreaterThan(0);
    expect(REPO.slice(i, REPO.indexOf(")", i) + 1)).toMatch(/grund/);
  });
});
